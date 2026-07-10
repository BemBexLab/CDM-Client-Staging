// src/users/users.controller.ts
import { Controller, Post, Body, UseGuards, Req, Get, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) { }

    /**
     * Upsert user profile after Supabase authentication
     * This endpoint is called from the frontend after successful auth
     */
    @Post('profile')
    @UseGuards(SupabaseAuthGuard)
    async upsertProfile(@Body() profileData: any, @Req() req: any) {
        // The user ID from Supabase token
        const userId = req.user.id;
        const email = profileData.email ?? req.user.email;
        const name =
            profileData.name ??
            req.user.email?.split('@')[0] ??
            'User';

        return this.usersService.upsertProfile({
            id: userId,
            email,
            name,
            // preserve undefined so service can decide whether to update
            phone: profileData.phone !== undefined ? profileData.phone : undefined,
            role: profileData.role !== undefined ? profileData.role : undefined,
            is_dealer: profileData.is_dealer !== undefined ? profileData.is_dealer : undefined,
            is_broker: profileData.is_broker !== undefined ? profileData.is_broker : undefined,
            leadEmail: profileData.leadEmail !== undefined ? profileData.leadEmail : undefined,
            // IMPORTANT: pass through profilePicture as-is (do NOT coerce undefined -> null)
            profilePicture: profileData.profilePicture,
        });
    }

    // GET /users?role=ROLE -> list users, optionally filtered by role
    @Get()
    @UseGuards(SupabaseAuthGuard)
    async listUsers(@Query('role') role?: string, @Req() req?: any) {
        const requesterId = req?.user?.id;
        // If requester is a dealer and requesting BUYERs, only return buyers that are not linked to another dealer or are linked to this dealer
        if (role && role.toUpperCase() === 'BUYER' && requesterId) {
            const isDealer = await this.usersService.isDealer(requesterId);
            if (isDealer) {
                const users = await this.usersService.findAvailableForDealer(requesterId);
                return users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt, dealer_id: u.dealer_id }));
            }
        }

        const filter = role ? { role } : undefined;
        const users = await this.usersService.findAll(filter);
        return users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt }));
    }
}
