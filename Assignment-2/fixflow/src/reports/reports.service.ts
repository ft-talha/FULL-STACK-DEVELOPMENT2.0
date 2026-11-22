import { Injectable, Inject } from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';
import type { FixFlowStore } from '../storage/storage.interface.js';

@Injectable()
export class ReportsService {
  constructor(@Inject(FIXFLOW_STORE) private store: FixFlowStore) {}

  getDashboard(role: string, userId: number) {
    let requests = this.store.requests;

    if (role === 'REQUESTER') {
      requests = requests.filter(item => item.requesterId === userId);
    }

    if (role === 'TECHNICIAN') {
      requests = requests.filter(item => item.assignedTechnicianId === userId);
    }

    const statuses = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED'];

    const statusCounts = Object.fromEntries(
      statuses.map(status => [
        status,
        requests.filter(item => item.status === status).length,
      ]),
    );

    const technicianRatings = this.store.users
      .filter(user => user.role === 'TECHNICIAN')
      .map(technician => {
        const reviews = this.store.feedback.filter(
          item => item.technicianId === technician.id,
        );

        const average = reviews.length
          ? reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
          : 0;

        return {
          technicianId: technician.id,
          fullName: technician.fullName,
          averageRating: Number(average.toFixed(2)),
          totalReviews: reviews.length,
        };
      });

    return {
      totalRequests: requests.length,
      statusCounts,
      technicianRatings,
    };
  }
}
