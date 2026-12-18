import { Test } from '@nestjs/testing';
import { RequestsService } from './requests.service.js';
import { StorageModule } from '../storage/storage.module.js';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';
import type { FixFlowStore } from '../storage/storage.interface.js';

describe('RequestsService fake storage test', () => {
  it('should use fake storage instead of original storage', async () => {
    const fakeStore: FixFlowStore = {
      users: [],
      categories: [],
      requests: [{
        id: 99,
        title: 'Fake storage request',
        description: 'This request comes from fake storage',
        categoryId: 1,
        building: 'Block A',
        room: '101',
        priority: 'MEDIUM',
        status: 'OPEN',
        requesterId: 1,
        assignedTechnicianId: null,
        createdAt: new Date(),
        updatedAt: new Date()
      }],
      history: [],
      feedback: [],
      nextUserId: 1,
      nextCategoryId: 1,
      nextRequestId: 100,
      nextHistoryId: 1,
      nextFeedbackId: 1
    };

    const moduleRef = await Test.createTestingModule({
      imports: [StorageModule],
      providers: [RequestsService]
    })
      .overrideProvider(FIXFLOW_STORE)
      .useValue(fakeStore)
      .compile();

    const service = moduleRef.get(RequestsService);
    const result = await service.getAll({ page: 1, limit: 10 });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe('Fake storage request');
    expect(result.total).toBe(1);

    await moduleRef.close();
  });
});
