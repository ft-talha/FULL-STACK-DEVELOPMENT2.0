import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello() {
    return {
      message: 'Store API is running & Connected to PostgreSQL!',
      endpoints: ['/products', '/cart', '/orders', '/auth'],
    };
  }
}
