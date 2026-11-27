import type { NextConfig } from 'next';

if (!process.env.BACKEND_URL) {
  throw new Error('BACKEND_URL is not set. Copy .env.example to .env.local and adjust it.');
}
// Parsing validates the value and drops any trailing slash or path.
const backendUrl = new URL(process.env.BACKEND_URL).origin;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // Pin the project root so a lockfile in a parent directory is never mistaken for it.
  turbopack: { root: __dirname },

  /**
   * The browser only ever talks to this origin. Next forwards `/api/*` to the backend, which
   * makes the backend's httpOnly auth cookies first-party (no CORS or third-party-cookie
   * issues) and keeps the backend URL out of client code.
   */
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backendUrl}/api/:path*` }];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
