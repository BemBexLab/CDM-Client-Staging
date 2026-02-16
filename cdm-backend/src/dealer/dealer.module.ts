import { Module, forwardRef } from '@nestjs/common';
import { DealerService } from './dealer.service';
import { DealerController } from './dealer.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { UsersModule } from '../users/users.module';
import { SftpController } from './sftp.controller';
import { SftpService } from './sftp.service';

@Module({
  imports: [forwardRef(() => NotificationsModule), UsersModule],
  controllers: [DealerController, SftpController],
  providers: [DealerService, PrismaService, SftpService],
  exports: [DealerService],
})
export class DealerModule { }
