// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { ForgotPasswordController } from './forgot-password.controller';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { DealerModule } from '../dealer/dealer.module';
import { BrokerModule } from '../broker/broker.module';
import { UsersModule } from '../users/users.module';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OtpService } from '../common/services/otp.service';
import { MailerService } from '../common/services/mailer.service';

@Module({
  imports: [
    // Loads env vars; if you already call forRoot({ isGlobal: true }) in AppModule, you can drop this here.
    ConfigModule,
    // Set default strategy so @UseGuards(AuthGuard('jwt')) can omit the name if you want
    PassportModule.register({ defaultStrategy: 'jwt' }),
    DealerModule,
    BrokerModule,
    // UsersModule required so AuthService can create/find non-dealer accounts
    UsersModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const ttl = String(config.get('JWT_ACCESS_TTL') ?? '3600s').trim();
        return {
          secret: config.get<string>('JWT_SECRET'),
          // Accept seconds (`3600`) or a duration (`3600s`) without
          // accidentally turning `3600s` into the invalid `3600ss`.
          signOptions: {
            expiresIn: /^\d+$/.test(ttl) ? `${ttl}s` : ttl,
          },
        };
      },
    }),
  ],
  controllers: [AuthController, ForgotPasswordController],
  providers: [AuthService, JwtStrategy, OtpService, MailerService],
  exports: [
    AuthService,
    JwtModule,           // export if other modules need to sign/verify tokens
    PassportModule,
    OtpService,
    MailerService,
  ],
})
export class AuthModule { }
