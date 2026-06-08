import pool from './config/db.js';

async function checkData() {
  try {
    const res = await pool.query("SELECT cafe_name, cafe_logo FROM cafes");
    console.log(JSON.stringify(res.rows, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkData();
