import { Controller, Post, Body, Param, ParseIntPipe, Req, UseGuards } from '@nestjs/common';
import { FeedbackService } from './feedback.service.js';
import { FeedbackDto } from './dto/feedback.dto.js';
import { AuthGuard } from '../auth/auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';

@Controller('requests')
@UseGuards(AuthGuard, RolesGuard)
export class FeedbackController {
  constructor(private feedbackService: FeedbackService) {}

  @Post(':id/feedback')
  @Roles('REQUESTER')
  create(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: FeedbackDto,
    @Req() req: any,
  ) {
    return this.feedbackService.create(id, req.user.id, dto.rating, dto.comment);
  }
}

