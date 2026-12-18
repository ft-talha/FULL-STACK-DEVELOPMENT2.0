import { Test, TestingModule } from '@nestjs/testing';
import { ReportsService } from './reports.service.js';
import { DATABASE_POOL } from '../database/database.provider.js';

describe('ReportsService', () => {
  let service: ReportsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: DATABASE_POOL,
          useValue: { query: async () => ({ rows: [] }) },
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
