import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import axios from "axios";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(cors({
  origin: ["http://13.127.18.165:3000", "http://localhost:3000"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

// === DB Setup ===
let db;
(async () => {
  db = await open({
    filename: "./orders.sqlite",
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      items TEXT,
      total REAL,
      status TEXT DEFAULT 'Pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log("✅ Order DB initialized");
})();

// === ROUTES ===

// 🧩 Health Check
app.get("/", (req, res) => res.json({ message: "Order service running" }));

// 🧩 Create new order
app.post("/orders", async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: "Missing userId" });

    // Get cart items from cart-service
    const cartResponse = await axios.get("http://cart-backend:8080/cart");
    const cart = cartResponse.data;

    if (!cart.length) return res.status(400).json({ message: "Cart is empty" });

    const total = cart.reduce((sum, item) => sum + item.price, 0);

    await db.run(
      "INSERT INTO orders (userId, items, total) VALUES (?, ?, ?)",
      [userId, JSON.stringify(cart), total]
    );

    // Optionally clear cart after order
    await axios.delete("http://cart-backend:8080/cart");

    res.status(201).json({ message: "✅ Order placed successfully!", total });
  } catch (err) {
    console.error("Order Error:", err.message);
    res.status(500).json({ message: "Failed to place order" });
  }
});

// 🧩 Get all orders
app.get("/orders", async (req, res) => {
  const orders = await db.all("SELECT * FROM orders ORDER BY id DESC");
  res.json(orders);
});

// 🧩 Get orders for specific user
app.get("/orders/:userId", async (req, res) => {
  const { userId } = req.params;
  const orders = await db.all("SELECT * FROM orders WHERE userId = ?", [userId]);
  res.json(orders);
});

// === START ===
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Order Service running on port ${PORT}`);
});

