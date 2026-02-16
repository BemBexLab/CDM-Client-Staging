import { Injectable, NotFoundException, InternalServerErrorException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class FavoritesService {
    constructor(private prisma: PrismaService, private notifications: NotificationsService) { }

    async createFavorite(buyerId: string, listingId: string) {
        try {
            // Ensure buyer exists and is a BUYER
            let buyer = await this.prisma.dealer.findUnique({ where: { id: buyerId } });

            // If dealer record not found, check users table (some accounts are stored in `users`)
            if (!buyer) {
                const user = await this.prisma.user.findUnique({ where: { id: buyerId } as any });
                if (user) {
                    const userRole = (user.role || '').toString().toUpperCase();
                    if (userRole !== 'BUYER') {
                        throw new ConflictException('Only buyers can add favorites');
                    }

                    // Create a corresponding Dealer record so favorites (which reference dealers) can be created.
                    // Reuse the same id to keep references consistent across the app.
                    try {
                        buyer = await this.prisma.dealer.create({
                            data: {
                                id: user.id,
                                name: user.name || user.email || 'Unknown',
                                email: user.email,
                                password: '',
                                phone: user.phone ?? undefined,
                                role: user.role as any,
                            },
                        });
                    } catch (createErr) {
                        console.warn('Failed to create Dealer from user record:', createErr);
                        throw new InternalServerErrorException('Failed to map user to dealer');
                    }
                } else {
                    throw new NotFoundException('Buyer not found');
                }
            }

            const role = (buyer.role || '').toString().toUpperCase();
            if (role !== 'BUYER') {
                // If not buyer, do not allow marking favorites
                throw new ConflictException('Only buyers can add favorites');
            }
            // Ensure listing exists
            const listing = await this.prisma.listing.findUnique({ where: { id: listingId } });
            if (!listing) throw new NotFoundException('Listing not found');

            // Prevent duplicate favorites
            if (!this.prisma.favorite) {
                throw new InternalServerErrorException('Prisma client does not have `favorite` model. Run `npx prisma generate` after migrating.');
            }
            const existing = await this.prisma.favorite.findFirst({ where: { buyerId, listingId } });
            if (existing) return existing;

            const created = await this.prisma.favorite.create({ data: { buyerId, listingId } });

            // Create notifications for buyer and admin (best-effort)
            try {
                await this.notifications.createNotification({
                    recipientId: buyerId,
                    type: 'favorite.add',
                    message: `You added a favorite: ${listing.make} ${listing.model} (${listing.year})`,
                    data: { listingId },
                    actorId: buyerId,
                });
            } catch (e) {
                console.warn('Failed to create buyer favorite notification', e);
            }

            // Notify the seller (owner of the listing) that their listing was favorited
            try {
                await this.notifications.createNotification({
                    recipientId: listing.dealerId,
                    type: 'favorite.add.seller',
                    message: `Your listing was favorited by ${buyer.name || buyer.email || buyerId}: ${listing.make} ${listing.model} (${listing.year})`,
                    data: { listingId, buyerId },
                    actorId: buyerId,
                });
            } catch (e) {
                console.warn('Failed to create seller favorite notification', e);
            }

            try {
                await this.notifications.createNotification({
                    recipientRole: 'ADMIN',
                    type: 'favorite.add',
                    message: `Listing favorited by ${buyer.name || buyer.email || buyerId}: ${listing.make} ${listing.model} (${listing.year})`,
                    data: { listingId, buyerId },
                    actorId: buyerId,
                });
            } catch (e) {
                console.warn('Failed to create admin favorite notification', e);
            }

            return created;
        } catch (error: any) {
            console.error('FavoritesService.createFavorite error:', error);
            if (error instanceof NotFoundException) throw error;
            if (error instanceof ConflictException) throw error;
            // Surface original message when possible for easier debugging
            throw new InternalServerErrorException(error?.message || 'Failed to add favorite');
        }
    }

    async removeFavoriteByListing(buyerId: string, listingId: string) {
        if (!this.prisma.favorite) {
            throw new InternalServerErrorException('Prisma client does not have `favorite` model. Run `npx prisma generate` after migrating.');
        }
        const existing = await this.prisma.favorite.findFirst({ where: { buyerId, listingId } });
        if (!existing) throw new NotFoundException('Favorite not found');
        await this.prisma.favorite.delete({ where: { id: existing.id } });

        // Try to create notifications for buyer and admin about removal
        try {
            // fetch listing for human message
            const listing = await this.prisma.listing.findUnique({ where: { id: listingId } });
            await this.notifications.createNotification({
                recipientId: buyerId,
                type: 'favorite.remove',
                message: `You removed a favorite: ${listing?.make} ${listing?.model} (${listing?.year})`,
                data: { listingId },
                actorId: buyerId,
            });
        } catch (e) {
            console.warn('Failed to create buyer favorite removal notification', e);
        }

        try {
            await this.notifications.createNotification({
                recipientRole: 'ADMIN',
                type: 'favorite.remove',
                message: `Favorite removed by ${buyerId} for listing ${listingId}`,
                data: { listingId, buyerId },
                actorId: buyerId,
            });
        } catch (e) {
            console.warn('Failed to create admin favorite removal notification', e);
        }

        return { ok: true };
    }

    async getFavoritesForBuyer(buyerId: string) {
        if (!this.prisma.favorite) {
            throw new InternalServerErrorException('Prisma client does not have `favorite` model. Run `npx prisma generate` after migrating.');
        }
        return this.prisma.favorite.findMany({
            where: { buyerId },
            include: { listing: { include: { images: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
}
