const { Pool } = require('pg');
require('dotenv').config({ path: '.env.local' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('Error: DATABASE_URL is not set in .env.local');
    process.exit(1);
  }

  const client = await pool.connect();
  try {
    console.log('Connected to database. initializing schema...');
    
    // Create expenses table with new columns: frequency, target_account
    await client.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id SERIAL PRIMARY KEY,
        description TEXT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        date DATE DEFAULT CURRENT_DATE,
        frequency TEXT CHECK (frequency IN ('one-time', 'recurring')) DEFAULT 'one-time',
        category TEXT,
        target_account TEXT CHECK (target_account IN ('expense', 'savings', 'investment')) DEFAULT 'expense',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Table "expenses" is ready.');
    
  } catch (err) {
    console.error('❌ Database setup failed:', err);
    process.exit(1);
  } finally {
    client.release();
    pool.end();
  }
}

main();
