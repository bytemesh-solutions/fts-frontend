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

/**
 * Plain-text meta description from free-form copy: no emoji, no line breaks,
 * cut on a word boundary so it does not end mid-word in the snippet.
 */
export function toMetaDescription(text: string | undefined, max = 155): string {
  if (!text) return "";
  const clean = text
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:–-]+$/, "")}…`;
}
