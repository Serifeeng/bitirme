import pool from "../config/db.js";

export const getCommentsByProduct= async (req, res) => {
  const {pro_id}= req.params;

  try {
    const result= await pool.query(
      `SELECT 
          c.com_id, 
          c.com_text, 
          c.com_created_date,
          c.is_google,
          c.user_id,
          u.users_name
       FROM comments c
       JOIN users u ON c.user_id = u.users_id
       WHERE c.pro_id = $1
       ORDER BY c.com_created_date DESC`,
      [pro_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("getCommentsByProduct ERROR:", err);
    res.status(500).json({ error: "Comments could not be fetched" });
  }
};

export const getCommentsByCafe = async (req, res) => {
  const { cafe_id } = req.params;

  try {
    const result = await pool.query(
      `SELECT 
          c.com_id, 
          c.com_text, 
          c.com_created_date,
          c.is_google,
          c.user_id,
          u.users_name
       FROM comments c
       JOIN users u ON c.user_id = u.users_id
       WHERE c.cafe_id = $1
       ORDER BY c.com_created_date DESC`,
      [cafe_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("getCommentsByCafe ERROR:", err);
    res.status(500).json({ error: "Cafe comments could not be fetched" });
  }
};

export const addComment= async (req, res) => {
  const user_id= req.user.id; 
  const { pro_id, cafe_id, com_text }= req.body;

  if ((!pro_id && !cafe_id) || !com_text) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const result= await pool.query(
      `INSERT INTO comments (user_id, pro_id, cafe_id, com_text)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user_id, pro_id || null, cafe_id || null, com_text]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("addComment ERROR:", err);
    res.status(500).json({ error: "Comment could not be added" });
  }
};


export const deleteComment= async (req, res) => {
  const { com_id }= req.params;
  const user_id= req.user.id; 

  try {
    const result= await pool.query(
      `DELETE FROM comments
       WHERE com_id = $1 AND user_id = $2
       RETURNING *`,
      [com_id, user_id]
    );

    if (result.rowCount=== 0) {
      return res
        .status(403)
        .json({ message: "Bu yorumu silme yetkiniz yok" });
    }

    res.json({ message: "Comment deleted" });
  } catch (err) {
    console.error("deleteComment ERROR:", err);
    res.status(500).json({ error: "Comment could not be deleted" });
  }
};
