import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 8080;

// ===== Middleware =====
app.use(express.json());
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "DELETE"],
  })
);

// ===== In-Memory Cart =====
let cart = [];

// ===== Routes =====

// Health check
app.get("/", (req, res) => {
  res.json({ message: "🛒 Cart Service running" });
});

// Get all cart items
app.get("/cart", (req, res) => {
  res.json(cart);
});

// Add item to cart
app.post("/cart", (req, res) => {
  const { id, name, price, image_url } = req.body;

  // Validate fields
  if (!id || !name || !price || !image_url) {
    console.error("❌ Missing fields:", req.body);
    return res.status(400).json({ message: "Missing fields" });
  }

  const item = { id, name, price, image_url };
  cart.push(item);
  console.log("✅ Added to cart:", item);

  res.status(201).json({
    message: "Added to cart",
    cart,
  });
});

// Clear all cart items
app.delete("/cart", (req, res) => {
  cart = [];
  res.json({ message: "Cart cleared" });
});

// Remove single item by id
app.delete("/cart/:id", (req, res) => {
  const id = parseInt(req.params.id);
  cart = cart.filter((item) => item.id !== id);
  res.json({ message: "Item removed", cart });
});

// ===== Start Server =====
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Cart Service running on port ${PORT}`);
});

