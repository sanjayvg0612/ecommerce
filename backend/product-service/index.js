import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8080;

// 🧩 Fake Products
let products = [
  { id: 1, name: "Wireless Headphones", price: 99, image_url: "https://via.placeholder.com/200" },
  { id: 2, name: "Smart Watch", price: 199, image_url: "https://via.placeholder.com/200" },
  { id: 3, name: "Gaming Mouse", price: 49, image_url: "https://via.placeholder.com/200" },
];

// 🧩 Cart
let cart = [];

// Products endpoint
app.get("/api/products", (req, res) => {
  res.json(products);
});

// Add to cart
app.post("/api/cart", (req, res) => {
  const { id } = req.body;
  const product = products.find(p => p.id === id);
  if (product) {
    cart.push(product);
    res.json({ message: "✅ Added to cart", cart });
  } else {
    res.status(404).json({ message: "Product not found" });
  }
});

// Get cart
app.get("/api/cart", (req, res) => {
  res.json(cart);
});

// Remove from cart
app.delete("/api/cart/:id", (req, res) => {
  const id = parseInt(req.params.id);
  cart = cart.filter(p => p.id !== id);
  res.json({ message: "🗑️ Item removed", cart });
});

// Clear cart
app.delete("/api/cart", (req, res) => {
  cart = [];
  res.json({ message: "🧹 Cart cleared", cart });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Product Service running on port ${PORT}`);
});

