import { Test, TestingModule } from '@nestjs/testing';
import { ReportsService } from './reports.service.js';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';

describe('ReportsService', () => {
  let service: ReportsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: FIXFLOW_STORE,
          useValue: { requests: [], users: [], feedback: [] },
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
