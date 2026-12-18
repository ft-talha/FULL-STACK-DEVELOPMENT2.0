import { Inject, Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.provider.js';

@Injectable()
export class RequestsService {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  private getUserId(userOrId: any): number {
    return typeof userOrId === 'number' ? userOrId : Number(userOrId?.sub || userOrId?.id);
  }

  private async logHistory(requestId: number, oldStatus: string | null, newStatus: string, actorId: number) {
    try {
      const tblRes = await this.pool.query(`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name IN ('service_request_history', 'request_history', 'status_history')
        LIMIT 1
      `);
      const table = tblRes.rows[0]?.table_name;
      if (!table) return;
      await this.pool.query(
        `INSERT INTO ${table} (request_id, old_status, new_status, actor_id) VALUES ($1, $2, $3, $4)`,
        [requestId, oldStatus, newStatus, actorId],
      );
    } catch {
      // Ignore if optional history schema differs
    }
  }

  private mapRow(row: any) {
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
      finalTechnicianId: row.final_technician_id ?? null,
      resolutionNote: row.resolution_note,
      feedbackRating: row.feedback_rating ?? null,
      feedbackComment: row.feedback_comment ?? null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async create(dto: any, user: any) {
    const requesterId = this.getUserId(user);
    const catCheck = await this.pool.query('SELECT id, active FROM categories WHERE id = $1', [dto.categoryId]);
    if (!catCheck.rows.length || !catCheck.rows[0].active) {
      throw new BadRequestException('Selected category does not exist or is inactive');
    }

    const res = await this.pool.query(
      `INSERT INTO service_requests (title, description, category_id, building, room, priority, status, requester_id)
       VALUES ($1, $2, $3, $4, $5, $6, 'OPEN', $7)
       RETURNING *`,
      [dto.title, dto.description, dto.categoryId, dto.building, dto.room, dto.priority || 'MEDIUM', requesterId],
    );
    const created = res.rows[0];
    await this.logHistory(created.id, null, 'OPEN', requesterId);
    return this.mapRow(created);
  }

  async getAll(query: any) {
    const conditions: string[] = [];
    const params: any[] = [];

    if (query.status) {
      params.push(query.status);
      conditions.push(`r.status = $${params.length}`);
    }
    if (query.priority) {
      params.push(query.priority);
      conditions.push(`r.priority = $${params.length}`);
    }
    if (query.categoryId) {
      params.push(Number(query.categoryId));
      conditions.push(`r.category_id = $${params.length}`);
    }
    if (query.search) {
      params.push(`%${query.search}%`);
      conditions.push(`(r.title ILIKE $${params.length} OR r.building ILIKE $${params.length} OR r.room ILIKE $${params.length})`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const res = await this.pool.query(
      `SELECT r.*, f.rating AS feedback_rating, f.comment AS feedback_comment
       FROM service_requests r
       LEFT JOIN feedback f ON f.request_id = r.id
       ${where}
       ORDER BY r.id DESC`,
      params,
    );
    return { items: res.rows.map((r) => this.mapRow(r)), total: res.rows.length };
  }

  async getMine(user: any) {
    const col = user.role === 'TECHNICIAN' ? 'r.assigned_technician_id' : 'r.requester_id';
    const res = await this.pool.query(
      `SELECT r.*, f.rating AS feedback_rating, f.comment AS feedback_comment
       FROM service_requests r
       LEFT JOIN feedback f ON f.request_id = r.id
       WHERE ${col} = $1
       ORDER BY r.id DESC`,
      [this.getUserId(user)],
    );
    return res.rows.map((r) => this.mapRow(r));
  }

  async update(id: number, dto: any, user: any) {
    const userId = this.getUserId(user);
    const req = await this.getOne(id);
    if (req.requester_id !== userId) throw new ForbiddenException('Not your request');
    if (req.status !== 'OPEN') throw new BadRequestException('Only OPEN requests can be edited');

    const res = await this.pool.query(
      `UPDATE service_requests
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           building = COALESCE($3, building),
           room = COALESCE($4, room),
           priority = COALESCE($5, priority),
           updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [dto.title, dto.description, dto.building, dto.room, dto.priority, id],
    );
    return this.mapRow(res.rows[0]);
  }

  async cancel(id: number, user: any) {
    const userId = this.getUserId(user);
    const req = await this.getOne(id);
    if (req.requester_id !== userId) throw new ForbiddenException('Not your request');
    if (req.status !== 'OPEN') throw new BadRequestException('Only OPEN requests can be cancelled');
    return this.transition(id, 'OPEN', 'CANCELLED', userId);
  }

  async assign(id: number, technicianId: number, actor: any) {
    const actorId = this.getUserId(actor);
    const req = await this.getOne(id);
    if (req.status !== 'OPEN') throw new BadRequestException('Only OPEN requests can be assigned');

    const techRes = await this.pool.query(`SELECT id, role FROM users WHERE id = $1`, [technicianId]);
    if (!techRes.rows.length || techRes.rows[0].role !== 'TECHNICIAN') {
      throw new BadRequestException('Invalid technician ID');
    }

    const res = await this.pool.query(
      `UPDATE service_requests
       SET status = 'ASSIGNED', assigned_technician_id = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [technicianId, id],
    );
    await this.logHistory(id, 'OPEN', 'ASSIGNED', actorId);
    return this.mapRow(res.rows[0]);
  }

  async start(id: number, tech: any) {
    const techId = this.getUserId(tech);
    const req = await this.getOne(id);
    if (req.assigned_technician_id !== techId) throw new ForbiddenException('Not assigned to you');
    if (req.status !== 'ASSIGNED') throw new BadRequestException('Request must be ASSIGNED to start');
    return this.transition(id, 'ASSIGNED', 'IN_PROGRESS', techId);
  }

  async resolve(id: number, resolutionNote: string, tech: any) {
    const techId = this.getUserId(tech);
    const req = await this.getOne(id);
    if (req.assigned_technician_id !== techId) throw new ForbiddenException('Not assigned to you');
    if (req.status !== 'IN_PROGRESS') throw new BadRequestException('Request must be IN_PROGRESS to resolve');

    const res = await this.pool.query(
      `UPDATE service_requests
       SET status = 'RESOLVED', resolution_note = $1, final_technician_id = $2, updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [resolutionNote, techId, id],
    );
    await this.logHistory(id, 'IN_PROGRESS', 'RESOLVED', techId);
    return this.mapRow(res.rows[0]);
  }

  async close(id: number, user: any) {
    const userId = this.getUserId(user);
    const req = await this.getOne(id);
    if (req.requester_id !== userId) throw new ForbiddenException('Not your request');
    if (req.status !== 'RESOLVED') throw new BadRequestException('Only RESOLVED requests can be closed');
    return this.transition(id, 'RESOLVED', 'CLOSED', userId);
  }

  async reopen(id: number, reason: string, user: any) {
    const userId = this.getUserId(user);
    const req = await this.getOne(id);
    if (req.requester_id !== userId) throw new ForbiddenException('Not your request');
    if (req.status !== 'RESOLVED') throw new BadRequestException('Only RESOLVED requests can be reopened');

    const res = await this.pool.query(
      `UPDATE service_requests
       SET status = 'OPEN', assigned_technician_id = NULL, resolution_note = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [`Reopened: ${reason}`, id],
    );
    await this.logHistory(id, 'RESOLVED', 'OPEN', userId);
    return this.mapRow(res.rows[0]);
  }

  private async getOne(id: number) {
    const res = await this.pool.query('SELECT * FROM service_requests WHERE id = $1', [id]);
    if (!res.rows.length) throw new NotFoundException('Request not found');
    return res.rows[0];
  }

  private async transition(id: number, oldStatus: string, newStatus: string, actorId: number) {
    const res = await this.pool.query(
      `UPDATE service_requests SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [newStatus, id],
    );
    await this.logHistory(id, oldStatus, newStatus, actorId);
    return this.mapRow(res.rows[0]);
  }
}
