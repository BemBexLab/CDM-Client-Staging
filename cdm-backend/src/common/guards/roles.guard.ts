import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Inject } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { DealerService } from '../../dealer/dealer.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector, private dealerService: DealerService) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user || !user.id) {
      throw new ForbiddenException('No user on request');
    }

    // Fetch authoritative role from DB if possible, otherwise fall back to token metadata
    const dealer = await this.dealerService.findById(user.id);
    let role = '';
    if (dealer && dealer.role) {
      role = dealer.role.toString().toUpperCase();
    } else if (user.role) {
      // SupabaseAuthGuard populates `request.user.role` from user_metadata when available
      role = String(user.role).toUpperCase();
    }

    const allowed = requiredRoles.map(r => r.toString().toUpperCase());
    if (!allowed.includes(role)) {
      throw new ForbiddenException('Forbidden');
    }

    return true;
  }
}
