import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';
import type { FixFlowStore } from '../storage/storage.interface.js';
import type { User, ServiceRequest, RequestStatus } from '../storage/storage.types.js';
import { CreateRequestDto } from './dto/create-request.dto.js';
import { UpdateRequestDto } from './dto/update-request.dto.js';
import { QueryRequestsDto } from './dto/query-requests.dto.js';

@Injectable()
export class RequestsService {
  constructor(@Inject(FIXFLOW_STORE) private store: FixFlowStore) {}
  private queue: Promise<void> = Promise.resolve();

  private runLocked<T>(action: () => T): Promise<T> {
    const result = this.queue.then(action);
    this.queue = result.then(() => undefined, () => undefined);
    return result;
  }

  private findRequest(id: number) {
    const request = this.store.requests.find(item => item.id === id);
    if (!request) throw new NotFoundException('Request not found');
    return request;
  }

  private changeStatus(
    request: ServiceRequest,
    status: RequestStatus,
    actorId: number,
    note?: string,
  ) {
    const oldStatus = request.status;
    request.status = status;
    request.updatedAt = new Date();

    this.store.history.push({
      id: this.store.nextHistoryId++,
      requestId: request.id,
      oldStatus,
      newStatus: status,
      actorId,
      timestamp: new Date(),
      note,
    });
  }

  private checkOwner(request: ServiceRequest, user: User) {
    if (request.requesterId !== user.id) {
      throw new ForbiddenException('You do not own this request');
    }
  }

  create(dto: CreateRequestDto, user: User) {
    return this.runLocked(() => {
      const category = this.store.categories.find(
        item => item.id === dto.categoryId && item.active,
      );

      if (!category) throw new BadRequestException('Invalid or inactive category');

      const activeCount = this.store.requests.filter(
        item =>
          item.requesterId === user.id &&
          ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'].includes(item.status),
      ).length;

      if (activeCount >= 5) {
        throw new BadRequestException('Maximum 5 active requests allowed');
      }

      const request: ServiceRequest = {
        id: this.store.nextRequestId++,
        ...dto,
        status: 'OPEN',
        requesterId: user.id,
        assignedTechnicianId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.store.requests.push(request);

      this.store.history.push({
        id: this.store.nextHistoryId++,
        requestId: request.id,
        oldStatus: null,
        newStatus: 'OPEN',
        actorId: user.id,
        timestamp: new Date(),
      });

      return request;
    });
  }

  getAll(query: QueryRequestsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    let filtered = [...this.store.requests];

    if (query.search) {
      const search = query.search.toLowerCase();
      filtered = filtered.filter(
        item =>
          item.title.toLowerCase().includes(search) ||
          item.description.toLowerCase().includes(search) ||
          item.building.toLowerCase().includes(search) ||
          item.room.toLowerCase().includes(search),
      );
    }

    if (query.category !== undefined) {
      filtered = filtered.filter(item => item.categoryId === query.category);
    }

    if (query.status) {
      filtered = filtered.filter(item => item.status === query.status);
    }

    if (query.priority) {
      filtered = filtered.filter(item => item.priority === query.priority);
    }

    const total = filtered.length;
    const start = (page - 1) * limit;

    return {
      items: filtered.slice(start, start + limit),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  getMine(user: User) {
    if (user.role === 'TECHNICIAN') {
      return this.store.requests.filter(item => item.assignedTechnicianId === user.id);
    }
    return this.store.requests.filter(item => item.requesterId === user.id);
  }

  update(id: number, dto: UpdateRequestDto, user: User) {
    return this.runLocked(() => {
      const request = this.findRequest(id);
      this.checkOwner(request, user);

      if (request.status !== 'OPEN') {
        throw new BadRequestException('Only open requests can be edited');
      }

      if (dto.categoryId !== undefined) {
        const category = this.store.categories.find(
          item => item.id === dto.categoryId && item.active,
        );
        if (!category) throw new BadRequestException('Invalid or inactive category');
      }

      Object.assign(request, dto, { updatedAt: new Date() });
      return request;
    });
  }

  cancel(id: number, user: User) {
    return this.runLocked(() => {
      const request = this.findRequest(id);
      this.checkOwner(request, user);

      if (request.status !== 'OPEN') {
        throw new BadRequestException('Only open requests can be cancelled');
      }

      this.changeStatus(request, 'CANCELLED', user.id);
      return request;
    });
  }

  assign(id: number, technicianId: number, user: User) {
    return this.runLocked(() => {
      const request = this.findRequest(id);
      const technician = this.store.users.find(
        item => item.id === technicianId && item.role === 'TECHNICIAN',
      );

      if (!technician) throw new NotFoundException('Technician not found');

      if (request.status !== 'OPEN') {
        throw new BadRequestException('Only open requests can be assigned');
      }

      if (!technician.supportedCategoryIds.includes(request.categoryId)) {
        throw new BadRequestException('Technician does not support this category');
      }

      const jobCount = this.store.requests.filter(
        item =>
          item.assignedTechnicianId === technicianId &&
          ['ASSIGNED', 'IN_PROGRESS'].includes(item.status),
      ).length;

      if (jobCount >= 3) {
        throw new BadRequestException('Technician already has 3 active jobs');
      }

      request.assignedTechnicianId = technicianId;
      this.changeStatus(request, 'ASSIGNED', user.id);
      return request;
    });
  }

  start(id: number, user: User) {
    return this.runLocked(() => {
      const request = this.findRequest(id);

      if (request.assignedTechnicianId !== user.id) {
        throw new ForbiddenException('This request is not assigned to you');
      }

      if (request.status !== 'ASSIGNED') {
        throw new BadRequestException('Request must be assigned first');
      }

      this.changeStatus(request, 'IN_PROGRESS', user.id);
      return request;
    });
  }

  resolve(id: number, note: string, user: User) {
    return this.runLocked(() => {
      const request = this.findRequest(id);

      if (request.assignedTechnicianId !== user.id) {
        throw new ForbiddenException('This request is not assigned to you');
      }

      if (request.status !== 'IN_PROGRESS') {
        throw new BadRequestException('Request must be in progress');
      }

      request.resolutionNote = note;
      request.finalTechnicianId = user.id;
      this.changeStatus(request, 'RESOLVED', user.id, note);
      return request;
    });
  }

  close(id: number, user: User) {
    return this.runLocked(() => {
      const request = this.findRequest(id);
      this.checkOwner(request, user);

      if (request.status !== 'RESOLVED') {
        throw new BadRequestException('Only resolved requests can be closed');
      }

      this.changeStatus(request, 'CLOSED', user.id);
      return request;
    });
  }

  reopen(id: number, reason: string, user: User) {
    return this.runLocked(() => {
      const request = this.findRequest(id);
      this.checkOwner(request, user);

      if (request.status !== 'RESOLVED') {
        throw new BadRequestException('Only resolved requests can be reopened');
      }

      const activeCount = this.store.requests.filter(
        item =>
          item.requesterId === user.id &&
          ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'].includes(item.status),
      ).length;

      if (activeCount >= 5) {
        throw new BadRequestException('Maximum 5 active requests allowed');
      }

      request.assignedTechnicianId = null;
      request.resolutionNote = undefined;
      request.finalTechnicianId = null;
      this.changeStatus(request, 'OPEN', user.id, reason);
      return request;
    });
  }
}
