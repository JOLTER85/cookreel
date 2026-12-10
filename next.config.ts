import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function createNextConfig(phase: string): NextConfig {
  const nextConfig: NextConfig = {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    reactStrictMode: true,
    eslint: {
      ignoreDuringBuilds: true,
    },
    typescript: {
      ignoreBuildErrors: false,
    },
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      // 1. Historical subdomain http(s)://tv.cookreel.com/ and http(s)://tv.cookreel.com/today -> Homepage https://cookreel.com/
      {
        source: '/',
        has: [
          {
            type: 'host',
            value: 'tv.cookreel.com',
          },
        ],
        destination: 'https://cookreel.com/',
        permanent: true,
      },
      {
        source: '/today',
        has: [
          {
            type: 'host',
            value: 'tv.cookreel.com',
          },
        ],
        destination: 'https://cookreel.com/',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'tv.cookreel.com',
          },
        ],
        destination: 'https://cookreel.com/',
        permanent: true,
      },
      // 2. Direct path redirects for /today, /tv, and /tv/today on main domain -> Homepage /
      {
        source: '/today',
        destination: '/',
        permanent: true,
      },
      {
        source: '/today/:path*',
        destination: '/',
        permanent: true,
      },
      {
        source: '/tv',
        destination: '/',
        permanent: true,
      },
      {
        source: '/tv/today',
        destination: '/',
        permanent: true,
      },
      {
        source: '/tv/:path*',
        destination: '/',
        permanent: true,
      },
      // 3. Legacy underscore category paths -> hyphenated category paths
      {
        source: '/category/quick_easy',
        destination: '/category/quick-easy',
        permanent: true,
      },
      {
        source: '/category/healthy_diet',
        destination: '/category/healthy-diet',
        permanent: true,
      },
      {
        source: '/category/desserts_baking',
        destination: '/category/desserts-baking',
        permanent: true,
      },
      {
        source: '/category/kitchen_hacks',
        destination: '/category/kitchen-hacks',
        permanent: true,
      },
      // 4. Legacy recipe slug aliases -> canonical recipe slugs
      {
        source: '/recipes/keto-garlic-herb-butter-ribeye-steak-cast-iron',
        destination: '/recipes/keto-garlic-herb-butter-ribeye-steak-high-protein',
        permanent: true,
      },
      {
        source: '/recipes/air-fryer-crispy-lemon-herb-chicken-thighs',
        destination: '/recipes/air-fryer-or-skillet-golden-lemon-herb-chicken-thighs',
        permanent: true,
      },
      {
        source: '/recipes/complete-baking-cooking-ingredient-substitutions-guide',
        destination:
          '/recipes/ultimate-kitchen-ingredient-substitutes-and-cast-iron-meal-prep-guide',
        permanent: true,
      },
      {
        source: '/recipes/sunday-high-protein-meal-prep-blueprint',
        destination: '/recipes/60-minute-sunday-meal-prep-guide-5-high-protein-lunches',
        permanent: true,
      },
      {
        source: '/substitutions-guide',
        destination: '/substitutions',
        permanent: true,
      },
      {
        source: '/ingredient-substitutions',
        destination: '/substitutions',
        permanent: true,
      },
      {
        source: '/video',
        destination: '/videos',
        permanent: true,
      },
      {
        source: '/videos-hub',
        destination: '/videos',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.cookreel.com',
          },
        ],
        destination: 'https://cookreel.com/:path*',
        permanent: true,
      },
      {
        source: '/recipes/november-maple-mustard-glazed-salmon-roasted-brussels-sprouts',
        destination: '/recipes/maple-dijon-glazed-salmon-and-crispy-brussels-sprouts-skillet',
        permanent: true,
      },
      {
        source: '/recipes/november-herb-butter-turkey-or-chicken-cutlets-cranberry-pan-sauce',
        destination: '/recipes/pan-seared-herb-butter-turkey-cutlets-with-cranberry-shallot-jus',
        permanent: true,
      },
      {
        source: '/recipes/november-creamy-roasted-butternut-squash-sage-parmesan-pasta',
        destination: '/recipes/creamy-roasted-butternut-squash-crispy-sage-parmesan-pasta',
        permanent: true,
      },
      {
        source: '/recipes/november-keto-rosemary-garlic-butter-steak-bites-mushrooms',
        destination: '/recipes/rosemary-garlic-butter-steak-bites-and-caramelized-mushrooms',
        permanent: true,
      },
      {
        source: '/recipes/november-thanksgiving-leftover-turkey-cranberry-brie-skillet-melt',
        destination: '/recipes/crispy-roasted-turkey-melted-brie-and-cranberry-sourdough-panini',
        permanent: true,
      },
      {
        source: '/recipes/november-high-protein-white-bean-kale-roasted-garlic-soup',
        destination: '/recipes/tuscan-white-bean-lacinato-kale-and-parmesan-broth-soup',
        permanent: true,
      },
      {
        source: '/recipes/november-spiced-cinnamon-apple-pecan-skillet-crisp-no-mixer',
        destination: '/recipes/warm-cinnamon-honeycrisp-apple-and-toasted-pecan-skillet-crisp',
        permanent: true,
      },
      {
        source: '/recipes/november-sheet-pan-honey-thyme-chicken-thighs-sweet-potatoes',
        destination: '/recipes/sheet-pan-honey-thyme-chicken-thighs-and-roasted-sweet-potatoes',
        permanent: true,
      },
      {
        source: '/recipes/essential-cooking-temperatures-pan-deglazing-and-herb-storage-guide',
        destination: '/recipes/essential-cooking-tips-internal-meat-temperatures-pan-deglazing-herb-storage',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/',
        has: [
          {
            type: 'host',
            value: 'blog.cookreel.com',
          },
        ],
        destination: '/blog',
      },
      {
        source: '/:slug((?!api|_next|images|media-clips|assets|blog|recipes|category|videos|world-cuisines|substitutions|qa|about|contact|privacy|terms|favicon\\.ico|sitemap\\.xml|video-sitemap\\.xml|robots\\.txt)[^/]+)',
        has: [
          {
            type: 'host',
            value: 'blog.cookreel.com',
          },
        ],
        destination: '/blog/:slug',
      },
    ];
  },
  output: 'standalone',
  transpilePackages: ['motion'],
  webpack: (config, { dev }) => {
      if (dev && process.env.DISABLE_HMR === 'true') {
        config.watchOptions = {
          ignored: /.*/,
        };
      }
      return config;
    },
  };

  return nextConfig;
}
