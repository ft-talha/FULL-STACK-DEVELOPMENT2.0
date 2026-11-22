import {
  User,
  Category,
  ServiceRequest,
  StatusHistory,
  Feedback,
} from './storage.types.js';

export interface FixFlowStore {
  users: User[];
  categories: Category[];
  requests: ServiceRequest[];
  history: StatusHistory[];
  feedback: Feedback[];

  nextUserId: number;
  nextCategoryId: number;
  nextRequestId: number;
  nextHistoryId: number;
  nextFeedbackId: number;
}