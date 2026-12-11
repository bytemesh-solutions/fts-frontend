/**
 * Off-topic posts imported from RSS (a sneaker collab, a perfume book): removed
 * from the site with 410 Gone (middleware) and left out of the sitemap. 410
 * tells Google the removal is deliberate, so they drop out of the index faster
 * than with a 404. Delete them in admin too.
 *
 * Kept in its own module because the middleware imports it.
 */
export const GONE_BLOG_SLUGS: ReadonlySet<string> = new Set([
  "kham-pha-bo-suu-tap-bike-air-doc-dao-cua-jeezy-va-nigel-sylvester-mnhkyjex",
  "kham-pha-cuon-sach-dac-biet-mung-sinh-nhat-20-nam-cua-le-labo-mnhkywhq",
]);
