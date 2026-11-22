import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service.js';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: FIXFLOW_STORE,
          useValue: { users: [], nextUserId: 1 },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
