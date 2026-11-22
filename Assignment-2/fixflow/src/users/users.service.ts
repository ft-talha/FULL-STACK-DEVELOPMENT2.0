import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { FIXFLOW_STORE } from '../storage/storage.constants.js';
import type { FixFlowStore } from '../storage/storage.interface.js';
import { User } from '../storage/storage.types.js';

@Injectable()
export class UsersService {
  constructor(
    @Inject(FIXFLOW_STORE) private readonly store: FixFlowStore,
  ) {}

  createUser(fullName: string, email: string, passwordHash: string): User {
    const existing = this.store.users.find(user => user.email === email);

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const user: User = {
      id: this.store.nextUserId++,
      fullName,
      email,
      passwordHash,
      role: 'REQUESTER',
      supportedCategoryIds: [],
    };

    this.store.users.push(user);
    return user;
  }

  findByEmail(email: string): User | undefined {
    return this.store.users.find(user => user.email === email);
  }

  findById(id: number): User | undefined {
    return this.store.users.find(user => user.id === id);
  }
}