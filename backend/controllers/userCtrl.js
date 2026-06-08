import pool from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

/* =======================
   GET ALL USERS
   Password dönmez
======================= */
export const getUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT users_id, users_name, users_email, created_date
       FROM users
       ORDER BY users_id ASC`
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
};


/* =======================
   REGISTER
======================= */
export const registerUser = async (req, res) => {
  const { users_name, users_email, users_password } = req.body;

  if (!users_name || !users_email || !users_password) {
    return res.status(400).json({ message: "Tüm alanlar zorunlu" });
  }

  try {
    // Email kontrolü
    const existing = await pool.query(
      "SELECT * FROM users WHERE users_email = $1",
      [users_email]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "Email zaten kayıtlı" });
    }

    // Şifre hashleme
    const hashedPassword = await bcrypt.hash(users_password, 10);

    const result = await pool.query(
      `INSERT INTO users (users_name, users_email, users_password)
       VALUES ($1, $2, $3)
       RETURNING users_id, users_name, users_email`,
      [users_name, users_email, hashedPassword]
    );

    res.status(201).json({
      success: true,
      user: result.rows[0],
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};


/* =======================
   LOGIN
======================= */
export const loginUser = async (req, res) => {
  const { users_email, users_password } = req.body;

  if (!users_email || !users_password) {
    return res.status(400).json({ message: "Email ve şifre gerekli" });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE users_email = $1",
      [users_email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Kullanıcı bulunamadı" });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(
      users_password,
      user.users_password
    );

    if (!isMatch) {
      return res.status(400).json({ message: "Şifre hatalı" });
    }

    const token = jwt.sign(
      { id: user.users_id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.users_id,
        name: user.users_name,
        email: user.users_email
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};


/* =======================
   DELETE USER
======================= */
export const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "DELETE FROM users WHERE users_id = $1 RETURNING users_id, users_name, users_email",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Kullanıcı bulunamadı" });
    }

    res.json({
      success: true,
      deleted: result.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
};