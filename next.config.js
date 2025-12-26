/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // PWA support
    headers: async () => [
        {
            source: '/:path*',
            headers: [
                {
                    key: 'X-DNS-Prefetch-Control',
                    value: 'on'
                },
                {
                    key: 'Strict-Transport-Security',
                    value: 'max-age=63072000; includeSubDomains; preload'
                },
                {
                    key: 'X-Content-Type-Options',
                    value: 'nosniff'
                },
            ],
        },
    ],
};

module.exports = nextConfig;
