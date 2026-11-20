import { Module } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { StorageModule } from '../storage/storage.module.js';

@Module({
  imports: [StorageModule],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}