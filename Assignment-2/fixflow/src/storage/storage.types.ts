
export type UserRole = 'REQUESTER' | 'TECHNICIAN' | 'DISPATCHER';

export type RequestStatus =
    | 'OPEN'
    | 'ASSIGNED'
    | 'IN_PROGRESS'
    | 'RESOLVED'
    | 'CLOSED'
    | 'CANCELLED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
    id: number;
    fullName: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    supportedCategoryIds: number[];
}

export interface Category {
    id: number;
    name: string;
    description: string;
    active: boolean;
}

export interface ServiceRequest {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  building: string;
  room: string;
  priority: Priority;
  status: RequestStatus;
  requesterId: number;
  assignedTechnicianId: number | null;
  createdAt: Date;
  updatedAt: Date;
  resolutionNote?: string;
  finalTechnicianId?: number | null;
}

export interface StatusHistory {
  id: number;
  requestId: number;
  oldStatus: RequestStatus | null;
  newStatus: RequestStatus;
  actorId: number;
  timestamp: Date;
  note?: string;
}

export interface Feedback {
  id: number;
  requestId: number;
  requesterId: number;
  technicianId: number;
  rating: number;
  comment?: string;
  createdAt: Date;
}
