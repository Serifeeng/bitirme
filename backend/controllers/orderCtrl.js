import pool from "../config/db.js";

export const createOrder = async (req, res) => {
  const users_id = req.user.id;
  const { cafe_id, items, total_price } = req.body;

  if (!cafe_id || !items || !Array.isArray(items) || items.length === 0 || !total_price) {
    return res.status(400).json({ error: "Eksik sipariş bilgisi" });
  }

  try {
    // Start transaction
    await pool.query("BEGIN");

    // 1. Insert order
    const orderRes = await pool.query(
      `INSERT INTO orders (users_id, cafe_id, total_price, status)
       VALUES ($1, $2, $3, 'Sipariş Onaylandı')
       RETURNING *`,
      [users_id, cafe_id, total_price]
    );

    const order = orderRes.rows[0];

    // 2. Insert order items
    for (let item of items) {
      await pool.query(
        `INSERT INTO order_items (order_id, pro_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [order.order_id, item.pro_id, item.quantity, item.price]
      );
    }

    await pool.query("COMMIT");

    res.status(201).json({
      success: true,
      message: "Siparişiniz başarıyla alındı",
      order
    });
  } catch (err) {
    await pool.query("ROLLBACK");
    console.error("createOrder ERROR:", err);
    res.status(500).json({ error: "Sipariş verilirken hata oluştu" });
  }
};

export const getOrdersByUser = async (req, res) => {
  const users_id = req.user.id;
  try {
    const result = await pool.query(
      `SELECT o.*, c.cafe_name, c.cafe_logo 
       FROM orders o
       JOIN cafes c ON o.cafe_id = c.cafe_id
       WHERE o.users_id = $1
       ORDER BY o.order_created_date DESC`,
      [users_id]
    );

    const orders = result.rows;

    for (let order of orders) {
      const itemsRes = await pool.query(
        `SELECT oi.*, p.pro_name, p.pro_img
         FROM order_items oi
         JOIN products p ON oi.pro_id = p.pro_id
         WHERE oi.order_id = $1`,
        [order.order_id]
      );
      order.items = itemsRes.rows;
    }

    res.json(orders);
  } catch (err) {
    console.error("getOrdersByUser ERROR:", err);
    res.status(500).json({ error: "Siparişler getirilemedi" });
  }
};
