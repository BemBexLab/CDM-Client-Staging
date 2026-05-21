import { Module } from '@nestjs/common';
import { LeaseListingService } from './lease-listing.service';
import { LeaseListingController } from './lease-listing.controller';
import { LeaseConfigController } from './lease-config.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { DealerModule } from '../dealer/dealer.module';
import { BrokerModule } from '../broker/broker.module';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotificationsModule } from '../notifications/notifications.module';
import { MailerService } from '../common/services/mailer.service';

@Module({
    imports: [PrismaModule, DealerModule, BrokerModule, NotificationsModule],
    controllers: [LeaseListingController, LeaseConfigController],
    providers: [LeaseListingService, RolesGuard, MailerService],
    exports: [LeaseListingService],
})
export class LeaseListingModule { }
