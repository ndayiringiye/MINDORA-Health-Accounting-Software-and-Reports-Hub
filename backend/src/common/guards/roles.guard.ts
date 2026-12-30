import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleName } from '@prisma/client';
import type { AuthRequest } from './auth-user';
import { ROLES } from './decorators';
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const user = request.user;
    if (!user) return true; // public route; JwtAuthGuard has already run
    const readOnly = ['GET', 'HEAD', 'OPTIONS'].includes(request.method);
    if (user.role === RoleName.viewer && !readOnly) {
      throw new ForbiddenException('Viewers have read-only access');
    }
    const allowed = this.reflector.getAllAndOverride<RoleName[]>(ROLES, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (allowed && !allowed.includes(user.role)) {
      throw new ForbiddenException('You do not have permission to do this');
    }
    return true;
  }
}