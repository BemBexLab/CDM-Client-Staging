import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { DealerModule } from '../dealer/dealer.module';
import { ListingModule } from '../listing/listing.module';
import { PrismaModule } from '../../prisma/prisma.module';
import { LeadsModule } from '../leads/leads.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { BrokerModule } from '../broker/broker.module';
import { UsersModule } from '../users/users.module';
import { LeaseListingModule } from '../lease-listing/lease-listing.module';

@Module({
  imports: [PrismaModule, DealerModule, ListingModule, LeadsModule, NotificationsModule, UsersModule, BrokerModule, LeaseListingModule],
  controllers: [AdminController],
  providers: [],
})
export class AdminModule { }
