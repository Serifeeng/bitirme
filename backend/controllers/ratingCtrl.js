import pool from "../config/db.js";

export const getProductRatings= async (req, res) => {
  const { pro_id }= req.params;

  try {
    const result= await pool.query(
      `SELECT r.rate_id, r.rating, r.rate_created_date,
              u.users_name
       FROM ratings r
       JOIN users u ON r.users_id= u.users_id
       WHERE r.pro_id = $1`,
      [pro_id]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Ratings could not be fetched" });
  }
};


export const addRating= async (req, res) => {
  const users_id= req.user.id;
  const { pro_id, cafe_id, rating }= req.body;

  if ((!pro_id && !cafe_id) || rating== null) {
    return res.status(400).json({ error: "Missing fields" });
  }

  if (rating< 1 || rating> 5) {
    return res.status(400).json({ error: "Rating must be between 1 and 5" });
  }

  try {
    const result= await pool.query(
      `INSERT INTO ratings (users_id, pro_id, cafe_id, rating)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [users_id, pro_id || null, cafe_id || null, rating]
    );

    res.json(result.rows[0]);
  } catch (err) {
    if (err.code=== "23505") {
      return res
        .status(400)
        .json({ error: "User has already rated this product/cafe" });
    }
    res.status(500).json({ error: "Rating could not be added" });
  }
};


export const updateRating = async (req, res) => {
  const users_id = req.user.id;
  const { pro_id, cafe_id, rating } = req.body;

  if (rating == null || rating < 1 || rating > 5) {
    return res.status(400).json({ error: "Rating must be between 1 and 5" });
  }

  if (!pro_id && !cafe_id) {
    return res.status(400).json({ error: "pro_id or cafe_id is required" });
  }

  try {
    let query = "";
    let params = [];

    if (pro_id) {
      query = `UPDATE ratings SET rating = $3 WHERE users_id = $1 AND pro_id = $2 RETURNING *`;
      params = [users_id, pro_id, rating];
    } else {
      query = `UPDATE ratings SET rating = $3 WHERE users_id = $1 AND cafe_id = $2 RETURNING *`;
      params = [users_id, cafe_id, rating];
    }

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Rating not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("updateRating ERROR:", err);
    res.status(500).json({ error: "Rating could not be updated" });
  }
};


export const getProductRatingSummary= async (req, res) => {
  const { pro_id }= req.params;

  try {
    const result= await pool.query(
      `SELECT 
         ROUND(AVG(rating)::numeric, 1) AS average_rating,
         COUNT(*) AS rating_count
       FROM ratings
       WHERE pro_id = $1`,
      [pro_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("getProductRatingSummary ERROR:", err);
    res.status(500).json({ error: "Rating summary could not be fetched" });
  }
};

export const getCafeRatingSummary = async (req, res) => {
  const { cafe_id } = req.params;

  try {
    const result = await pool.query(
      `SELECT 
         ROUND(AVG(rating)::numeric, 1) AS average_rating,
         COUNT(*) AS rating_count
       FROM ratings
       WHERE cafe_id = $1`,
      [cafe_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("getCafeRatingSummary ERROR:", err);
    res.status(500).json({ error: "Cafe rating summary could not be fetched" });
  }
};


/* =======================
   DELETE RATING
   Sadece kendi puanını silebilir
======================= */
export const deleteRating = async (req, res) => {
  const users_id = req.user.id;
  const { rate_id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM ratings
       WHERE rate_id = $1 AND users_id = $2
       RETURNING *`,
      [rate_id, users_id]
    );

    if (result.rowCount === 0) {
      return res.status(403).json({ message: "Bu puanlamayı silme yetkiniz yok veya bulunamadı" });
    }

    res.json({ success: true, message: "Puanlama silindi" });
  } catch (err) {
    console.error("deleteRating ERROR:", err);
    res.status(500).json({ error: "Puanlama silinirken hata oluştu" });
  }
};
