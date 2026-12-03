import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { Cart } from '../cart/entities/cart.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(Cart) private cartRepo: Repository<Cart>,
  ) {}

  async create(dto: any) {
    const order = this.orderRepo.create({
      customer: dto.customer || {},
      items: dto.items || [],
      totalAmount: dto.totalAmount || 0,
      status: 'Placed',
    });
    const saved = await this.orderRepo.save(order);
    await this.cartRepo.clear();
    return saved;
  }

  findAll() {
    return this.orderRepo.find();
  }

  findOne(id: number) {
    return this.orderRepo.findOneBy({ id });
  }

  update(id: number, dto: any) {
    return this.orderRepo.update(id, dto);
  }

  remove(id: number) {
    return this.orderRepo.delete(id);
  }
}
