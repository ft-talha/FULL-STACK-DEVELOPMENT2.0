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
    requests: [],
    history: [],
    feedback: [],
    nextUserId: Math.max(0, ...(seedData.users ?? []).map((user: { id: number }) => user.id)) + 1,
    nextCategoryId: Math.max(0, ...(seedData.categories ?? []).map((category: { id: number }) => category.id)) + 1,
    nextRequestId: 1,
    nextHistoryId: 1,
    nextFeedbackId: 1,
  } satisfies FixFlowStore,
};
