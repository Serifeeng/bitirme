import pool from "../config/db.js";

export const getLikesByProduct= async (req, res) => {
  const { pro_id }= req.params;

  try {
    const result = await pool.query(
      `SELECT COUNT(*)::int AS likes_count
       FROM likes
       WHERE pro_id = $1`,
      [pro_id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("getLikesByProduct ERROR:", err);
    res.status(500).json({ error: "Likes could not be fetched" });
  }
};

export const getUserLikedProducts= async (req, res) => {
  const users_id= req.user.id; 

  try {
    const result= await pool.query(
      `SELECT 
          l.like_id, 
          p.pro_id,
          p.pro_name, 
          p.pro_price, 
          p.pro_img, 
          c.cafe_name
       FROM likes l
       JOIN products p ON l.pro_id = p.pro_id
       JOIN cafes c ON p.cafe_id = c.cafe_id
       WHERE l.users_id = $1`,
      [users_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("getUserLikedProducts ERROR:", err);
    res.status(500).json({ error: "Liked products could not be fetched" });
  }
};

export const addLike= async (req, res) => {
  const users_id= req.user.id;
  const {pro_id}= req.body;

  if (!pro_id) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const result= await pool.query(
      `INSERT INTO likes (users_id, pro_id)
       VALUES ($1, $2)
       RETURNING *`,
      [users_id, pro_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code=== "23505") {
      return res.status(400).json({ error: "User already liked this product" });
    }
    console.error("addLike ERROR:", err);
    res.status(500).json({ error: "Like could not be added" });
  }
};

export const removeLike= async (req, res) => {
  const users_id= req.user.id;
  const {pro_id}= req.body;

  try {
    const result = await pool.query(
      `DELETE FROM likes
       WHERE users_id= $1 AND pro_id= $2
       RETURNING *`,
      [users_id, pro_id]
    );

    if (result.rowCount=== 0) {
      return res
        .status(403)
        .json({ message: "Bu begeniyi kaldirma yetkiniz yok" });
    }

    res.json({ message: "Like removed" });
  } catch (err) {
    console.error("removeLike ERROR:", err);
    res.status(500).json({ error: "Like could not be removed" });
  }
};
