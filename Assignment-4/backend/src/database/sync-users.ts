import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import { seedData } from '../seed.js';

dotenv.config();

async function fixAndSync() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'fixflow_db',
  });

  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS supported_category_ids INTEGER[] NOT NULL DEFAULT '{}'
  `);

  for (const u of seedData.users) {
    await pool.query(
      `INSERT INTO users (id, full_name, email, password_hash, role, supported_category_ids)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         email = EXCLUDED.email,
         password_hash = EXCLUDED.password_hash,
         role = EXCLUDED.role,
         supported_category_ids = EXCLUDED.supported_category_ids`,
      [u.id, u.fullName, u.email, u.passwordHash, u.role, u.supportedCategoryIds],
    );
  }

  await pool.query(`SELECT setval('users_id_seq', (SELECT MAX(id) FROM users))`);
  console.log('Done! Column added & Pakistani technicians synced!');
  await pool.end();
}

fixAndSync().catch((e) => { console.error(e); process.exit(1); });
