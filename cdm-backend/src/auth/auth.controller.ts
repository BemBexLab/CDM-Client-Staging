// src/auth/auth.controller.ts
import { Body, Controller, Post, Res } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('register')
  async register(
    @Body() body: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      zipCode?: string;
      role?: string;
      isDealer?: boolean;
      isBroker?: boolean;
      leadEmail?: string;
    },
    @Res({ passthrough: true }) res: Response
  ) {
    // Service will set the cookie; just return the result
    return this.authService.register(
      body.name,
      body.email,
      body.password,
      res,
      body.phone,
      body.zipCode,
      body.role,
      body.isDealer,
      body.isBroker,
      body.leadEmail
    );
  }

  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
    @Res({ passthrough: true }) res: Response
  ) {
    // No need to destructure access_token anymore
    return this.authService.login(body.email, body.password, res);
  }

  @Post('google-login')
  async googleLogin(
    @Body() body: { email: string; name?: string; phone?: string },
    @Res({ passthrough: true }) res: Response
  ) {
    return this.authService.loginOrRegisterWithGoogle(body, res);
  }

  @Post('logout')
  async logout(@Res({ passthrough: true }) res: Response) {
    const cookieName = process.env.JWT_COOKIE_NAME || 'cdm_token';
    const isProd = process.env.NODE_ENV === 'production';

    res.clearCookie(cookieName, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      path: '/',
    });

    return { ok: true };
  }
}
