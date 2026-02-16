import { Controller, Get, Post, Param, UseGuards, HttpCode, Delete } from '@nestjs/common';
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
        return this.notificationsService.getAdminNotifications();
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
