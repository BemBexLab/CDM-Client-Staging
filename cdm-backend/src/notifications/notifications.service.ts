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
            const n = await this.prisma.notification.create({
                data: {
                    recipientId: payload.recipientId || null,
                    recipientRole: (payload.recipientRole as Role) || null,
                    type: payload.type,
                    message: payload.message,
                    data: payload.data || null,
                    actorId: payload.actorId || null,
                }
            });
            return n;
        } catch (err) {
            console.error('Failed to create notification', err);
            throw new InternalServerErrorException('Failed to create notification');
        }
    }

    async getAdminNotifications() {
        // Admin notifications are those with recipientRole = 'ADMIN' or recipientId = null and recipientRole = 'ADMIN'
        return this.prisma.notification.findMany({
            where: { recipientRole: 'ADMIN' },
            orderBy: { createdAt: 'desc' },
        });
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
            } else {
                // Fallback to recipientId only when role cannot be mapped
                where.recipientId = dealerId;
            }
        } else {
            where.recipientId = dealerId;
        }

        const res = await this.prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' } });
        console.log(`NotificationsService.getNotificationsForDealer dealerId=${dealerId} role=${role} -> ${res.length}`);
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
