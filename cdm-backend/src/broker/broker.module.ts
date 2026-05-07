import { Module, forwardRef } from '@nestjs/common';
import { BrokerService } from './broker.service';
import { BrokerController } from './broker.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [forwardRef(() => NotificationsModule), UsersModule],
  controllers: [BrokerController],
  providers: [BrokerService, PrismaService],
  exports: [BrokerService],
})
export class BrokerModule { }
