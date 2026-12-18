import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from './database.provider.js';

@Injectable()
export class DatabaseTestService implements OnModuleInit {
  constructor(
    @Inject(DATABASE_POOL) private readonly pool: Pool,
  ) {}

  async onModuleInit() {
    try {
      const result = await this.pool.query('SELECT NOW()');
      console.log('PostgreSQL connected successfully!');
      console.log('Database time:', result.rows[0].now);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('PostgreSQL connection failed:', message);
    }
  }
}
