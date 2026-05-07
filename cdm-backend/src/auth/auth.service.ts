import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import { JwtService } from '@nestjs/jwt';
import { DealerService } from '../dealer/dealer.service';
import { BrokerService } from '../broker/broker.service';
import { UsersService } from '../users/users.service';
import { Dealer, User, Broker } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';

@Injectable()
export class AuthService {
  constructor(
    private dealerService: DealerService,
    private brokerService: BrokerService,
    private usersService: UsersService,
    private jwtService: JwtService,
    private config: ConfigService,
  ) { }

  // --- Email/Password Registration ---
  async register(
    name: string,
    email: string,
    password: string,
    res: Response,
    phone?: string,
    zipCode?: string,
    role?: string,
    isDealer?: boolean,
    isBroker?: boolean,
    leadEmail?: string,
  ) {
    try {
      // Create Supabase auth user first so auth.users has name/phone stored
      const supabaseUrl = this.config.get<string>('SUPABASE_URL');
      const supabaseServiceKey = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');

      if (!supabaseUrl || !supabaseServiceKey) {
        throw new InternalServerErrorException('Missing Supabase configuration');
      }

      const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      // Prepare user metadata
      const cleanedPhone = phone ? phone.trim() : undefined;
      const meta: any = {
        name: name?.trim() || undefined,
        full_name: name?.trim() || undefined, // This maps to Display Name in Supabase
      };
      if (cleanedPhone) meta.phone = cleanedPhone;
      if (role) meta.user_type = role;
      if (typeof isDealer === 'boolean') meta.is_dealer = isDealer;

      // Create user with admin API - set phone directly ONLY if it's in E.164 format
      const createUserPayload: any = {
        email: email,
        password: password,
        user_metadata: meta,
        email_confirm: true,
      };

      // Supabase requires the `phone` field to be in E.164 format. Only set it
      // when the provided phone looks like E.164 (e.g. +123456789).
      const e164Regex = /^\+\d{6,15}$/; // allow between 6 and 15 digits after '+'
      if (cleanedPhone && e164Regex.test(cleanedPhone)) {
        createUserPayload.phone = cleanedPhone;
      } else if (cleanedPhone) {
        // Keep phone in metadata so the app can still store/display it, but
        // avoid passing it to Supabase admin createUser to prevent format errors.
        console.warn('Phone not in E.164 format; skipping direct Supabase phone field', cleanedPhone);
      }

      console.log('📝 Creating Supabase user with payload:', {
        email,
        phone: createUserPayload.phone,
        metadata_keys: Object.keys(meta),
        metadata: meta
      });

      const createRes = await supabaseAdmin.auth.admin.createUser(createUserPayload);

      console.log('✅ Supabase user created:', {
        userId: createRes.data?.user?.id,
        email: createRes.data?.user?.email,
        phone: createRes.data?.user?.phone,
        metadata: createRes.data?.user?.user_metadata
      });

      const createdUser = createRes.data?.user || (createRes.data as any);
      const createUserError = createRes.error;

      if (createUserError || !createdUser) {
        console.error('Supabase createUser error:', createRes.error || 'no user returned');
        // Check for specific Supabase duplicate errors
        const errorMsg = (createUserError?.message || '').toLowerCase();

        // Check phone FIRST (more specific) before checking email (more general)
        if (errorMsg.includes('phone') && (errorMsg.includes('unique') || errorMsg.includes('already') || errorMsg.includes('registered'))) {
          throw new ConflictException('Phone number is already registered');
        }

        // Then check for email errors
        if (errorMsg.includes('email') && (errorMsg.includes('unique') || errorMsg.includes('already') || errorMsg.includes('registered'))) {
          throw new ConflictException('Email is already registered');
        }

        // Fallback for general "already registered" without field specification
        if (errorMsg.includes('already registered') || createUserError?.status === 422) {
          throw new ConflictException('Email or phone number is already registered');
        }

        throw new InternalServerErrorException('Failed to create auth user');
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      // Create application record using Supabase user id as primary key
      // Route to Dealer table if isDealer flag true or role explicitly set to SELLER
      let account: Dealer | User | Broker | null = null;
      try {
        const normalizedRole = role ? String(role).toUpperCase() : undefined;
        const shouldCreateDealer = isDealer === true || normalizedRole === 'SELLER';
        const shouldCreateBroker = isBroker === true || normalizedRole === 'BROKER';

        if (shouldCreateDealer) {
          account = await this.dealerService.createDealer({
            id: createdUser.id,
            name,
            email,
            phone: phone?.trim() || null,
            zipCode: zipCode?.trim() || null,
            password: hashedPassword,
            role: role || 'BUYER',
            leadEmail: leadEmail?.trim() || null,
          });
        } else if (shouldCreateBroker) {
          account = await this.brokerService.createBroker({
            id: createdUser.id,
            name,
            email,
            phone: phone?.trim() || null,
            zipCode: zipCode?.trim() || null,
            password: hashedPassword,
            role: role || 'BUYER',
            leadEmail: leadEmail?.trim() || null,
          });
        } else {
          account = await this.usersService.createUser({
            id: createdUser.id,
            name,
            email,
            phone: phone?.trim() || null,
            zipCode: zipCode?.trim() || null,
            password: hashedPassword,
            role: role || 'BUYER',
          });
        }
      } catch (dbError) {
        // If DB create failed, clean up the Supabase user we just created to avoid orphaned auth users
        try {
          await supabaseAdmin.auth.admin.deleteUser(createdUser.id);
        } catch (cleanupErr) {
          console.error('Failed to cleanup Supabase user after DB error:', cleanupErr);
        }
        throw dbError;
      }

      return this.generateAndSetCookie(account, res);
    } catch (error) {
      console.error('❌ Registration failed:', {
        message: error.message,
        status: error.status,
        response: error.response,
        stack: error.stack?.split('\n').slice(0, 5).join('\n'),
      });

      if (error instanceof ConflictException) {
        throw error;
      }

      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const target = error.meta?.target;
        const fields = Array.isArray(target)
          ? target.map(String).map((f) => f.toLowerCase())
          : typeof target === 'string'
            ? [target.toLowerCase()]
            : [];

        if (fields.includes('email') || /email/i.test(error.message)) {
          throw new ConflictException('Email is already registered');
        }
        if (fields.includes('phone') || /phone/i.test(error.message)) {
          throw new ConflictException('Phone number is already registered');
        }
        if (fields.includes('name') || /name|username/i.test(error.message)) {
          throw new ConflictException('Dealer name is already taken');
        }

        throw new ConflictException('Email, phone, or dealer name is already taken');
      }

      console.error('🚨 Unexpected server error during registration:', error);
      throw new InternalServerErrorException('Failed to register dealer');
    }
  }

