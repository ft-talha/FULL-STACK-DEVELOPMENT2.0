import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import * as crypto from 'crypto';
import { CreateAuthDto } from './dto/create-auth.dto';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'customer';
}

@Injectable()
export class AuthService {
  private readonly SECRET = 'verdant-super-secret-key-2026';

  private hashPassword(password: string): string {
    return crypto.createHash('sha256').update(password).digest('hex');
  }

  private users: UserRecord[] = [
    {
      id: 1,
      name: 'Verdant Curator',
      email: 'admin@verdant.co',
      passwordHash: crypto.createHash('sha256').update('admin123').digest('hex'),
      role: 'admin',
    },
    {
      id: 2,
      name: 'Elena Shopper',
      email: 'customer@verdant.co',
      passwordHash: crypto.createHash('sha256').update('customer123').digest('hex'),
      role: 'customer',
    },
  ];

  private signToken(user: UserRecord): string {
    const payload = Buffer.from(
      JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role })
    ).toString('base64url');
    const signature = crypto
      .createHmac('sha256', this.SECRET)
      .update(payload)
      .digest('base64url');
    return `${payload}.${signature}`;
  }

  verifyToken(token: string): { id: number; name: string; email: string; role: 'admin' | 'customer' } {
    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new UnauthorizedException('Malformed authentication token');
    }
    const [payload, signature] = parts;
    const expectedSig = crypto
      .createHmac('sha256', this.SECRET)
      .update(payload)
      .digest('base64url');

    if (signature !== expectedSig) {
      throw new UnauthorizedException('Invalid token signature');
    }

    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  }

  register(dto: CreateAuthDto) {
    const exists = this.users.find((u) => u.email.toLowerCase() === dto.email.toLowerCase());
    if (exists) {
      throw new ConflictException('Email is already registered');
    }

    const newUser: UserRecord = {
      id: this.users.length + 1,
      name: dto.name?.trim() || dto.email.split('@')[0],
      email: dto.email.toLowerCase(),
      passwordHash: this.hashPassword(dto.password),
      role: dto.role === 'admin' ? 'admin' : 'customer',
    };
    this.users.push(newUser);

    return {
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      accessToken: this.signToken(newUser),
    };
  }

  login(dto: CreateAuthDto) {
    const user = this.users.find((u) => u.email.toLowerCase() === dto.email.toLowerCase());
    if (!user || user.passwordHash !== this.hashPassword(dto.password)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      accessToken: this.signToken(user),
    };
  }
}
