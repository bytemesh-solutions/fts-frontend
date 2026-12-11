export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fromthestress.vn";

/**
 * Absolute URL of the Vietnamese version of a path.
 *
 * Blog posts, products and product/category listings only have Vietnamese
 * content: the /en routes render the same text inside an English UI. So every
 * locale declares the Vietnamese URL as canonical and no hreflang alternates,
 * otherwise Google sees each /en page as an unindexable duplicate.
 * When these entities get English fields, switch them to `bilingualAlternates`.
 */
export function viUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

/** `alternates` for a page whose content exists only in Vietnamese. */
export function viOnlyAlternates(path: string) {
  return { canonical: viUrl(path) };
}

/** `alternates` for a page that is genuinely translated into English. */
export function bilingualAlternates(path: string, locale?: string) {
  const prefix = locale && locale !== "vi" ? `/${locale}` : "";
  return {
    canonical: `${SITE_URL}${prefix}${path}`,
    languages: {
      vi: `${SITE_URL}${path}`,
      en: `${SITE_URL}/en${path}`,
      "x-default": `${SITE_URL}${path}`,
    },
  };
}
