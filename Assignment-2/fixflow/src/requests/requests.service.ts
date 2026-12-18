import {
  Injectable,
  Inject,
  Optional,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { Pool, PoolClient } from 'pg';
import { DATABASE_POOL } from '../database/database.provider.js';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';
import type { FixFlowStore } from '../storage/storage.interface.js';
import type { User, ServiceRequest, RequestStatus } from '../storage/storage.types.js';
import { CreateRequestDto } from './dto/create-request.dto.js';
import { UpdateRequestDto } from './dto/update-request.dto.js';
import { QueryRequestsDto } from './dto/query-requests.dto.js';

interface RequestRow {
  id: number;
  title: string;
  description: string;
  category_id: number;
  building: string;
  room: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: RequestStatus;
  requester_id: number;
  assigned_technician_id: number | null;
  final_technician_id: number | null;
  resolution_note: string | null;
  created_at: Date;
  updated_at: Date;
}

@Injectable()
export class RequestsService {
  constructor(
    @Optional() @Inject(DATABASE_POOL) private pool?: Pool,
    @Optional() @Inject(FIXFLOW_STORE) private store?: FixFlowStore,
  ) {}

  private mapRequest(row: RequestRow): ServiceRequest {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      categoryId: row.category_id,
      building: row.building,
      room: row.room,
      priority: row.priority,
      status: row.status,
      requesterId: row.requester_id,
      assignedTechnicianId: row.assigned_technician_id,
      finalTechnicianId: row.final_technician_id,
      resolutionNote: row.resolution_note ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private async withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool!.connect();
    try {
      await client.query('BEGIN');
      const result = await fn(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  private async findRequestForUpdate(client: PoolClient, id: number): Promise<RequestRow> {
    const res = await client.query<RequestRow>(
      'SELECT * FROM service_requests WHERE id = $1 FOR UPDATE',
      [id],
    );
    if (!res.rows.length) {
      throw new NotFoundException('Request not found');
    }
    return res.rows[0];
  }

  private checkOwner(requesterId: number, user: User) {
    if (requesterId !== user.id) {
      throw new ForbiddenException('You do not own this request');
    }
  }

  async create(dto: CreateRequestDto, user: User) {
    return this.withTransaction(async (client) => {
      const catRes = await client.query(
        'SELECT id FROM categories WHERE id = $1 AND active = true',
        [dto.categoryId],
      );
      if (!catRes.rows.length) {
        throw new BadRequestException('Invalid or inactive category');
      }

      await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [user.id]);

      const countRes = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count
         FROM service_requests
         WHERE requester_id = $1
           AND status IN ('OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED')`,
        [user.id],
      );

      if (Number(countRes.rows[0].count) >= 5) {
        throw new BadRequestException('Maximum 5 active requests allowed');
      }

      const insertRes = await client.query<RequestRow>(
        `INSERT INTO service_requests
           (title, description, category_id, building, room, priority, status, requester_id)
         VALUES ($1, $2, $3, $4, $5, $6, 'OPEN', $7)
         RETURNING *`,
        [dto.title, dto.description, dto.categoryId, dto.building, dto.room, dto.priority, user.id],
      );

      const created = insertRes.rows[0];

      await client.query(
        `INSERT INTO status_history (request_id, old_status, new_status, actor_id)
         VALUES ($1, NULL, 'OPEN', $2)`,
        [created.id, user.id],
      );

      return this.mapRequest(created);
    });
  }

  async getAll(query: QueryRequestsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    if (!this.pool && this.store) {
      let filtered = [...this.store.requests];
      if (query.search) {
        const search = query.search.toLowerCase();
        filtered = filtered.filter(
          item =>
            item.title.toLowerCase().includes(search) ||
            item.description.toLowerCase().includes(search) ||
            item.building.toLowerCase().includes(search) ||
            item.room.toLowerCase().includes(search),
        );
      }
      if (query.category !== undefined) {
        filtered = filtered.filter(item => item.categoryId === query.category);
      }
      if (query.status) {
        filtered = filtered.filter(item => item.status === query.status);
      }
      if (query.priority) {
        filtered = filtered.filter(item => item.priority === query.priority);
      }
      const total = filtered.length;
      const start = (page - 1) * limit;
      return {
        items: filtered.slice(start, start + limit),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    }

    const conditions: string[] = [];
    const values: any[] = [];

    if (query.search) {
      values.push(`%${query.search}%`);
      const idx = values.length;
      conditions.push(
        `(title ILIKE $${idx} OR description ILIKE $${idx} OR building ILIKE $${idx} OR room ILIKE $${idx})`,
      );
    }

    if (query.category !== undefined) {
      values.push(query.category);
      conditions.push(`category_id = $${values.length}`);
    }

    if (query.status) {
      values.push(query.status);
      conditions.push(`status = $${values.length}`);
    }

    if (query.priority) {
      values.push(query.priority);
      conditions.push(`priority = $${values.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRes = await this.pool!.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM service_requests ${whereClause}`,
      values,
    );
    const total = Number(countRes.rows[0].count);

    const offset = (page - 1) * limit;
    const dataValues = [...values, limit, offset];

    const dataRes = await this.pool!.query<RequestRow>(
      `SELECT * FROM service_requests
       ${whereClause}
       ORDER BY created_at DESC, id DESC
       LIMIT $${dataValues.length - 1} OFFSET $${dataValues.length}`,
      dataValues,
    );

    return {
      items: dataRes.rows.map(row => this.mapRequest(row)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getMine(user: User) {
    if (user.role === 'TECHNICIAN') {
      const res = await this.pool!.query<RequestRow>(
        'SELECT * FROM service_requests WHERE assigned_technician_id = $1 ORDER BY created_at DESC, id DESC',
        [user.id],
      );
      return res.rows.map(row => this.mapRequest(row));
    }

    const res = await this.pool!.query<RequestRow>(
      'SELECT * FROM service_requests WHERE requester_id = $1 ORDER BY created_at DESC, id DESC',
      [user.id],
    );
    return res.rows.map(row => this.mapRequest(row));
  }

  async update(id: number, dto: UpdateRequestDto, user: User) {
    return this.withTransaction(async (client) => {
      const request = await this.findRequestForUpdate(client, id);
      this.checkOwner(request.requester_id, user);

      if (request.status !== 'OPEN') {
        throw new BadRequestException('Only open requests can be edited');
      }

      if (dto.categoryId !== undefined) {
        const catRes = await client.query(
          'SELECT id FROM categories WHERE id = $1 AND active = true',
          [dto.categoryId],
        );
        if (!catRes.rows.length) {
          throw new BadRequestException('Invalid or inactive category');
        }
      }

      const updatedRes = await client.query<RequestRow>(
        `UPDATE service_requests
         SET title = COALESCE($1, title),
             description = COALESCE($2, description),
             category_id = COALESCE($3, category_id),
             building = COALESCE($4, building),
             room = COALESCE($5, room),
             priority = COALESCE($6, priority),
             updated_at = NOW()
         WHERE id = $7
         RETURNING *`,
        [
          dto.title ?? null,
          dto.description ?? null,
          dto.categoryId ?? null,
          dto.building ?? null,
          dto.room ?? null,
          dto.priority ?? null,
          id,
        ],
      );

      return this.mapRequest(updatedRes.rows[0]);
    });
  }

  async cancel(id: number, user: User) {
    return this.withTransaction(async (client) => {
      const request = await this.findRequestForUpdate(client, id);
      this.checkOwner(request.requester_id, user);

      if (request.status !== 'OPEN') {
        throw new BadRequestException('Only open requests can be cancelled');
      }

      const updatedRes = await client.query<RequestRow>(
        `UPDATE service_requests
         SET status = 'CANCELLED', updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [id],
      );

      await client.query(
        `INSERT INTO status_history (request_id, old_status, new_status, actor_id)
         VALUES ($1, $2, 'CANCELLED', $3)`,
        [id, request.status, user.id],
      );

      return this.mapRequest(updatedRes.rows[0]);
    });
  }

  async assign(id: number, technicianId: number, user: User) {
    return this.withTransaction(async (client) => {
      const request = await this.findRequestForUpdate(client, id);

      const techRes = await client.query<{ id: number }>(
        `SELECT id FROM users WHERE id = $1 AND role = 'TECHNICIAN' FOR UPDATE`,
        [technicianId],
      );
      if (!techRes.rows.length) {
        throw new NotFoundException('Technician not found');
      }

      if (request.status !== 'OPEN') {
        throw new BadRequestException('Only open requests can be assigned');
      }

      const supportRes = await client.query(
        `SELECT 1 FROM technician_categories
         WHERE technician_id = $1 AND category_id = $2`,
        [technicianId, request.category_id],
      );
      if (!supportRes.rows.length) {
        throw new BadRequestException('Technician does not support this category');
      }

      const jobsRes = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count
         FROM service_requests
         WHERE assigned_technician_id = $1
           AND status IN ('ASSIGNED', 'IN_PROGRESS')`,
        [technicianId],
      );

      if (Number(jobsRes.rows[0].count) >= 3) {
        throw new BadRequestException('Technician already has 3 active jobs');
      }

      const updatedRes = await client.query<RequestRow>(
        `UPDATE service_requests
         SET assigned_technician_id = $1, status = 'ASSIGNED', updated_at = NOW()
         WHERE id = $2
         RETURNING *`,
        [technicianId, id],
      );

      await client.query(
        `INSERT INTO status_history (request_id, old_status, new_status, actor_id)
         VALUES ($1, $2, 'ASSIGNED', $3)`,
        [id, request.status, user.id],
      );

      return this.mapRequest(updatedRes.rows[0]);
    });
  }

  async start(id: number, user: User) {
    return this.withTransaction(async (client) => {
      const request = await this.findRequestForUpdate(client, id);

      if (request.assigned_technician_id !== user.id) {
        throw new ForbiddenException('This request is not assigned to you');
      }

      if (request.status !== 'ASSIGNED') {
        throw new BadRequestException('Request must be assigned first');
      }

      const updatedRes = await client.query<RequestRow>(
        `UPDATE service_requests
         SET status = 'IN_PROGRESS', updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [id],
      );

      await client.query(
        `INSERT INTO status_history (request_id, old_status, new_status, actor_id)
         VALUES ($1, $2, 'IN_PROGRESS', $3)`,
        [id, request.status, user.id],
      );

      return this.mapRequest(updatedRes.rows[0]);
    });
  }

  async resolve(id: number, note: string, user: User) {
    return this.withTransaction(async (client) => {
      const request = await this.findRequestForUpdate(client, id);

      if (request.assigned_technician_id !== user.id) {
        throw new ForbiddenException('This request is not assigned to you');
      }

      if (request.status !== 'IN_PROGRESS') {
        throw new BadRequestException('Request must be in progress');
      }

      const updatedRes = await client.query<RequestRow>(
        `UPDATE service_requests
         SET status = 'RESOLVED',
             resolution_note = $1,
             final_technician_id = $2,
             updated_at = NOW()
         WHERE id = $3
         RETURNING *`,
        [note, user.id, id],
      );

      await client.query(
        `INSERT INTO status_history (request_id, old_status, new_status, actor_id, note)
         VALUES ($1, $2, 'RESOLVED', $3, $4)`,
        [id, request.status, user.id, note],
      );

      return this.mapRequest(updatedRes.rows[0]);
    });
  }

  async close(id: number, user: User) {
    return this.withTransaction(async (client) => {
      const request = await this.findRequestForUpdate(client, id);
      this.checkOwner(request.requester_id, user);

      if (request.status !== 'RESOLVED') {
        throw new BadRequestException('Only resolved requests can be closed');
      }

      const updatedRes = await client.query<RequestRow>(
        `UPDATE service_requests
         SET status = 'CLOSED', updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [id],
      );

      await client.query(
        `INSERT INTO status_history (request_id, old_status, new_status, actor_id)
         VALUES ($1, $2, 'CLOSED', $3)`,
        [id, request.status, user.id],
      );

      return this.mapRequest(updatedRes.rows[0]);
    });
  }

  async reopen(id: number, reason: string, user: User) {
    return this.withTransaction(async (client) => {
      const request = await this.findRequestForUpdate(client, id);
      this.checkOwner(request.requester_id, user);

      if (request.status !== 'RESOLVED') {
        throw new BadRequestException('Only resolved requests can be reopened');
      }

      await client.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [user.id]);

      const countRes = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count
         FROM service_requests
         WHERE requester_id = $1
           AND status IN ('OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED')`,
        [user.id],
      );

      if (Number(countRes.rows[0].count) >= 5) {
        throw new BadRequestException('Maximum 5 active requests allowed');
      }

      const updatedRes = await client.query<RequestRow>(
        `UPDATE service_requests
         SET status = 'OPEN',
             assigned_technician_id = NULL,
             resolution_note = NULL,
             final_technician_id = NULL,
             updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [id],
      );

      await client.query(
        `INSERT INTO status_history (request_id, old_status, new_status, actor_id, note)
         VALUES ($1, $2, 'OPEN', $3, $4)`,
        [id, request.status, user.id, reason],
      );

      return this.mapRequest(updatedRes.rows[0]);
    });
  }
}
