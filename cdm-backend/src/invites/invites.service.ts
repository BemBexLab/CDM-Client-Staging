import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class InvitesService {
    constructor(private prisma: PrismaService) { }

    async createInvite(dealerId: string, buyerId: string, message?: string) {
        // Ensure buyer exists and is not a dealer
        const buyer = await this.prisma.user.findUnique({ where: { id: buyerId } });
        if (!buyer) throw new NotFoundException('Buyer not found');
        // create invite
        return this.prisma.invite.create({ data: { dealerId, buyerId, message } });
    }

    async getReceivedInvites(buyerId: string) {
        return this.prisma.invite.findMany({
            where: { buyerId },
            include: { dealer: { select: { id: true, name: true, email: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getSentInvites(dealerId: string) {
        return this.prisma.invite.findMany({
            where: { dealerId },
            include: { buyer: { select: { id: true, name: true, email: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async acceptInvite(inviteId: string, buyerId: string) {
        const invite = await this.prisma.invite.findUnique({ where: { id: inviteId } });
        if (!invite) throw new NotFoundException('Invite not found');
        if (invite.buyerId !== buyerId) throw new BadRequestException('Not allowed');
        if (invite.status !== 'Pending') throw new BadRequestException('Invite is not pending');

        // Transaction: update invite status and set user's dealer_id
        return this.prisma.$transaction(async (tx) => {
            await tx.invite.update({ where: { id: inviteId }, data: { status: 'Accepted' } });
            await tx.user.update({ where: { id: buyerId }, data: { dealer_id: invite.dealerId } });
            return { ok: true };
        });
    }
}
