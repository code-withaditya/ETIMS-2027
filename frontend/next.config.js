/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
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
            value: 'camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://www.google.com https://www.gstatic.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "frame-src 'self' blob: https://maps.google.com https://www.google.com",
              "object-src 'self' blob:",
              "img-src 'self' data: https: blob:",
              "font-src 'self' https://fonts.gstatic.com",
              "connect-src 'self' http://localhost:5000 http://127.0.0.1:5000 https://etims-backend.vercel.app https://*.vercel.app https://vercel.com https://*.blob.vercel-storage.com https://generativelanguage.googleapis.com https://maps.googleapis.com https://maps.gstatic.com https://www.google.com https://www.gstatic.com wss:",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/announcements',
        destination: '/notices',
        permanent: true,
      },
      {
        source: '/announcements/',
        destination: '/notices',
        permanent: true,
      },
      {
        source: '/topics',
        destination: '/tracks',
        permanent: true,
      },
      {
        source: '/topics/',
        destination: '/tracks',
        permanent: true,
      },
      {
        source: '/tracks/:slug',
        destination: '/topics/:slug',
        permanent: true,
      },
      {
        source: '/tracks/:slug/',
        destination: '/topics/:slug/',
        permanent: true,
      },
    ];
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

module.exports = nextConfig;