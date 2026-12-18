import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { databaseProvider } from './database.provider.js';
import { DatabaseTestService } from './database-test.service.js';

@Module({
  imports: [ConfigModule],
  providers: [databaseProvider, DatabaseTestService],
  exports: [databaseProvider],
})
export class DatabaseModule {}
