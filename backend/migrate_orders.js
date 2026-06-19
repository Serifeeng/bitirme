import pool from './config/db.js';

async function migrate() {
  try {
    console.log("Starting order database migration...");

    // Create orders table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        order_id SERIAL PRIMARY KEY,
        users_id INTEGER NOT NULL REFERENCES users(users_id) ON DELETE CASCADE,
        cafe_id INTEGER NOT NULL REFERENCES cafes(cafe_id) ON DELETE CASCADE,
        total_price NUMERIC(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'Hazırlanıyor',
        order_created_date TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
      );
    `);
    console.log("orders table verified/created.");

    // Create order_items table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        item_id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
        pro_id INTEGER NOT NULL REFERENCES products(pro_id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL,
        price NUMERIC(10, 2) NOT NULL
      );
    `);
    console.log("order_items table verified/created.");

    console.log("Order database migration completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Order migration failed:", err);
    process.exit(1);
  }
}

migrate();
