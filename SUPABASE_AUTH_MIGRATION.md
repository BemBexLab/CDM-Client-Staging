# Supabase Auth Migration Guide

This document outlines the migration from NextAuth.js + manual NestJS authentication to **Supabase Auth** for both email/password and Google OAuth authentication.

## Overview

### What Changed

**Frontend (Next.js):**
- ❌ Removed NextAuth.js and all related code
- ✅ Implemented Supabase Auth with `@supabase/supabase-js`
- ✅ Created new auth utilities (`src/lib/auth.ts`)
- ✅ Added AuthProvider context for managing user sessions
- ✅ Implemented OAuth callback handler (`/auth/callback`)

**Backend (NestJS):**
- ❌ Removed manual auth routes (`/auth/login`, `/auth/register`, `/auth/google-login`)
- ❌ Removed JWT generation and bcrypt password hashing
- ✅ Created `SupabaseAuthGuard` for token verification
- ✅ Added `/users/profile` endpoint for profile syncing
- ✅ Updated all protected routes to use `SupabaseAuthGuard`

**Database:**
- 📝 `password` field in `users` table is now empty for Supabase Auth users
- 📝 `id` in `users` table matches Supabase Auth `user.id` (UUID)

---

## Setup Instructions

### 1. Frontend Configuration

Update `/Car-Deal-Marketplace/.env.local`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_next_public_supabase_anon_key

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:4000
```

**Get your Supabase keys:**
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to Settings → API
4. Copy the `Project URL` and `anon public` key

### 2. Backend Configuration

Update `/cdm-backend/.env`:

```env
NODE_ENV=production
DATABASE_URL=your_postgres_connection_string

# Supabase Auth Configuration
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**Get your service role key:**
1. Go to Supabase Dashboard → Settings → API
2. Copy the `service_role` key (keep this secret!)

### 3. Supabase Dashboard Configuration

**Enable Auth Providers:**

1. **Email Provider:**
   - Go to Authentication → Providers → Email
   - Enable "Email provider"
   - Configure email templates (optional)

2. **Google OAuth:**
   - Go to Authentication → Providers → Google
   - Enable Google provider
   - Add your Google OAuth credentials:
     - Client ID
     - Client Secret
   - Add redirect URL: `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

3. **Redirect URLs:**
   - Go to Authentication → URL Configuration
   - Add Site URL: `http://localhost:3000` (development)
   - Add Redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `https://your-production-domain.com/auth/callback` (production)

### 4. Database Migration

The migration updates the `users` table schema:

```bash
cd cdm-backend
npx prisma migrate dev --name make_password_optional_for_supabase_auth
npx prisma generate
```

**Note:** Existing users with passwords will need to reset their password through Supabase Auth or sign in with Google OAuth.

---

## How It Works

### Frontend Authentication Flow

#### 1. Email/Password Sign Up
```typescript
import { signUpWithEmail } from '@/lib/auth';

await signUpWithEmail(email, password, name);
// User is created in Supabase Auth
// Profile is automatically synced to users table
```

#### 2. Email/Password Login
```typescript
import { signInWithEmail } from '@/lib/auth';

await signInWithEmail(email, password);
// Returns session with JWT token
```

#### 3. Google OAuth
```typescript
import { signInWithGoogle } from '@/lib/auth';

await signInWithGoogle();
// Redirects to Google
// Returns to /auth/callback
// Profile is synced to users table
```

#### 4. Session Management
```typescript
import { useAuth } from '@/components/AuthProvider';

const { user, loading } = useAuth();
// user: Supabase User object or null
// loading: boolean indicating auth state
```

### Backend Token Verification

All protected routes use `SupabaseAuthGuard`:

```typescript
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';

@Controller('listing')
export class ListingController {
  @UseGuards(SupabaseAuthGuard)
  @Post()
  create(@Body() dto: CreateListingDto, @Req() req: any) {
    const userId = req.user.id; // From Supabase token
    // ...
  }
}
```

**Guard Behavior:**
1. Extracts `Bearer` token from `Authorization` header
2. Verifies token with Supabase Auth API
3. Attaches user info to `req.user`:
   ```typescript
   {
     id: string,      // Supabase user ID
     email: string,
     role: string     // From user_metadata
   }
   ```

