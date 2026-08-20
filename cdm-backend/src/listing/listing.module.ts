// src/listing/listing.module.ts
import { Module } from '@nestjs/common';
import { ListingService } from './listing.service';
import { ListingController } from './listing.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { DealerModule } from '../dealer/dealer.module';
import { BrokerModule } from '../broker/broker.module';
import { UsersModule } from '../users/users.module';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [PrismaModule, DealerModule, BrokerModule, UsersModule, NotificationsModule],
  controllers: [ListingController],
  providers: [ListingService, RolesGuard],
  exports: [ListingService],
})
export class ListingModule { }
