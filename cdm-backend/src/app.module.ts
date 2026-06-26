import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'; // ✅ import ConfigModule
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ContactModule } from './contact/contact.module';
import { UsersModule } from './users/users.module';
import { DealerModule } from './dealer/dealer.module';
import { BrokerModule } from './broker/broker.module';
import { ListingModule } from './listing/listing.module';
import { LeaseListingModule } from './lease-listing/lease-listing.module';
import { AdminModule } from './admin/admin.module';
import { LeadsModule } from './leads/leads.module';
import { FavoritesModule } from './favorites/favorites.module';
import { FinanceEstimatesModule } from './finance-estimates/finance-estimates.module';
import { TradeInModule } from './trade-in/trade-in.module';
import { InvitesModule } from './invites/invites.module';
import { PaymentsModule } from './payments/payments.module';
import { RolesGuard } from './common/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // ✅ makes ConfigService available globally
    }),
    AuthModule,
    UsersModule,
    DealerModule,
    BrokerModule,
    // Contact module for storing contact form submissions
    ContactModule,
    ListingModule,
    LeaseListingModule,
    AdminModule,
    LeadsModule,
    // Favorites for buyers
    FavoritesModule,
    FinanceEstimatesModule,
    TradeInModule,
    InvitesModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [AppService, RolesGuard],
})
export class AppModule { }
