import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { JwtAuthGuard } from './jwt-auth.guard';
import { InternalGuard } from './internal.guard';
import { INTERNAL_KEY } from '../decorators/internal.decorator';

@Injectable()
export class ConditionalAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwtAuthGuard: JwtAuthGuard,
    private internalGuard: InternalGuard,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const isInternal = this.reflector.getAllAndOverride<boolean>(INTERNAL_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // If the endpoint is marked as internal, bypass JWT authentication
    if (isInternal) {
      return this.internalGuard.canActivate(context);
    }

    return this.jwtAuthGuard.canActivate(context);
  }
}
