import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class NotificationsService {
    constructor(private prisma: PrismaService) { }

    async createNotification(payload: {
        recipientId?: string | null;
        recipientRole?: Role | null;
        type: string;
        message: string;
        data?: any;
        actorId?: string | null;
    }) {
        try {
            console.log('[createNotification] Starting with payload:', {
                recipientId: payload.recipientId,
                recipientRole: payload.recipientRole,
                type: payload.type,
                message: payload.message,
            });

            const createData: any = {
                recipientId: payload.recipientId || null,
                recipientRole: payload.recipientRole || null,
                type: payload.type,
                message: payload.message,
                data: payload.data || null,
                actorId: payload.actorId || null,
            };

            console.log('[createNotification] Creating with data:', createData);

            const n = await this.prisma.notification.create({
                data: createData,
            });

            console.log('[createNotification] ✓ Successfully created notification:', { id: n.id, type: n.type });
            return n;
        } catch (err: any) {
            console.error('[createNotification] ✗ ERROR - Failed to create notification:', {
                error: err?.message || err,
                code: err?.code,
                meta: err?.meta,
                payload: JSON.stringify(payload),
            });
            throw err;
        }
    }

    async getAdminNotifications() {
        // Admin notifications are those with recipientRole = 'ADMIN' or recipientId = null and recipientRole = 'ADMIN'
        console.log('[Service:getAdminNotifications] Querying for admin notifications...');
        const result = await this.prisma.notification.findMany({
            where: { recipientRole: 'ADMIN' },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
        console.log('[Service:getAdminNotifications] Found', result?.length || 0, 'admin notifications');
        return result;
    }

    async getNotificationsForDealer(dealerId: string, role?: Role | string) {
        // Return notifications addressed to the recipientId OR to the recipientRole (if provided)
        const where: any = {};
        if (role) {
            // Normalize string roles and map legacy 'BROKER' → Role.SELLER
            let targetRole: Role | undefined;
            if (typeof role === 'string') {
                const normalized = String(role).toUpperCase();
                if ((Object.values(Role) as string[]).includes(normalized)) {
                    targetRole = normalized as Role;
                } else if (normalized === 'BROKER') {
                    targetRole = Role.SELLER;
                }
            } else {
                targetRole = role as Role;
            }

            if (targetRole) {
                where.OR = [
                    { recipientId: dealerId },
                    { recipientRole: targetRole },
                ];
                console.log('[Service:getNotificationsForDealer] Query with OR clause - recipientId:', dealerId, 'targetRole:', targetRole);
            } else {
                // Fallback to recipientId only when role cannot be mapped
                where.recipientId = dealerId;
                console.log('[Service:getNotificationsForDealer] Query with recipientId only (no role mapping):', dealerId);
            }
        } else {
            where.recipientId = dealerId;
            console.log('[Service:getNotificationsForDealer] Query with recipientId only (no role provided):', dealerId);
        }

        const res = await this.prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, take: 50 });
        console.log(`[Service:getNotificationsForDealer] dealerId=${dealerId} role=${role} -> ${res?.length || 0} items`);
        return res;
    }

    async markRead(id: string) {
        return this.prisma.notification.update({ where: { id }, data: { read: true } });
    }

    async markReadForRecipient(id: string, recipientId: string) {
        // Only mark read if this notification belongs to the recipient
        const n = await this.prisma.notification.findUnique({ where: { id } });
        if (!n) throw new Error('Notification not found');
        if (n.recipientId !== recipientId) throw new Error('Not authorized');
        return this.prisma.notification.update({ where: { id }, data: { read: true } });
    }

    async clearForRecipient(recipientRole?: string, recipientId?: string) {
        const where: any = {};
        if (recipientRole) {
            const normalized = String(recipientRole).toUpperCase();
            if ((Object.values(Role) as string[]).includes(normalized)) {
                where.recipientRole = normalized;
            } else if (normalized === 'BROKER') {
                where.recipientRole = Role.SELLER;
            }
        }
        if (recipientId) where.recipientId = recipientId;
        return this.prisma.notification.deleteMany({ where });
    }

    async deleteNotification(id: string) {
        return this.prisma.notification.delete({ where: { id } });
    }

    async deleteNotificationForRecipient(id: string, recipientId: string) {
        const n = await this.prisma.notification.findUnique({ where: { id } });
        if (!n) throw new Error('Notification not found');
        if (n.recipientId !== recipientId) throw new Error('Not authorized');
        return this.prisma.notification.delete({ where: { id } });
    }
}
