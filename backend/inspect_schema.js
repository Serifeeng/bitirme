import pool from './config/db.js';

async function checkSchema() {
  try {
    console.log("--- COMMENTS TABLE ---");
    const comRes = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'comments'");
    console.log(JSON.stringify(comRes.rows, null, 2));

    console.log("\n--- CAFES TABLE ---");
    const cafeRes = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'cafes'");
    console.log(JSON.stringify(cafeRes.rows, null, 2));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkSchema();
