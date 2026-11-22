import { Injectable, Inject, NotFoundException, BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';
import type { FixFlowStore } from '../storage/storage.interface.js';

@Injectable()
export class FeedbackService {
  constructor(@Inject(FIXFLOW_STORE) private store: FixFlowStore) {}

  create(requestId: number, userId: number, rating: number, comment?: string) {
    const request = this.store.requests.find(item => item.id === requestId);

    if (!request) throw new NotFoundException('Request not found');

    if (request.requesterId !== userId) {
      throw new ForbiddenException('You cannot review this request');
    }

    if (request.status !== 'CLOSED') {
      throw new BadRequestException('Feedback is allowed only after closing');
    }

    if (!request.finalTechnicianId) {
      throw new BadRequestException('Technician information not found');
    }

    const existing = this.store.feedback.find(item => item.requestId === requestId);

    if (existing) {
      throw new ConflictException('Feedback already submitted');
    }

    const feedback = {
      id: this.store.nextFeedbackId++,
      requestId,
      requesterId: userId,
      technicianId: request.finalTechnicianId,
      rating,
      comment,
      createdAt: new Date(),
    };

    this.store.feedback.push(feedback);
    return feedback;
  }
}

