import { Controller, Get, Post, Param, UseGuards, HttpCode, Delete, Body } from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { NotificationsService } from './notifications.service';

@Controller('admin/notifications')
@UseGuards(SupabaseAuthGuard, RolesGuard)
@Roles('ADMIN')
export class NotificationsController {
    constructor(private notificationsService: NotificationsService) { }

    @Get()
    async getAll() {
        console.log('[AdminNotifications:GET] Starting...');
        const result = await this.notificationsService.getAdminNotifications();
        console.log('[AdminNotifications:GET] Returning', result?.length || 0, 'notifications');
        return result;
    }

    @Post()
    async create(@Body() payload: any) {
        console.log('[AdminNotifications:POST] Creating notification:', payload && { type: payload.type, recipientId: payload.recipientId, recipientRole: payload.recipientRole });
        const result = await this.notificationsService.createNotification(payload);
        console.log('[AdminNotifications:POST] Created notification id=', result?.id);
        return result;
    }

    @Post(':id/read')
    @HttpCode(200)
    async markRead(@Param('id') id: string) {
        await this.notificationsService.markRead(id);
        return { ok: true };
    }

    @Delete(':id')
    @HttpCode(200)
    async deleteOne(@Param('id') id: string) {
        await this.notificationsService.deleteNotification(id);
        return { ok: true };
    }

    @Delete()
    @HttpCode(200)
    async clearAll() {
        await this.notificationsService.clearForRecipient('ADMIN');
        return { ok: true };
    }
}
