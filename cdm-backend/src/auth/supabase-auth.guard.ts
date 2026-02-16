// src/auth/supabase-auth.guard.ts
import {
    Injectable,
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
} from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
    private supabase;

    constructor(private config: ConfigService) {
        const supabaseUrl = this.config.get<string>('SUPABASE_URL');
        const supabaseServiceKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');

        if (!supabaseUrl || !supabaseServiceKey) {
            throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment');
        }

        this.supabase = createClient(supabaseUrl, supabaseServiceKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedException('No authorization token provided');
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        try {
            // Verify the JWT token using Supabase
            const { data, error } = await this.supabase.auth.getUser(token);

            if (error || !data.user) {
                throw new UnauthorizedException('Invalid or expired token');
            }

            // Extract role and is_dealer from user metadata (various keys may be used)
            const metadata = (data.user as any).user_metadata || {};
            const roleFromMeta = metadata.user_type || metadata.role || metadata.userType || undefined;
            const isDealerMeta = typeof metadata.is_dealer !== 'undefined' ? Boolean(metadata.is_dealer) : undefined;

            // Attach user information to the request object
            request.user = {
                id: data.user.id,
                email: data.user.email,
                // prefer metadata role (if present), otherwise default to BUYER
                role: roleFromMeta || 'BUYER',
                is_dealer: isDealerMeta || false,
            };

            return true;
        } catch (error) {
            throw new UnauthorizedException('Token verification failed');
        }
    }
}
