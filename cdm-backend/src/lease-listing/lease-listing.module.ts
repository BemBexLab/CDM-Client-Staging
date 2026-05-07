import { Module } from '@nestjs/common';
import { LeaseListingService } from './lease-listing.service';
import { LeaseListingController } from './lease-listing.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { DealerModule } from '../dealer/dealer.module';
import { BrokerModule } from '../broker/broker.module';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [PrismaModule, DealerModule, BrokerModule, NotificationsModule],
    controllers: [LeaseListingController],
    providers: [LeaseListingService, RolesGuard],
    exports: [LeaseListingService],
})
export class LeaseListingModule { }
