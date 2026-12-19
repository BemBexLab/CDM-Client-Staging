import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker needs a self-contained server. Vercel creates its own Next.js
  // runtime output, including the image optimizer, so keep standalone output
  // limited to non-Vercel builds.
  ...(process.env.VERCEL === '1' ? {} : { output: 'standalone' as const }),

  images: {
    // The app is routed through Vercel's multi-service config, where the
    // Next image optimizer endpoint returns 404. Serve original assets there.
    unoptimized: process.env.VERCEL === '1',
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'example.com' },
      { protocol: 'https', hostname: 'ui-avatars.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'mquzftdavigqzuphtyiz.supabase.co' },
      { protocol: 'https', hostname: 'mquzftdavigqzuphtyiz.storage.supabase.co' },
      { protocol: 'https', hostname: 'ptudvnhecslvrhfjawrl.supabase.co' },
      { protocol: 'https', hostname: 'ptudvnhecslvrhfjawrl.storage.supabase.co' },
      { protocol: 'https', hostname: 'api.auto.dev' },
    ],
  },
  typescript: {
    ignoreBuildErrors: true,  // ✅ don't fail build on TS type errors
  },
  // Other config options (uncomment if needed)
  // reactStrictMode: true,
};

export default nextConfig;
