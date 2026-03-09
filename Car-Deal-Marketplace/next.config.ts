import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ✅ Required for Docker deployment - builds standalone output
  output: 'standalone',

  images: {
    domains: [
      "res.cloudinary.com", // For Cloudinary images
      "example.com",        // For testing/demo images
      "ui-avatars.com",
      "lh3.googleusercontent.com", // <-- Google profile pics!
      "mquzftdavigqzuphtyiz.supabase.co", // <-- Supabase storage
      "mquzftdavigqzuphtyiz.storage.supabase.co",
      "ptudvnhecslvrhfjawrl.supabase.co",
      "ptudvnhecslvrhfjawrl.storage.supabase.co",
      "api.auto.dev"
      // Add more domains here if you use other CDNs or sources!
    ],
  },
  eslint: {
    ignoreDuringBuilds: true, // ✅ don't fail production build on ESLint errors
  },
  typescript: {
    ignoreBuildErrors: true,  // ✅ don't fail build on TS type errors
  },
  // Other config options (uncomment if needed)
  // reactStrictMode: true,
};

export default nextConfig;