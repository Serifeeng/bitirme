import pool from './config/db.js';

async function migrate() {
  try {
    console.log("Starting database migration...");

    // 1. Rename cmts to comments if it exists
    await pool.query(`
      DO $$
      BEGIN
        IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'cmts') THEN
          ALTER TABLE cmts RENAME TO comments;
          RAISE NOTICE 'Table cmts renamed to comments';
        END IF;
      END $$;
    `);

    // 2. Add cafe_id to comments
    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'comments' AND column_name = 'cafe_id') THEN
          ALTER TABLE comments ADD COLUMN cafe_id INTEGER REFERENCES cafes(cafe_id);
          RAISE NOTICE 'Column cafe_id added to comments';
        END IF;
      END $$;
    `);

    // 3. Make pro_id optional in comments
    await pool.query(`
      ALTER TABLE comments ALTER COLUMN pro_id DROP NOT NULL;
    `);

    // 4. Add cafe_id to ratings
    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'ratings' AND column_name = 'cafe_id') THEN
          ALTER TABLE ratings ADD COLUMN cafe_id INTEGER REFERENCES cafes(cafe_id);
          RAISE NOTICE 'Column cafe_id added to ratings';
        END IF;
      END $$;
    `);

    // 5. Make pro_id optional in ratings
    await pool.query(`
      ALTER TABLE ratings ALTER COLUMN pro_id DROP NOT NULL;
    `);

    // 6. Add cafe_city and cafe_website to cafes if they don't exist
    await pool.query(`
      ALTER TABLE cafes ADD COLUMN IF NOT EXISTS cafe_city VARCHAR(50) DEFAULT 'İstanbul';
      ALTER TABLE cafes ADD COLUMN IF NOT EXISTS cafe_website VARCHAR(255);
    `);
    console.log("Columns cafe_city and cafe_website verified on cafes table.");

    // 7. Add is_google to comments if it doesn't exist
    await pool.query(`
      ALTER TABLE comments ADD COLUMN IF NOT EXISTS is_google BOOLEAN DEFAULT FALSE;
    `);
    console.log("Column is_google verified on comments table.");

    console.log("Migration completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    process.exit(1);
  }
}

migrate();
