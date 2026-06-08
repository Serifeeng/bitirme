import pool from './config/db.js';

async function checkComments() {
  try {
    const res = await pool.query("SELECT * FROM information_schema.tables WHERE table_name = 'comments'");
    if (res.rows.length === 0) {
      console.log("TABLE 'comments' DOES NOT EXIST.");
      
      // If it doesn't exist, let's see what we have
      const allTables = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
      console.log("Existing tables:", allTables.rows.map(r => r.table_name));
    } else {
      const colRes = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'comments'");
      console.log("--- COMMENTS TABLE ---");
      console.log(JSON.stringify(colRes.rows, null, 2));
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkComments();
