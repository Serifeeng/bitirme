import pool from "../config/db.js";

export const getStats = async (req, res) => {
  try {
    const cafeCountResult = await pool.query("SELECT COUNT(*) FROM cafes");
    const userCountResult = await pool.query("SELECT COUNT(*) FROM users");
    const productCountResult = await pool.query("SELECT COUNT(*) FROM products");
    const reviewCountResult = await pool.query("SELECT COUNT(*) FROM ratings");

    res.json({
      cafes: parseInt(cafeCountResult.rows[0].count, 10),
      users: parseInt(userCountResult.rows[0].count, 10),
      products: parseInt(productCountResult.rows[0].count, 10),
      reviews: parseInt(reviewCountResult.rows[0].count, 10)
    });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
