import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.provider.js';
import { AuthGuard } from '../auth/auth.guard.js';

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(@Inject(DATABASE_POOL) private readonly pool: Pool) {}

  @Get('technicians')
  async getTechnicians() {
    const res = await this.pool.query(
      `SELECT id, full_name AS "fullName", email, role, supported_category_ids AS "supportedCategoryIds"
       FROM users
       WHERE role = 'TECHNICIAN'
       ORDER BY id ASC`,
    );
    return res.rows;
  }
}
