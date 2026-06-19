import express from "express";
import cors from "cors";
import dotenv from "dotenv";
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

dotenv.config();

const app= express();
app.use(cors());
app.use(express.json());


app.get("/", async (req, res) => {
  try {
    const client= await pool.connect();
    const result= await client.query("SELECT NOW();");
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

app.listen(process.env.PORT, () => {
  console.log(`Server ${process.env.PORT} portunda calisir`);
});
