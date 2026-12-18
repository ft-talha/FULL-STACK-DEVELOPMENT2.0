import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();
    const req = context.switchToHttp().getRequest();
    console.log(`[3. Interceptor Before] ${req.method} ${req.url}`);

    return next.handle().pipe(
      tap(() => console.log(`[5. Interceptor After] Completed in ${Date.now() - now}ms`)),
    );
  }
}
