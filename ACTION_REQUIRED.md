# ⚡ Immediate Action Required

## Before You Can Run the Application

### 1. Get Supabase Credentials (5 minutes)

1. **Login to Supabase Dashboard**
   - Go to: https://app.supabase.com
   - Select project: `fsmskuvqtyocgmgzptvl`

2. **Copy Your API Keys**
   - Navigate to: **Settings → API**
   - Copy these values:
     ```
     Project URL: https://fsmskuvqtyocgmgzptvl.supabase.co
     anon/public key: eyJhbGc...
     service_role key: eyJhbGc...
     ```

### 2. Update Environment Files

#### Frontend: `Car-Deal-Marketplace/.env.local`
Replace the placeholder keys with your actual keys:

```env
NEXT_PUBLIC_SUPABASE_URL=https://fsmskuvqtyocgmgzptvl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<paste your anon key here>
NEXT_PUBLIC_API_URL=http://localhost:4000
```

#### Backend: `cdm-backend/.env`
Replace the placeholder keys with your actual keys:

```env
NODE_ENV=production
DATABASE_URL="postgresql://postgres.fsmskuvqtyocgmgzptvl:CDMDB-development-stage@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres"

SUPABASE_URL=https://fsmskuvqtyocgmgzptvl.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<paste your service_role key here>
```

### 3. Enable Auth Providers in Supabase (5 minutes)

1. **Enable Email Authentication**
   - Go to: **Authentication → Providers → Email**
   - Toggle on "Enable Email provider"
   - Click "Save"

2. **Configure Google OAuth** (if using)
   - Go to: **Authentication → Providers → Google**
   - Toggle on "Enable Google provider"
   - You'll need Google OAuth credentials from: https://console.cloud.google.com/apis/credentials
   - Add these in Supabase:
     - Client ID: `<your-google-client-id>`
     - Client Secret: `<your-google-client-secret>`
   - Add authorized redirect URI in Google Console:
     ```
     https://fsmskuvqtyocgmgzptvl.supabase.co/auth/v1/callback
     ```
   - Click "Save"

3. **Add Redirect URLs**
   - Go to: **Authentication → URL Configuration**
   - Site URL: `http://localhost:3000`
   - Add Redirect URLs:
     ```
     http://localhost:3000/auth/callback
     ```
   - Click "Save"

### 4. Install Dependencies & Run

```bash
# Frontend
cd Car-Deal-Marketplace
npm install
npm run dev

# Backend (in another terminal)
cd cdm-backend
npm install
npx prisma generate
npm run start:dev
```

### 5. Test It Works

1. Open: http://localhost:3000/Auth/Register
2. Create an account with email/password
3. Check Supabase Dashboard → Authentication → Users
4. You should see your new user!

---

## ✅ Quick Verification

Run these checks:

```bash
# Frontend - Check env file exists
cat Car-Deal-Marketplace/.env.local | grep SUPABASE

# Backend - Check env file exists
cat cdm-backend/.env | grep SUPABASE

# Backend - Test database connection
cd cdm-backend && npx prisma studio
```

---

## 🚨 Troubleshooting

### "Missing environment variables"
- Ensure `.env.local` and `.env` files exist
- Check that keys are copied correctly (no extra spaces)
- Restart dev servers after changing env files

### "Email provider not enabled"
- Go to Supabase Dashboard → Authentication → Providers
- Make sure Email provider is toggled ON

### "Redirect URL not allowed"
- Go to Supabase Dashboard → Authentication → URL Configuration
- Add `http://localhost:3000/auth/callback` to Redirect URLs

### "Can't reach database"
- Check your `DATABASE_URL` is correct
- Verify network connection to Supabase

---

## 📋 Next Steps After Setup

1. ✅ Test email/password signup
2. ✅ Test email/password login
3. ✅ Test Google OAuth (if configured)
4. ✅ Create a test listing
5. ✅ Access dealer profile
6. ✅ Test logout

Once everything works:
- Read `SUPABASE_AUTH_MIGRATION.md` for detailed docs
- Review `MIGRATION_SUMMARY.md` for what changed
- Consider removing old auth code (see migration docs)

---

## 🎯 Critical Files to Check

Before running:
- [ ] `Car-Deal-Marketplace/.env.local` - Has valid Supabase keys
- [ ] `cdm-backend/.env` - Has valid service role key
- [ ] Supabase Dashboard - Email provider enabled
- [ ] Supabase Dashboard - Redirect URLs configured

---

Need help? Check the full docs:
- `SETUP_INSTRUCTIONS.md` - Detailed setup guide
- `SUPABASE_AUTH_MIGRATION.md` - Complete migration reference
- `MIGRATION_SUMMARY.md` - What changed
