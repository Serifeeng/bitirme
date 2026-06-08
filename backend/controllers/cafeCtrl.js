import pool from "../config/db.js";

export const getAllCafes= async (req, res) => {
  const { search }= req.query;
  const searchTerm = search ? `%${search}%` : '%';

  try {
    const query = `
      SELECT c.*, 
             (SELECT ROUND(AVG(r.rating)::numeric, 1) 
              FROM products p 
              LEFT JOIN ratings r ON p.pro_id = r.pro_id 
              WHERE p.cafe_id = c.cafe_id) as cafe_avg_rating,
             (SELECT MIN(p.pro_price) 
              FROM products p 
              WHERE p.cafe_id = c.cafe_id 
                AND (p.pro_name ILIKE $1)) as matched_price,
             (SELECT p.pro_name 
              FROM products p 
              WHERE p.cafe_id = c.cafe_id 
                AND (p.pro_name ILIKE $1)
              LIMIT 1) as matched_product_name
      FROM cafes c
      WHERE c.cafe_name ILIKE $1 
         OR EXISTS (SELECT 1 FROM products p WHERE p.cafe_id = c.cafe_id AND p.pro_name ILIKE $1)
    `;
    
    const result= await pool.query(query, [searchTerm]);
    res.json(result.rows);
  } catch (err) {
    console.error("getAllCafes ERROR:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getCafeById= async (req, res) => {
  const {id}= req.params;

  try {
    const cafe= await pool.query(
      "SELECT * FROM cafes WHERE cafe_id = $1",
      [id]
    );

    if (cafe.rows.length=== 0) {
      return res.status(404).json({ error: "Kafe bulunamadi" });
    }

    const products = await pool.query(
      `SELECT p.*, 
              (SELECT ROUND(AVG(rating)::numeric, 1) FROM ratings WHERE pro_id = p.pro_id) as avg_rating,
              (SELECT COUNT(*) FROM ratings WHERE pro_id = p.pro_id) as rating_count
       FROM products p 
       WHERE p.cafe_id = $1`,
      [id]
    );

    res.json({
      cafe: cafe.rows[0],
      products: products.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
