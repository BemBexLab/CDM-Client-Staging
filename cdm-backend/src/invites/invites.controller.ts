import { Controller, Post, Body, UseGuards, Req, Get, Param, BadRequestException } from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { InvitesService } from './invites.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@Controller('invites')
export class InvitesController {
    constructor(private invitesService: InvitesService) { }

    // Dealer sends invite to buyer
    @Post()
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER')
    async create(@Body() body: any, @Req() req: any) {
        const dealerId = req.user.id;
        const { buyerId, message } = body;
        if (!buyerId) throw new BadRequestException('buyerId required');
        return this.invitesService.createInvite(dealerId, buyerId, message);
    }

    // Buyer: list received invites
    @Get('received')
    @UseGuards(SupabaseAuthGuard)
    async received(@Req() req: any) {
        const userId = req.user.id;
        return this.invitesService.getReceivedInvites(userId);
    }

    // Seller: list invites sent by the current dealer
    @Get('sent')
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('SELLER')
    async sent(@Req() req: any) {
        const dealerId = req.user.id;
        return this.invitesService.getSentInvites(dealerId);
    }

    // Buyer accepts invite
    @Post(':id/accept')
    @UseGuards(SupabaseAuthGuard, RolesGuard)
    @Roles('BUYER')
    async accept(@Param('id') id: string, @Req() req: any) {
        const userId = req.user.id;
        return this.invitesService.acceptInvite(id, userId);
    }
}
