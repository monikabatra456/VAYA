/** @type {import('next').NextConfig} */

const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  {
    key: 'Content-Security-Policy-Report-Only',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://apis.google.com https://*.firebaseapp.com https://www.google.com https://www.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https: *.googleusercontent.com",
      "connect-src 'self' https://*.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://*.firebaseio.com https://*.cloudfunctions.net https://firestore.googleapis.com",
      "frame-src 'self' https://accounts.google.com https://*.firebaseapp.com https://www.google.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
];

const adminNoStoreHeaders = [
  {
    key: 'Cache-Control',
    value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
  },
  {
    key: 'Pragma',
    value: 'no-cache',
  },
  {
    key: 'Expires',
    value: '0',
  },
  {
    key: 'X-Robots-Tag',
    value: 'noindex, nofollow',
  },
];

const staticCacheHeaders = [
  {
    key: 'Cache-Control',
    value: 'public, max-age=31536000, immutable',
  },
];

const nextConfig = {
  poweredByHeader: false,
  productionBrowserSourceMaps: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        source: '/_next/static/:path*',
        headers: staticCacheHeaders,
      },
      {
        source: '/assets/:path*',
        headers: staticCacheHeaders,
      },
      {
        source: '/hero/:path*',
        headers: staticCacheHeaders,
      },
      {
        source: '/wonder/:path*',
        headers: staticCacheHeaders,
      },
      {
        source: '/videos/:path*',
        headers: staticCacheHeaders,
      },
      {
        source: '/images/:path*',
        headers: staticCacheHeaders,
      },
      {
        source: '/meet/:path*',
        headers: staticCacheHeaders,
      },
      {
        source: '/fonts/:path*',
        headers: staticCacheHeaders,
      },
      {
        source: '/admin/:path*',
        headers: adminNoStoreHeaders,
      },
      {
        source: '/api/admin/:path*',
        headers: adminNoStoreHeaders,
      },
    ];
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.output.chunkFilename = 'chunks/[name].js';
    }
    return config;
  },
};

export default nextConfig;
