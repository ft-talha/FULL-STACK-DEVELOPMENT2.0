import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIXFLOW_STORE } from './storage.constants.js';
import type { FixFlowStore } from './storage.interface.js';

const seedPath = join(process.cwd(), 'seed-data.json');
const seedData = existsSync(seedPath)
  ? JSON.parse(readFileSync(seedPath, 'utf8'))
  : {};

export const storageProvider = {
  provide: FIXFLOW_STORE,
  useValue: {
    users: seedData.users ?? [],
    categories: seedData.categories ?? [],
    requests: (seedData.requests ?? []).map((request: any) => ({
      ...request,
      createdAt: new Date(request.createdAt),
      updatedAt: new Date(request.updatedAt)
    })),
    history: (seedData.history ?? []).map((item: any) => ({ ...item, timestamp: new Date(item.timestamp) })),
    feedback: seedData.feedback ?? [],
    nextUserId: Math.max(0, ...(seedData.users ?? []).map((user: { id: number }) => user.id)) + 1,
    nextCategoryId: Math.max(0, ...(seedData.categories ?? []).map((category: { id: number }) => category.id)) + 1,
    nextRequestId: Math.max(0, ...(seedData.requests ?? []).map((request: { id: number }) => request.id)) + 1,
    nextHistoryId: Math.max(0, ...(seedData.history ?? []).map((item: { id: number }) => item.id)) + 1,
    nextFeedbackId: 1
  } satisfies FixFlowStore
};

