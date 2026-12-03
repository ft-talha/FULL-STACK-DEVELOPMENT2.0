import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';

@Injectable()
export class CartService {
  constructor(@InjectRepository(Cart) private cartRepo: Repository<Cart>) {}

  async create(dto: any) {
    const existing = await this.cartRepo.findOneBy({ productId: Number(dto.productId) });
    if (existing) {
      existing.quantity += Number(dto.quantity || 1);
      return this.cartRepo.save(existing);
    }
    const item = this.cartRepo.create({ productId: Number(dto.productId), quantity: Number(dto.quantity || 1) });
    return this.cartRepo.save(item);
  }

  findAll() {
    return this.cartRepo.find();
  }

  findOne(id: number) {
    return this.cartRepo.findOneBy({ id });
  }

  async update(productId: number, dto: any) {
    const item = await this.cartRepo.findOneBy({ productId: Number(productId) });
    if (item) {
      item.quantity = Number(dto.quantity);
      return this.cartRepo.save(item);
    }
    return null;
  }

  remove(productId: number) {
    return this.cartRepo.delete({ productId: Number(productId) });
  }

  clearAll() {
    return this.cartRepo.clear();
  }
}
