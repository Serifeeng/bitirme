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
      { expiresIn: "7d" }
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

/* =======================
   GET USER PROFILE (DETAILS, COMMENTS, RATINGS, ORDERS)
======================= */
export const getUserProfile = async (req, res) => {
  const users_id = req.user.id;

  try {
    // 1. Fetch user info
    const userRes = await pool.query(
      "SELECT users_id as id, users_name as name, users_email as email, created_date FROM users WHERE users_id = $1",
      [users_id]
    );

    if (userRes.rows.length === 0) {
      return res.status(404).json({ message: "Kullanıcı bulunamadı" });
    }

    const user = userRes.rows[0];

    // 2. Fetch comments (include cafe name and product name)
    const commentsRes = await pool.query(
      `SELECT c.com_id, c.com_text, c.com_created_date, c.is_google, ca.cafe_name, p.pro_name
       FROM comments c
       LEFT JOIN cafes ca ON c.cafe_id = ca.cafe_id
       LEFT JOIN products p ON c.pro_id = p.pro_id
       WHERE c.user_id = $1
       ORDER BY c.com_created_date DESC`,
      [users_id]
    );

    // 3. Fetch ratings (include cafe name and product name)
    const ratingsRes = await pool.query(
      `SELECT r.rate_id, r.rating, r.rate_created_date, ca.cafe_name, p.pro_name
       FROM ratings r
       LEFT JOIN cafes ca ON r.cafe_id = ca.cafe_id
       LEFT JOIN products p ON r.pro_id = p.pro_id
       WHERE r.users_id = $1
       ORDER BY r.rate_created_date DESC`,
      [users_id]
    );

    // 4. Fetch orders
    const ordersRes = await pool.query(
      `SELECT o.order_id, o.total_price, o.status, o.order_created_date, ca.cafe_name, ca.cafe_logo
       FROM orders o
       JOIN cafes ca ON o.cafe_id = ca.cafe_id
       WHERE o.users_id = $1
       ORDER BY o.order_created_date DESC`,
      [users_id]
    );

    const orders = ordersRes.rows;

    // For each order, fetch items
    for (let order of orders) {
      const itemsRes = await pool.query(
        `SELECT oi.item_id, oi.quantity, oi.price, p.pro_name, p.pro_id
         FROM order_items oi
         JOIN products p ON oi.pro_id = p.pro_id
         WHERE oi.order_id = $1`,
         [order.order_id]
      );
      order.items = itemsRes.rows;
    }

    res.json({
      success: true,
      user,
      comments: commentsRes.rows,
      ratings: ratingsRes.rows,
      orders
    });

  } catch (err) {
    console.error("getUserProfile ERROR:", err);
    res.status(500).json({ error: "Profil bilgileri yüklenirken hata oluştu" });
  }
};


/* =======================
   UPDATE USER PROFILE (name + email)
======================= */
export const updateUserProfile = async (req, res) => {
  const users_id = req.user.id;
  const { users_name, users_email } = req.body;

  if (!users_name || !users_email) {
    return res.status(400).json({ message: "İsim ve e-posta zorunludur" });
  }

  // Basic email format check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(users_email)) {
    return res.status(400).json({ message: "Geçersiz e-posta formatı" });
  }

  try {
    // Check if the new email is already used by another account
    const existing = await pool.query(
      "SELECT users_id FROM users WHERE users_email = $1 AND users_id != $2",
      [users_email, users_id]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "Bu e-posta adresi zaten kullanılıyor" });
    }

    const result = await pool.query(
      `UPDATE users
       SET users_name = $1, users_email = $2
       WHERE users_id = $3
       RETURNING users_id AS id, users_name AS name, users_email AS email`,
      [users_name.trim(), users_email.trim().toLowerCase(), users_id]
    );

    res.json({ success: true, user: result.rows[0] });
  } catch (err) {
    console.error("updateUserProfile ERROR:", err);
    res.status(500).json({ error: "Profil güncellenirken hata oluştu" });
  }
};


/* =======================
   CHANGE PASSWORD
======================= */
export const changePassword = async (req, res) => {
  const users_id = req.user.id;
  const { old_password, new_password } = req.body;

  if (!old_password || !new_password) {
    return res.status(400).json({ message: "Eski ve yeni şifre gereklidir" });
  }

  if (new_password.length < 6) {
    return res.status(400).json({ message: "Yeni şifre en az 6 karakter olmalıdır" });
  }

  try {
    const userRes = await pool.query(
      "SELECT users_password FROM users WHERE users_id = $1",
      [users_id]
    );

    if (userRes.rows.length === 0) {
      return res.status(404).json({ message: "Kullanıcı bulunamadı" });
    }

    const isMatch = await bcrypt.compare(old_password, userRes.rows[0].users_password);
    if (!isMatch) {
      return res.status(400).json({ message: "Mevcut şifre hatalı" });
    }

    const hashedNew = await bcrypt.hash(new_password, 10);
    await pool.query(
      "UPDATE users SET users_password = $1 WHERE users_id = $2",
      [hashedNew, users_id]
    );

    res.json({ success: true, message: "Şifre başarıyla güncellendi" });
  } catch (err) {
    console.error("changePassword ERROR:", err);
    res.status(500).json({ error: "Şifre güncellenirken hata oluştu" });
  }
};