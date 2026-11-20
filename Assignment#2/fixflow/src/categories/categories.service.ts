import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';
import type { FixFlowStore } from '../storage/storage.interface.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(
    @Inject(FIXFLOW_STORE) private store: FixFlowStore,
  ) {}

  getAll() {
    return this.store.categories;
  }

  create(dto: CreateCategoryDto) {
    const category = {
      id: this.store.nextCategoryId++,
      name: dto.name,
      description: dto.description,
      active: true,
    };

    this.store.categories.push(category);
    return category;
  }

  update(id: number, dto: UpdateCategoryDto) {
    const category = this.store.categories.find(item => item.id === id);

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    Object.assign(category, dto);
    return category;
  }
}