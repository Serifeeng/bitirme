import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

import pool from "./config/db.js";
import userRoutes from "./routes/users.js";
import cafesRouter from "./routes/cafes.js";
import categoriesRouter from "./routes/categories.js";
import productsRouter from "./routes/products.js";
import ratingsRouter from "./routes/ratings.js";
import commentsRoutes from "./routes/comments.js";
import likesRoutes from "./routes/likes.js";
import statsRoutes from "./routes/stats.js";
import ordersRouter from "./routes/orders.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Statik dosyaları sun (kafe logoları, ürün görselleri)
// Frontend'in public/images klasöründen servis edilir
const publicPath = path.join(__dirname, "../frontend/public");
app.use("/images", express.static(path.join(publicPath, "images")));

app.get("/", async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query("SELECT NOW();");
    client.release();
    res.json({ time: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Database connection failed" });
  }
});

app.use("/api/users", userRoutes);
app.use("/api/cafes", cafesRouter);
app.use("/api/categories", categoriesRouter);
app.use("/api/products", productsRouter);
app.use("/api/ratings", ratingsRouter);
app.use("/api/comments", commentsRoutes);
app.use("/api/likes", likesRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/orders", ordersRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global hata yakalama middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server ${PORT} portunda calisir`);
});
