import { Module } from '@nestjs/common';
import { RequestsController } from './requests.controller.js';
import { RequestsService } from './requests.service.js';
import { FeedbackController } from './feedback.controller.js';
import { FeedbackService } from './feedback.service.js';
import { StorageModule } from '../storage/storage.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [StorageModule, AuthModule],
  controllers: [RequestsController, FeedbackController],
  providers: [RequestsService, FeedbackService],
})
export class RequestsModule {}
