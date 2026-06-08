import pool from "../config/db.js";

export const getAllProducts= async (req, res) => {
  try {
    const result= await pool.query(`
      SELECT 
        p.*, 
        c.cafe_name, 
        c.cafe_logo 
      FROM products p
      JOIN cafes c ON p.cafe_id= c.cafe_id
    `);

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getProductById= async (req, res) => {
  const {id}= req.params;

  try {
    
    const product= await pool.query(
      `
      SELECT 
        p.*, 
        c.cafe_name, 
        c.cafe_logo,
        cat.cat_name
      FROM products p
      JOIN cafes c ON p.cafe_id = c.cafe_id
      JOIN categories cat ON p.cat_id = cat.cat_id
      WHERE p.pro_id =$1
      `,
      [id]
    );

    if (product.rows.length=== 0) {
      return res.status(404).json({ error: "Urun bulunamadi" });
    }

    res.json(product.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const searchProducts= async (req, res) => {
  const {q}= req.query;

  if (!q) {
    return res.status(400).json({ error: "Search query missing" });
  }

  try {
    const result = await pool.query(
      `SELECT p.pro_id, p.pro_name, p.pro_price, p.pro_img,
              c.cafe_name, cat.cat_name
       FROM products p
       JOIN cafes c ON p.cafe_id = c.cafe_id
       JOIN categories cat ON p.cat_id = cat.cat_id
       WHERE LOWER(p.pro_name) LIKE LOWER($1)
          OR LOWER(c.cafe_name) LIKE LOWER($1)
          OR LOWER(cat.cat_name) LIKE LOWER($1)`,
      [`%${q}%`]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Search failed" });
  }
};
