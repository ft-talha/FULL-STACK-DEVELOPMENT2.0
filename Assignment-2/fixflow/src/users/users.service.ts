import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.provider.js';
import type { User, UserRole } from '../storage/storage.types.js';

interface UserRow {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  supported_category_ids: number[];
}

@Injectable()
export class UsersService {
  constructor(
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) {}

  async createUser(fullName: string, email: string, passwordHash: string): Promise<User> {
    try {
      const result = await this.pool.query<UserRow>(
        `INSERT INTO users (full_name, email, password_hash, role)
         VALUES ($1, $2, $3, 'REQUESTER')
         RETURNING id, full_name, email, password_hash, role,
         ARRAY[]::INTEGER[] AS supported_category_ids`,
        [fullName, email, passwordHash],
      );

      return this.mapUser(result.rows[0]);
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('Email already registered');
      }

      throw error;
    }
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const result = await this.pool.query<UserRow>(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.role,
       COALESCE(
         ARRAY_AGG(tc.category_id) FILTER (WHERE tc.category_id IS NOT NULL),
         ARRAY[]::INTEGER[]
       ) AS supported_category_ids
       FROM users u
       LEFT JOIN technician_categories tc ON tc.technician_id = u.id
       WHERE u.email = $1
       GROUP BY u.id`,
      [email],
    );

    return result.rows.length ? this.mapUser(result.rows[0]) : undefined;
  }

  async findById(id: number): Promise<User | undefined> {
    const result = await this.pool.query<UserRow>(
      `SELECT u.id, u.full_name, u.email, u.password_hash, u.role,
       COALESCE(
         ARRAY_AGG(tc.category_id) FILTER (WHERE tc.category_id IS NOT NULL),
         ARRAY[]::INTEGER[]
       ) AS supported_category_ids
       FROM users u
       LEFT JOIN technician_categories tc ON tc.technician_id = u.id
       WHERE u.id = $1
       GROUP BY u.id`,
      [id],
    );

    return result.rows.length ? this.mapUser(result.rows[0]) : undefined;
  }

  private mapUser(row: UserRow): User {
    return {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      supportedCategoryIds: row.supported_category_ids,
    };
  }
}
