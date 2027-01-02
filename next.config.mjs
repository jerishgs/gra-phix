const supabase = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null;

const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

// A changed file gets a new name (README), because browsers do not ask for these again for a week.
const files = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    // Nothing wider than the site's own pictures: they would only be stored twice, and browsers would
    // take them for enlarged ones.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2400],
    // 31 days, as uploads have unique names. Each size of a picture is then made once a month, not every four hours.
    minimumCacheTTL: 2678400,
    // Only files from our own media library go through the image optimiser.
    remotePatterns: supabase ? [new URL('/storage/v1/object/public/media/**', supabase)] : [],
    // For a local test database only; a hosted Supabase project never has such an address.
    dangerouslyAllowLocalIP: ['127.0.0.1', 'localhost'].includes(supabase?.hostname),
  },
  headers: async () => [
    { source: '/:path*', headers: security },
    { source: '/:folder(art|logo)/:file', headers: files },
    { source: '/favicon.svg', headers: files },
    { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    // The page editor shows this in a frame. Only our own site may do so.
    { source: '/admin/preview/:path*', headers: [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }] },
  ],
};
export default nextConfig;
