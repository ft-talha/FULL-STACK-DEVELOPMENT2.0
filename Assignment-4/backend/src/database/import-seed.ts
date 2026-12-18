import { Pool } from 'pg';
import { readFileSync } from 'node:fs';

process.loadEnvFile('.env');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function importSeedData() {
  const data = JSON.parse(readFileSync('seed-data.json', 'utf-8'));
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    for (const category of data.categories) {
      await client.query(
        `INSERT INTO categories (id, name, description, active)
         VALUES ($1, $2, $3, $4)`,
        [category.id, category.name, category.description, category.active],
      );
    }

    for (const user of data.users) {
      await client.query(
        `INSERT INTO users (id, full_name, email, password_hash, role)
         VALUES ($1, $2, $3, $4, $5)`,
        [user.id, user.fullName, user.email, user.passwordHash, user.role],
      );
    }

    for (const user of data.users) {
      for (const categoryId of user.supportedCategoryIds ?? []) {
        await client.query(
          `INSERT INTO technician_categories (technician_id, category_id)
           VALUES ($1, $2)`,
          [user.id, categoryId],
        );
      }
    }

    for (const request of data.requests) {
      await client.query(
        `INSERT INTO service_requests
         (id, title, description, category_id, building, room, priority,
          status, requester_id, assigned_technician_id, final_technician_id,
          resolution_note, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          request.id,
          request.title,
          request.description,
          request.categoryId,
          request.building,
          request.room,
          request.priority,
          request.status,
          request.requesterId,
          request.assignedTechnicianId ?? null,
          request.finalTechnicianId ?? null,
          request.resolutionNote ?? null,
          request.createdAt,
          request.updatedAt,
        ],
      );
    }

    for (const history of data.history) {
      await client.query(
        `INSERT INTO status_history
         (id, request_id, old_status, new_status, actor_id, "timestamp", note)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          history.id,
          history.requestId,
          history.oldStatus,
          history.newStatus,
          history.actorId,
          history.timestamp,
          history.note ?? null,
        ],
      );
    }

    for (const feedback of data.feedback) {
      await client.query(
        `INSERT INTO feedback
         (id, request_id, requester_id, technician_id, rating, comment, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          feedback.id,
          feedback.requestId,
          feedback.requesterId,
          feedback.technicianId,
          feedback.rating,
          feedback.comment ?? null,
          feedback.createdAt,
        ],
      );
    }

    for (const table of ['users', 'categories', 'service_requests', 'status_history', 'feedback']) {
      await client.query(
        `SELECT setval(pg_get_serial_sequence('${table}', 'id'),
         COALESCE((SELECT MAX(id) FROM ${table}), 1),
         EXISTS (SELECT 1 FROM ${table}))`,
      );
    }

    await client.query('COMMIT');

    console.log('Seed data imported successfully!');
    console.log('Users:', data.users.length);
    console.log('Categories:', data.categories.length);
    console.log('Requests:', data.requests.length);
    console.log('History:', data.history.length);
    console.log('Feedback:', data.feedback.length);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

importSeedData().catch((error) => {
  console.error('Seed import failed:', error.message);
  process.exitCode = 1;
});
