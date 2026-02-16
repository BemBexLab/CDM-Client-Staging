import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Extract current user (dealer) from the request object
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user; // This will be populated by JwtAuthGuard
  },
);
