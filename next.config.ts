import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from 'next';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

/**
 * Crawlers that get title/canonical/robots inside <head> instead of streamed
 * into <body>. This is Next.js's default list plus Googlebot itself: Next
 * leaves it out because it runs JavaScript, but Google ignores a canonical
 * found in <body>, and Search Console reported "User-declared canonical:
 * None" on our pages. Setting this option replaces the default list, hence
 * the copy (next/dist/shared/lib/router/utils/html-bots.js).
 */
const HTML_LIMITED_BOTS =
  /Googlebot|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i;

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: projectRoot,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  htmlLimitedBots: HTML_LIMITED_BOTS,
};

export default withNextIntl(nextConfig);
