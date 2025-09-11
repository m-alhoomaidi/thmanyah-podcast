import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { INTERNAL_KEY } from '../decorators/internal.decorator';

@Injectable()
export class InternalGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isInternal = this.reflector.getAllAndOverride<boolean>(INTERNAL_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isInternal) {
      return true;
    }

    // For non-internal endpoints, this guard should not interfere
    // The JwtAuthGuard will handle the authentication
    return true;
  }
}
