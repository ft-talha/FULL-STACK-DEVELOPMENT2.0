import { Injectable, Inject } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.provider.js';

@Injectable()
export class ReportsService {
  constructor(@Inject(DATABASE_POOL) private pool: Pool) {}

  async getDashboard(role: string, userId: number) {
    const conditions: string[] = [];
    const values: any[] = [];

    if (role === 'REQUESTER') {
      values.push(userId);
      conditions.push(`requester_id = $${values.length}`);
    } else if (role === 'TECHNICIAN') {
      values.push(userId);
      conditions.push(`assigned_technician_id = $${values.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countsRes = await this.pool.query<{ status: string; count: string }>(
      `SELECT status, COUNT(*)::text AS count
       FROM service_requests
       ${whereClause}
       GROUP BY status`,
      values,
    );

    const statuses = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'];
    const statusCounts: Record<string, number> = Object.fromEntries(
      statuses.map(s => [s, 0]),
    );

    let totalRequests = 0;
    for (const row of countsRes.rows) {
      const count = Number(row.count);
      statusCounts[row.status] = count;
      totalRequests += count;
    }

    const ratingsRes = await this.pool.query<{
      technician_id: number;
      full_name: string;
      average_rating: string | null;
      total_reviews: string;
    }>(
      `SELECT u.id AS technician_id,
              u.full_name,
              ROUND(AVG(f.rating)::numeric, 2)::text AS average_rating,
              COUNT(f.id)::text AS total_reviews
       FROM users u
       LEFT JOIN feedback f ON f.technician_id = u.id
       WHERE u.role = 'TECHNICIAN'
       GROUP BY u.id, u.full_name
       ORDER BY u.id`,
    );

    const technicianRatings = ratingsRes.rows.map(row => ({
      technicianId: row.technician_id,
      fullName: row.full_name,
      averageRating: row.average_rating ? Number(row.average_rating) : 0,
      totalReviews: Number(row.total_reviews),
    }));

    return {
      totalRequests,
      statusCounts,
      technicianRatings,
    };
  }
}
