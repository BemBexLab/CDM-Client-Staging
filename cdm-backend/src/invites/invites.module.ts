import { Module } from '@nestjs/common';
import { DealerModule } from '../dealer/dealer.module';
import { InvitesService } from './invites.service';
import { InvitesController } from './invites.controller';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
    imports: [PrismaModule, DealerModule],
    controllers: [InvitesController],
    providers: [InvitesService],
    exports: [InvitesService],
})
export class InvitesModule { }
