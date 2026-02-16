import { Controller, Post, Body, UseGuards, Get, Delete, Param, Request, BadRequestException } from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { CreateFavoriteDto } from './dto/create-favorite.dto';

@Controller('favorites')
export class FavoritesController {
    constructor(private favService: FavoritesService) { }

    @UseGuards(SupabaseAuthGuard)
    @Post()
    async addFavorite(@Request() req: any, @Body() dto: CreateFavoriteDto) {
        const buyerId = req.user?.id;
        console.log('FavoritesController.addFavorite - user:', { id: buyerId, headerRole: req.user?.role });
        console.log('FavoritesController.addFavorite - body:', dto, 'query:', req.query, 'headers:', req.headers);

        // Support listingId from body OR query param OR custom header for robustness
        const listingId = dto?.listingId || req.query?.listingId || req.headers['x-listing-id'];

        if (!listingId) {
            throw new BadRequestException('Missing listingId in request body or query');
        }

        return this.favService.createFavorite(buyerId, String(listingId));
    }

    @UseGuards(SupabaseAuthGuard)
    @Delete('listing/:listingId')
    async removeFavorite(@Request() req: any, @Param('listingId') listingId: string) {
        const buyerId = req.user?.id;
        return this.favService.removeFavoriteByListing(buyerId, listingId);
    }

    @UseGuards(SupabaseAuthGuard)
    @Get('my')
    async myFavorites(@Request() req: any) {
        const buyerId = req.user?.id;
        return this.favService.getFavoritesForBuyer(buyerId);
    }
}
