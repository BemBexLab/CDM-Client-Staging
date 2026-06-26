import { Module, forwardRef } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { DealerModule } from '../dealer/dealer.module';
import { NotificationsUserController } from './notifications.user.controller';

@Module({
    imports: [PrismaModule, forwardRef(() => DealerModule)],
    controllers: [NotificationsController, NotificationsUserController],
    providers: [NotificationsService],
    exports: [NotificationsService],
})
export class NotificationsModule { }
