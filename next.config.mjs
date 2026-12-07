import { withPayload } from '@payloadcms/next/withPayload'

/** Hostnames allowed for next/image. Vercel Blob media is served from *.public.blob.vercel-storage.com. */
const remotePatterns = [
  { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
]

if (process.env.NEXT_PUBLIC_MEDIA_HOSTNAME) {
  remotePatterns.push({ protocol: 'https', hostname: process.env.NEXT_PUBLIC_MEDIA_HOSTNAME })
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
