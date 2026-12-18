import {
  Injectable,
  Inject,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.provider.js';
import type { Feedback } from '../storage/storage.types.js';

interface FeedbackRow {
  id: number;
  request_id: number;
  requester_id: number;
  technician_id: number;
  rating: number;
  comment: string | null;
  created_at: Date;
}

@Injectable()
export class FeedbackService {
  constructor(@Inject(DATABASE_POOL) private pool: Pool) {}

  async create(requestId: number, userId: number, rating: number, comment?: string): Promise<Feedback> {
    const reqRes = await this.pool.query<{
      id: number;
      requester_id: number;
      status: string;
      final_technician_id: number | null;
    }>(
      'SELECT id, requester_id, status, final_technician_id FROM service_requests WHERE id = $1',
      [requestId],
    );

    const request = reqRes.rows[0];
    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.requester_id !== userId) {
      throw new ForbiddenException('You cannot review this request');
    }

    if (request.status !== 'CLOSED') {
      throw new BadRequestException('Feedback is allowed only after closing');
    }

    if (!request.final_technician_id) {
      throw new BadRequestException('Technician information not found');
    }

    try {
      const insertRes = await this.pool.query<FeedbackRow>(
        `INSERT INTO feedback (request_id, requester_id, technician_id, rating, comment)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, request_id, requester_id, technician_id, rating, comment, created_at`,
        [requestId, userId, request.final_technician_id, rating, comment ?? null],
      );

      const row = insertRes.rows[0];
      return {
        id: row.id,
        requestId: row.request_id,
        requesterId: row.requester_id,
        technicianId: row.technician_id,
        rating: row.rating,
        comment: row.comment ?? undefined,
        createdAt: row.created_at,
      };
    } catch (error: any) {
      if (error?.code === '23505') {
        throw new ConflictException('Feedback already submitted');
      }
      throw error;
    }
  }
}
