import pool from "../config/db.js";

export const getAllCategories= async (req, res) => {
  try {
    const result= await pool.query("SELECT * FROM categories");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getCategoryProducts = async (req, res) => {
  const {id}= req.params;

  try {

    const cat= await pool.query("SELECT * FROM categories WHERE cat_id = $1", [id]);

    if (cat.rows.length=== 0) {
      return res.status(404).json({ error: "Kategori bulunamadi" });
    }

    const products= await pool.query(
      "SELECT * FROM products WHERE cat_id = $1",
      [id]
    );

    res.json({
      category: cat.rows[0],
      products: products.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
