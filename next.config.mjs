/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/AAA/api/submission.php',
        destination: '/api/aaa/submission',
      },
      {
        source: '/AAA/api/departments.php',
        destination: '/api/aaa/departments',
      },
      {
        source: '/AAA',
        destination: '/AAA/index.html',
      },
      {
        source: '/AAA/',
        destination: '/AAA/index.html',
      },
      {
        source: '/course-plan',
        destination: '/course-plan/index.html',
      },
      {
        source: '/course-plan/',
        destination: '/course-plan/index.html',
      },
    ];
  },
};

export default nextConfig;
