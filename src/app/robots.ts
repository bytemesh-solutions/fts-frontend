import type { MetadataRoute } from 'next';

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fromthestress.vn';

// Checkout, cart, account and affiliate pages are per-user and have nothing to
// rank; crawling them only spends crawl budget (Search Console listed several).
const PRIVATE_PATHS = [
  '/thanh-toan',
  '/don-hang/',
  '/gio-hang',
  '/tai-khoan',
  '/doi-tac',
  '/ma-gioi-thieu',
  '/reset-password',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          ...PRIVATE_PATHS,
          ...PRIVATE_PATHS.map((p) => `/en${p}`),
        ],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}
