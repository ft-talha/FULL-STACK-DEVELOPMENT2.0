import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { RequestsModule } from './../src/requests/requests.module.js';
import { RequestsService } from './../src/requests/requests.service.js';
import { FIXFLOW_STORE } from './../src/storage/storage.constants.js';
import type { FixFlowStore } from './../src/storage/storage.interface.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  afterEach(async () => {
    await app.close();
  });
});

describe('Fake storage injection', () => {
  it('should use fake storage instead of the original storage', async () => {
    const fakeStore: FixFlowStore = {
      users: [],
      categories: [],
      requests: [
        {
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
          updatedAt: new Date(),
        },
      ],
      history: [],
      feedback: [],
      nextUserId: 1,
      nextCategoryId: 1,
      nextRequestId: 100,
      nextHistoryId: 1,
      nextFeedbackId: 1,
    };

    const moduleRef = await Test.createTestingModule({
      imports: [RequestsModule],
    })
      .overrideProvider(FIXFLOW_STORE)
      .useValue(fakeStore)
      .compile();

    const service = moduleRef.get(RequestsService);
    const result = service.getAll({ page: 1, limit: 10 });

    expect(result.items).toHaveLength(1);
    expect(result.items[0].title).toBe('Fake storage request');
    expect(result.total).toBe(1);

    await moduleRef.close();
  });
});
