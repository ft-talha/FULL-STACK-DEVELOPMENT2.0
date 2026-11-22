import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { RequestsController } from './requests.controller.js';
import { RequestsService } from './requests.service.js';

describe('RequestsController', () => {
  let controller: RequestsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RequestsController],
      providers: [
        {
          provide: RequestsService,
          useValue: {
            create: vi.fn(),
            getAll: vi.fn(),
            getMine: vi.fn(),
            update: vi.fn(),
            cancel: vi.fn(),
            assign: vi.fn(),
            start: vi.fn(),
            resolve: vi.fn(),
            close: vi.fn(),
            reopen: vi.fn(),
          },
        },
        { provide: JwtService, useValue: { verifyAsync: vi.fn() } },
      ],
    }).compile();

    controller = module.get<RequestsController>(RequestsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
