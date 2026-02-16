import { Module } from '@nestjs/common';
import { DealerModule } from '../dealer/dealer.module';
import { InvitesService } from './invites.service';
import { InvitesController } from './invites.controller';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
    imports: [DealerModule],
    controllers: [InvitesController],
    providers: [InvitesService, PrismaService],
    exports: [InvitesService],
})
export class InvitesModule { }
