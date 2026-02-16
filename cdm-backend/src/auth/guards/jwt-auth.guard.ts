import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    constructor(private prisma: PrismaService) {
        super();
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        // First, let Passport verify the JWT token
        const isValid = await super.canActivate(context);

        if (!isValid) {
            return false;
        }

        // Extract the user from the request (set by Passport after JWT validation)
        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.id) {
            throw new UnauthorizedException('Invalid token payload');
        }

        // Verify that the dealer still exists in the database
        const dealer = await this.prisma.dealer.findUnique({
            where: { id: user.id },
        });

        if (!dealer) {
            throw new UnauthorizedException('User not found');
        }

        // Optionally, you can update the request.user with fresh data from DB
        // request.user = { ...user, ...dealer };

        return true;
    }
}
