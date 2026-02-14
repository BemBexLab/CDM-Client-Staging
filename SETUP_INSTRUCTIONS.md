# 🚀 Quick Setup Guide - Supabase Auth Migration

## ⚠️ IMPORTANT: Required Configuration

Before running the application, you **MUST** configure the following:

### 1. Supabase Dashboard Setup

#### Get Your Credentials
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project: `fsmskuvqtyocgmgzptvl`
3. Navigate to **Settings → API**
4. Copy the following:
   - **Project URL**: `https://fsmskuvqtyocgmgzptvl.supabase.co`
   - **anon/public key**: For frontend
   - **service_role key**: For backend (keep secret!)

#### Enable Authentication Providers
1. Go to **Authentication → Providers**
2. **Enable Email Provider:**
   - Toggle on "Enable Email provider"
   - Configure confirmation emails (optional)

3. **Enable Google OAuth:**
   - Toggle on "Enable Google provider"
   - Add your Google OAuth credentials:
     - Get them from [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
     - Create OAuth 2.0 Client ID if needed
   - Add **Authorized redirect URI**: 
     ```
     https://fsmskuvqtyocgmgzptvl.supabase.co/auth/v1/callback
     ```

#### Configure Redirect URLs
1. Go to **Authentication → URL Configuration**
2. Set **Site URL**: `http://localhost:3000`
3. Add **Redirect URLs**:
   ```
   http://localhost:3000/auth/callback
   https://your-production-domain.com/auth/callback
   ```

---

### 2. Environment Variables

#### Frontend: `/Car-Deal-Marketplace/.env.local`

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://fsmskuvqtyocgmgzptvl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhb...YOUR_ANON_KEY_HERE

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:4000
```

#### Backend: `/cdm-backend/.env`

```env
NODE_ENV=production
DATABASE_URL="postgresql://postgres.fsmskuvqtyocgmgzptvl:CDMDB-development-stage@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres"

# Supabase Auth Configuration
SUPABASE_URL=https://fsmskuvqtyocgmgzptvl.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhb...YOUR_SERVICE_ROLE_KEY_HERE
```

⚠️ **NEVER commit `.env` files to git!** They contain sensitive keys.

---

### 3. Database Migration

```bash
cd cdm-backend
npx prisma generate
npx prisma migrate deploy  # Apply migrations to production
```

---

## 🧪 Testing the Setup

### 1. Test Email/Password Signup
```bash
# Frontend should be running on http://localhost:3000
# Navigate to /Auth/Register
# Fill in the form and click "SIGN UP"
# Check Supabase Dashboard → Authentication → Users
```

### 2. Test Google OAuth
```bash
# Navigate to /Auth/Login
# Click "Continue with Google"
# Should redirect to Google login
# After auth, should return to /auth/callback
# Then redirect to /DealerPortal
```

### 3. Test Protected Routes
```bash
# Login first
# Try creating a listing or accessing dealer profile
# Backend should verify Supabase token
```

---

## 📋 Quick Reference

### Frontend Auth Functions
```typescript
import { signUpWithEmail, signInWithEmail, signInWithGoogle, signOut } from '@/lib/auth';

// Sign up
await signUpWithEmail(email, password, name);

// Login
await signInWithEmail(email, password);

// Google OAuth
await signInWithGoogle();

// Logout
await signOut();
```

### Backend Protected Routes
```typescript
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';

@UseGuards(SupabaseAuthGuard)
@Get('protected')
async protectedRoute(@Req() req: any) {
  const userId = req.user.id;  // Supabase user ID
  const email = req.user.email;
  // ...
}
```

### API Request Headers
```typescript
const token = (await supabase.auth.getSession()).data.session?.access_token;

fetch('http://localhost:4000/api/listing', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(data),
});
```

---

## 🔍 Verification Checklist

- [ ] Supabase project exists and is accessible
- [ ] Email provider is enabled in Supabase
- [ ] Google OAuth is configured with valid credentials
- [ ] Redirect URLs are added to Supabase
- [ ] Frontend `.env.local` has valid Supabase keys
- [ ] Backend `.env` has valid service role key
- [ ] Database migrations are applied
- [ ] Frontend runs without errors
- [ ] Backend runs without errors
- [ ] Email signup creates user in Supabase Auth
- [ ] Login returns valid session token
- [ ] Google OAuth redirects correctly
- [ ] Protected routes require authentication

---

## 🆘 Common Issues

### "Invalid API key"
- Double-check your Supabase keys in `.env` files
- Make sure you're using the correct project URL

### "Redirect URL not allowed"
- Add the URL to Supabase Dashboard → Authentication → URL Configuration

### "Can't reach database"
- Check your `DATABASE_URL` is correct
- Verify Supabase project is running

### "Token verification failed"
- Ensure `SUPABASE_SERVICE_ROLE_KEY` is set in backend
- Check that the token is being sent in Authorization header

---

## 📚 Next Steps

1. Read the full migration guide: `SUPABASE_AUTH_MIGRATION.md`
2. Configure your Supabase dashboard settings
3. Update environment variables with your actual keys
4. Test authentication flows
5. Deploy to production with proper environment variables

---

## 🔐 Security Reminders

- ✅ Service role key is **ONLY** for backend
- ✅ Use anon key for frontend
- ✅ Never commit `.env` files
- ✅ Use HTTPS in production
- ✅ Enable Row Level Security (RLS) in Supabase
- ✅ Implement rate limiting on auth endpoints

---

For detailed documentation, see `SUPABASE_AUTH_MIGRATION.md`
