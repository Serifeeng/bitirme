import pool from './config/db.js';

async function checkTables() {
  try {
    const res = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'");
    console.log("Tables:", JSON.stringify(res.rows, null, 2));
    
    for (let table of res.rows) {
      const colRes = await pool.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '${table.table_name}'`);
      console.log(`\n--- ${table.table_name.toUpperCase()} TABLE ---`);
      console.log(JSON.stringify(colRes.rows, null, 2));
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkTables();
