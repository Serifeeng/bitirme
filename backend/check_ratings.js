import pool from './config/db.js';

async function checkRatings() {
  try {
    const colRes = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'ratings'");
    console.log("--- RATINGS TABLE ---");
    console.log(JSON.stringify(colRes.rows, null, 2));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkRatings();
