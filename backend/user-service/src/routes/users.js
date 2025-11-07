import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { query } from "../db.js";
import dotenv from "dotenv";
import { isEmail, isNonEmptyString } from "../utils/validator.js";
dotenv.config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10);

// Signup
router.post("/signup", async (req, res) => {
  const { email, password, name } = req.body;
  if (!isEmail(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  try {
    // check exists
    const existing = await query("SELECT id FROM users WHERE email=$1", [email]);
    if (existing.rowCount > 0) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const result = await query(
      "INSERT INTO users(email, password, name) VALUES($1,$2,$3) RETURNING id, email, name, created_at",
      [email, hashed, name || null]
    );

    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.status(201).json({ user: { id: user.id, email: user.email, name: user.name }, token });
  } catch (err) {
    console.error("signup error", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!isEmail(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  try {
    const dbRes = await query("SELECT id, email, password, name FROM users WHERE email=$1", [email]);
    if (dbRes.rowCount === 0) return res.status(401).json({ message: "Invalid credentials" });

    const user = dbRes.rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.json({ user: { id: user.id, email: user.email, name: user.name }, token });
  } catch (err) {
    console.error("login error", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Profile (protected)
import { authMiddleware } from "../middleware/auth.js"; // note: this is an ESM import path
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const dbRes = await query("SELECT id, email, name, created_at FROM users WHERE id=$1", [req.user.id]);
    if (dbRes.rowCount === 0) return res.status(404).json({ message: "User not found" });
    res.json(dbRes.rows[0]);
  } catch (err) {
    console.error("profile error", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

export default router;

