import pool from './config/db.js';

async function checkCmts() {
  try {
    const colRes = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'cmts'");
    console.log("--- CMTS TABLE ---");
    console.log(JSON.stringify(colRes.rows, null, 2));

    const sample = await pool.query("SELECT * FROM cmts LIMIT 5");
    console.log("\nSample rows:", JSON.stringify(sample.rows, null, 2));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkCmts();
