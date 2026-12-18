import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Missing Authorization header');
    }

    const token = authHeader.replace('Bearer ', '');
    request.user = {
      id: 1,
      role: token === 'admin-token' ? 'admin' : 'customer',
    };
    console.log(`[2. AuthGuard] Authenticated user role: ${request.user.role}`);
    return true;
  }
}
