import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from '../database/database.provider.js';
import type { Category } from '../storage/storage.types.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

interface CategoryRow {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

@Injectable()
export class CategoriesService {
  constructor(
    @Inject(DATABASE_POOL) private pool: Pool,
  ) {}

  async getAll(): Promise<Category[]> {
    const result = await this.pool.query<CategoryRow>(
      'SELECT id, name, description, active FROM categories ORDER BY id',
    );

    return result.rows.map(row => this.mapCategory(row));
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const result = await this.pool.query<CategoryRow>(
      `INSERT INTO categories (name, description, active)
       VALUES ($1, $2, true)
       RETURNING id, name, description, active`,
      [dto.name, dto.description],
    );

    return this.mapCategory(result.rows[0]);
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const result = await this.pool.query<CategoryRow>(
      `UPDATE categories
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           active = COALESCE($3, active)
       WHERE id = $4
       RETURNING id, name, description, active`,
      [dto.name ?? null, dto.description ?? null, dto.active ?? null, id],
    );

    if (!result.rows.length) {
      throw new NotFoundException('Category not found');
    }

    return this.mapCategory(result.rows[0]);
  }

  private mapCategory(row: CategoryRow): Category {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      active: row.active,
    };
  }
}
