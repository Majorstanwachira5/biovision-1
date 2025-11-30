import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: true,
  poweredByHeader: false,
  compress: true,

  typescript: {
    ignoreBuildErrors: true,
  },

  eslint: {
    ignoreDuringBuilds: true,
  },

  images: {
    domains: ['images.unsplash.com', 'api.builder.io', '139.59.165.92', 'localhost'],
    formats: ['image/webp', 'image/avif'],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' }
        ]
      }
    ]
  },

  env: {
    NEXT_PUBLIC_API_URL: 'http://192.168.0.102:5000',
  },

  async rewrites() {
    return [
      {
        source: '/api/proxy/:path*',
        destination: 'http://192.168.0.102:5000/:path*',
      },
    ]
  }
};

export default nextConfig;
