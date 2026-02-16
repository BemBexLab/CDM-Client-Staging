import { Module } from '@nestjs/common';
import { LeadsService } from './leads.service';
import { LeadsController } from './leads.controller';
import { PrismaService } from '../../prisma/prisma.service'; // Assuming you have PrismaService for DB interactions
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [NotificationsModule],
  controllers: [LeadsController], // Register the controller
  providers: [LeadsService, PrismaService], // Register the service and Prisma service
  exports: [LeadsService],
})
export class LeadsModule { }
