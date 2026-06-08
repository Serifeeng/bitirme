import pool from './config/db.js';

async function verify() {
  try {
    const commentsCol = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'comments'");
    console.log("Comments columns:", commentsCol.rows.map(r => r.column_name));

    const ratingsCol = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'ratings'");
    console.log("Ratings columns:", ratingsCol.rows.map(r => r.column_name));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

verify();
