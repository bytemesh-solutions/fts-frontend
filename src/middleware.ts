import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import { GONE_BLOG_SLUGS } from './lib/goneBlogSlugs';

const intlMiddleware = createMiddleware({
  ...routing,
  localePrefix: 'as-needed'
});

const GONE_BLOG_PATH = /^(?:\/en)?\/blogs\/([^/]+)\/?$/;

const GONE_HTML = `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bài viết đã được gỡ | FROM THE STRESS</title></head>
<body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 24px;text-align:center">
<h1>Bài viết đã được gỡ</h1>
<p>Bài viết này không còn trên FROM THE STRESS.</p>
<p><a href="/blogs">Xem các bài viết khác</a></p>
</body></html>`;

const LISTING_PATH = /^((?:\/en)?\/(?:san-pham|best-selling))(?:\/([^/]+))?\/?$/;

/**
 * Old category links: /san-pham?danh_muc=tops -> /san-pham/tops. Done here and
 * not in next.config redirects, which copy the query onto the destination and
 * so kept producing /san-pham/tops?danh_muc=tops, a duplicate of the category
 * page. No page reads danh_muc, so it is also dropped from category URLs.
 */
function redirectLegacyCategoryParam(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const match = LISTING_PATH.exec(pathname);
  if (!match || !searchParams.has('danh_muc')) return null;

  const [, base, segment] = match;
  const category = searchParams.get('danh_muc')?.trim();
  const url = request.nextUrl.clone();
  url.searchParams.delete('danh_muc');
  if (!segment) {
    url.pathname = category ? `${base}/${encodeURIComponent(category)}` : base;
  }
  return NextResponse.redirect(url, 308);
}

export default function middleware(request: NextRequest) {
  const legacyCategory = redirectLegacyCategoryParam(request);
  if (legacyCategory) return legacyCategory;

  const match = GONE_BLOG_PATH.exec(request.nextUrl.pathname);
  if (match && GONE_BLOG_SLUGS.has(decodeURIComponent(match[1]))) {
    return new NextResponse(GONE_HTML, {
      status: 410,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-robots-tag': 'noindex',
      },
    });
  }
  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
