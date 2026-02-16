import { Module, forwardRef } from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { FavoritesController } from './favorites.controller';
import { DealerModule } from '../dealer/dealer.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [forwardRef(() => DealerModule), NotificationsModule],
    providers: [FavoritesService],
    controllers: [FavoritesController],
})
export class FavoritesModule { }
