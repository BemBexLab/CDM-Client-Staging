import { Controller, Get, Post, Param, UseGuards, HttpCode, Delete } from '@nestjs/common';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(SupabaseAuthGuard)
export class NotificationsUserController {
    constructor(private notificationsService: NotificationsService) { }

    @Get()
    async getMyNotifications(@CurrentUser() user: any) {
        console.log('[UserNotifications:GET] user.id=', user?.id, 'user.role=', user?.role);
        const notifs = await this.notificationsService.getNotificationsForDealer(user.id, user.role);
        console.log('[UserNotifications:GET] Queried for user:', user?.id, 'with role:', user?.role, '-> found', notifs?.length || 0, 'notifications');
        console.log('[UserNotifications:GET] Returning:', JSON.stringify(notifs || [], null, 2).substring(0, 500));
        return notifs;
    }

    @Post(':id/read')
    @HttpCode(200)
    async markRead(@Param('id') id: string, @CurrentUser() user: any) {
        await this.notificationsService.markReadForRecipient(id, user.id);
        return { ok: true };
    }

    @Delete(':id')
    @HttpCode(200)
    async deleteOne(@Param('id') id: string, @CurrentUser() user: any) {
        await this.notificationsService.deleteNotificationForRecipient(id, user.id);
        return { ok: true };
    }

    @Delete()
    @HttpCode(200)
    async clearAll(@CurrentUser() user: any) {
        await this.notificationsService.clearForRecipient(undefined, user.id);
        return { ok: true };
    }
}
