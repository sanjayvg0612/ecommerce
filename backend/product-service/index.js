import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(cors());

// 🛍️ Product list — with permanent image URLs
let products = [
  {
    id: 1,
    name: "Wireless Headphones",
    price: 99,
    image_url: "https://cdn.pixabay.com/photo/2016/11/19/14/00/headphones-1839780_1280.jpg",
  },
  {
    id: 2,
    name: "Smart Watch",
    price: 199,
    image_url: "https://cdn.pixabay.com/photo/2016/11/29/09/32/smart-watch-1869928_1280.jpg",
  },
  {
    id: 3,
    name: "Gaming Mouse",
    price: 49,
    image_url: "https://cdn.pixabay.com/photo/2016/08/12/22/28/mouse-1586552_1280.jpg",
  },
  {
    id: 4,
    name: "Mechanical Keyboard",
    price: 129,
    image_url: "https://cdn.pixabay.com/photo/2017/01/22/19/20/keyboard-1992280_1280.jpg",
  },
  {
    id: 5,
    name: "4K Monitor",
    price: 329,
    image_url: "https://cdn.pixabay.com/photo/2017/08/06/00/44/computer-2580786_1280.jpg",
  },
  {
    id: 6,
    name: "Bluetooth Speaker",
    price: 79,
    image_url: "https://cdn.pixabay.com/photo/2016/11/29/06/15/speaker-1868612_1280.jpg",
  },
];

// 🛒 Cart memory
let cart = [];

// === Routes ===

// Health check
app.get("/", (req, res) => {
  res.json({ message: "✅ Product Service is running" });
});

// Get all products
app.get("/products", (req, res) => {
  res.json(products);
});

// Get cart
app.get("/cart", (req, res) => {
  res.json(cart);
});

// Add to cart
app.post("/cart", (req, res) => {
  const { id, name, price, image_url } = req.body;
  if (!id || !name || !price || !image_url) {
    console.warn("❌ Missing fields in request:", req.body);
    return res.status(400).json({ message: "Missing fields" });
  }

  cart.push({ id, name, price, image_url });
  res.json({ message: "✅ Added to cart", cart });
});

// Remove item from cart
app.delete("/cart/:id", (req, res) => {
  const id = parseInt(req.params.id);
  cart = cart.filter((item) => item.id !== id);
  res.json({ message: "🗑️ Item removed", cart });
});

// Clear cart
app.delete("/cart", (req, res) => {
  cart = [];
  res.json({ message: "🧹 Cart cleared" });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Product Service running on port ${PORT}`);
});