  // --- Email/Password Login ---
  async login(email: string, password: string, res: Response) {
    // Try dealer table first
    let account: Dealer | User | Broker | null = await this.dealerService.findByEmail(email);

    // If not found in dealers, try users table
    if (!account) {
      account = await this.usersService.findByEmail(email);
    }

    // If still not found, try brokers
    if (!account) {
      account = await this.brokerService.findByEmail(email);
    }

    if (!account) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(password, account.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateAndSetCookie(account, res);
  }

  // --- Google Auth: Login or Register (idempotent) ---
  async loginOrRegisterWithGoogle(
    data: {
      email: string;
      name?: string;
      phone?: string;
    },
    res: Response,
  ) {
    // 1. Check if account exists by email (dealer first, then users)
    let account: Dealer | User | Broker | null = await this.dealerService.findByEmail(data.email);
    let createdAccount: Dealer | User | Broker | null = null;

    if (!account) {
      account = await this.usersService.findByEmail(data.email);
    }

    if (!account) {
      const baseName = (data.name || 'User').trim();

      try {
        // If no account exists, create a regular user (non-dealer) by default
        // If you want Google logins to create dealers, adjust this condition accordingly.
        createdAccount = await this.usersService.createUser({
          name: baseName,
          email: data.email,
          password: '',
          phone: data.phone || null,
        } as any);
        account = createdAccount;
      } catch (error: any) {
        // Only handle name conflict
        if (
          error instanceof ConflictException &&
          error.message.includes('Dealer name is already taken')
        ) {
          // Retry with auto-generated name
          let attempt = 0;
          const maxAttempts = 10;

          while (attempt < maxAttempts) {
            attempt++;
            // Generate 4-digit random suffix
            const suffix = Math.floor(Math.random() * 10000)
              .toString()
              .padStart(4, '0');
            const newName = `${baseName}${suffix}`;

            try {
              // Retry creating as a regular user
              createdAccount = await this.usersService.createUser({
                name: newName,
                email: data.email,
                password: '',
                phone: data.phone || null,
              } as any);
              account = createdAccount;
              break; // Success → exit loop
            } catch (retryError) {
              // Only retry on name conflict
              if (
                !(retryError instanceof ConflictException) ||
                !retryError.message.includes('name')
              ) {
                console.error('Unexpected error during Google name retry:', retryError);
                throw new InternalServerErrorException('Failed to register user');
              }
              // Else: continue retrying
            }
          }

          // If all retries failed
          if (!account) {
            throw new InternalServerErrorException(
              'Unable to generate a unique name for user. Please try again.',
            );
          }
        } else {
          // Not a name conflict (e.g. email conflict, DB error)
          throw new InternalServerErrorException('Failed to register user');
        }
      }
    } else {
      // 3. Update missing fields if account exists
      const updateData: any = {};
      if (data.phone && !account.phone) {
        updateData.phone = data.phone;
      }
      if (Object.keys(updateData).length > 0) {
        if ((account as any).id && (await this.dealerService.findById(account.id))) {
          account = await this.dealerService.updateDealer(account.id, updateData);
        } else {
          // usersService doesn't yet have a partial update method; use upsertProfile for syncing
          account = await this.usersService.upsertProfile({
            id: account.id,
            email: account.email,
            name: account.name,
            phone: updateData.phone,
            role: account.role,
          });
        }
      }
    }

    return this.generateAndSetCookie(account, res);
  }

  // --- Token Generation + Cookie Setting ---
  private generateAndSetCookie(account: any, res: Response) {
    const payload = {
      sub: account.id,
      id: account.id,
      name: account.name,
      email: account.email,
      phone: account.phone || null,
    };

    const accessTtlRaw = this.config.get<string>('JWT_ACCESS_TTL') ?? '3600'; // seconds
    const ttlSeconds =
      Number(String(accessTtlRaw).replace(/[^\d]/g, '')) || 3600;

    const token = this.jwtService.sign(payload, {
      secret: this.config.get<string>('JWT_SECRET'),
      expiresIn: this.config.get<string>('JWT_ACCESS_TTL') || '3600s',
    });

    const cookieName =
      this.config.get<string>('JWT_COOKIE_NAME') || 'cdm_token';

    const isProd = this.config.get<string>('NODE_ENV') === 'production';

    if (isProd) {
      // Third-party/CHROME safe cookie for deployed API
      res.setHeader(
        'Set-Cookie',
        `${cookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${ttlSeconds}`
      );
    } else {
      // Local API over http
      res.cookie(cookieName, token, {
        httpOnly: true,
        path: '/',
        maxAge: ttlSeconds * 1000000,
        secure: false,
        sameSite: 'lax',
      });
    }


    return { message: 'Login successful', user: payload };
  }
}