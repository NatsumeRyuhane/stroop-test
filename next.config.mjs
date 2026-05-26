/**
 * GitHub Pages serves this site under /<repo>/. We hardcode the basePath
 * for production builds but leave it empty in dev so `npm run dev` works
 * at http://localhost:3000/ without a prefix.
 */
const isProd = process.env.NODE_ENV === 'production';
const basePath = isProd ? '/stroop-test' : '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
