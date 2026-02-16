import { Module, forwardRef } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { DealerModule } from '../dealer/dealer.module';
import { NotificationsUserController } from './notifications.user.controller';

@Module({
    imports: [forwardRef(() => DealerModule)],
    controllers: [NotificationsController, NotificationsUserController],
    providers: [NotificationsService, PrismaService],
    exports: [NotificationsService],
})
export class NotificationsModule { }