### Profile Syncing

After successful authentication, the frontend calls `/users/profile` to sync the user profile:

```typescript
// POST /users/profile
{
  id: "supabase-user-id",
  email: "user@example.com",
  name: "John Doe",
  phone: "+1234567890",
  role: "SELLER",
  is_dealer: true
}
```

The backend upserts this data into the `users` (Dealer) table:
- If user exists: updates email, name, phone, lastLogin
- If new user: creates record with empty password field

---

## Migration Checklist

### Cleanup Old Code

The following can be safely removed:

**Frontend:**
- ✅ `src/pages/api/auth/[...nextauth].ts` - Deleted
- ✅ `src/components/SessionProviderWrapper.tsx` - Deleted
- ✅ `next-auth` package - Uninstalled

**Backend:**
- ⚠️ `src/auth/auth.controller.ts` - Can be removed after migration
- ⚠️ `src/auth/auth.service.ts` - Can be removed after migration
- ⚠️ `src/auth/jwt.strategy.ts` - Can be removed after migration
- ⚠️ `src/auth/guards/jwt-auth.guard.ts` - Can be removed after migration
- ⚠️ `bcrypt`, `@nestjs/jwt`, `passport-jwt` packages - Can be removed

### Testing Checklist

- [ ] Email/password signup creates user in Supabase Auth
- [ ] Email/password login works and returns session
- [ ] Google OAuth redirects and authenticates correctly
- [ ] User profile is synced to `users` table after auth
- [ ] Protected routes require valid Bearer token
- [ ] Invalid tokens return 401 Unauthorized
- [ ] Logout clears session and redirects to login

---

## API Changes

### Removed Endpoints

- ❌ `POST /auth/register` - Use Supabase Auth signup
- ❌ `POST /auth/login` - Use Supabase Auth login
- ❌ `POST /auth/google-login` - Use Supabase OAuth
- ❌ `POST /auth/logout` - Use Supabase Auth signout

### New Endpoints

- ✅ `POST /users/profile` - Upsert user profile after Supabase auth

### Updated Endpoints (Auth Required)

All endpoints using `@UseGuards(SupabaseAuthGuard)` now require:

**Header:**
```
Authorization: Bearer <supabase-access-token>
```

**Examples:**
- `POST /listing` - Create listing
- `GET /listing/my-listings` - Get user's listings
- `GET /dealer/profile` - Get user profile
- `PATCH /dealer/profile` - Update profile
- `GET /leads/my-leads` - Get user's leads

---

## Troubleshooting

### "Invalid or expired token"
- Ensure Supabase session is active
- Check that `Authorization` header is set correctly
- Verify `SUPABASE_SERVICE_ROLE_KEY` is correct in backend

### "User not found" after login
- Check that `/users/profile` endpoint was called after auth
- Verify database connection and Prisma schema is up to date
- Run `npx prisma generate` if needed

### Google OAuth not working
- Verify redirect URLs in Supabase dashboard match your frontend URL
- Check that Google OAuth credentials are valid
- Ensure callback route `/auth/callback` exists

### CORS errors
- Add frontend URL to Supabase allowed origins
- Check NestJS CORS configuration in `main.ts`

---

## Security Best Practices

1. **Never expose service role key** - Only use in backend
2. **Use HTTPS in production** - Supabase requires secure connections
3. **Validate tokens on every request** - SupabaseAuthGuard handles this
4. **Store tokens securely** - Supabase client handles storage
5. **Implement rate limiting** - Protect auth endpoints from abuse
6. **Enable RLS policies** - Use Supabase Row Level Security

---

## Additional Resources

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/auth-api)
- [NestJS Guards](https://docs.nestjs.com/guards)
- [Next.js Authentication Patterns](https://nextjs.org/docs/authentication)

---

## Support

For issues or questions:
1. Check Supabase logs: Dashboard → Logs → Auth Logs
2. Check backend logs for token verification errors
3. Verify all environment variables are set correctly
4. Ensure database migrations are applied
