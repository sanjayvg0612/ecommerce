import express from "express";
import cors from "cors";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();
const PORT = 8000;

// ===== Middleware =====
app.use(express.json());
app.use(
  cors({
    origin: ["http://13.127.195.20:3000", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// ===== Microservice Routing Map =====
const services = {
  "/api/users": "http://u-backend:8080",
  "/api/products": "http://p-backend:8080",
  "/api/cart": "http://c-backend:8080",
  "/api/orders": "http://o-backend:8080",
};

// ===== Proxy Setup for Each Service =====
Object.entries(services).forEach(([route, target]) => {
  console.log(`🔁 Proxy setup: ${route} → ${target}`);

  app.use(
    route,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      logLevel: "debug",
      pathRewrite: (path, req) => {
        // Rewrites for specific routes
        if (route === "/api/users") return path.replace("/api/users", "");
        if (route === "/api/products") return path.replace("/api/products", "/products");
        if (route === "/api/cart") return path.replace("/api/cart", "/cart");
        return path;
      },
      onProxyReq: (proxyReq, req, res) => {
        if (req.body && Object.keys(req.body).length) {
          const bodyData = JSON.stringify(req.body);
          proxyReq.setHeader("Content-Type", "application/json");
          proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
          proxyReq.write(bodyData);
        }
      },
      onError(err, req, res) {
        console.error(`❌ Proxy error for ${route}:`, err.message);
        res.status(502).json({ error: `Gateway error: ${err.message}` });
      },
    })
  );
});

// ===== Health Check =====
app.get("/healthz", (req, res) => {
  res.json({
    status: "ok",
    service: "api-gateway",
    timestamp: new Date().toISOString(),
  });
});

// ===== Default Route =====
app.get("/", (req, res) => {
  res.send("🚦 CloudShop API Gateway is up and routing all services!");
});

// ===== Start Server =====
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 CloudShop API Gateway running on port ${PORT}`);
});

