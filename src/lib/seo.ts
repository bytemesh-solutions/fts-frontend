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

export const BRAND_NAME = "FROM THE STRESS";
export const BRAND_LOGO_URL = `${SITE_URL}/logo/from_the_stress_big_logo_black.webp`;

/** Profiles linked from the site footer; used as Organization.sameAs. */
const SOCIAL_PROFILES = [
  "https://facebook.com/fromthestress",
  "https://www.instagram.com/fromthestress.official/",
  "https://tiktok.com/@fromthestress",
];

/** Organization node for the homepage (brand knowledge panel, logo). */
export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    alternateName: ["F.T.S", "FTS"],
    url: SITE_URL,
    logo: BRAND_LOGO_URL,
    sameAs: SOCIAL_PROFILES,
  };
}

/** BreadcrumbList from site-relative paths (Vietnamese URLs). */
export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: viUrl(item.path),
    })),
  };
}

/**
 * CollectionPage + ItemList for a product listing. Lists only the products
 * shown on the page (summary-page pattern: each entry is a URL).
 */
export function collectionLd(
  path: string,
  name: string,
  description: string,
  products: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    url: viUrl(path),
    name,
    description,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: viUrl(p.path),
        name: p.name,
      })),
    },
  };
}

/**
 * Page number from a `?page=` search param; 1 when absent or invalid.
 * Page 2+ of a listing is its own page for Google (different products/posts),
 * so it gets a self-referencing canonical and a distinct title instead of
 * pointing at page 1, which would hide everything past the first page.
 */
export function pageNumber(raw: string | string[] | undefined): number {
  const n = parseInt(Array.isArray(raw) ? raw[0] : (raw ?? ""), 10);
  return Number.isFinite(n) && n > 1 ? n : 1;
}

/** Adds `?page=N` to an absolute URL for page 2 and later. */
export function withPage(url: string, page: number): string {
  if (page <= 1) return url;
  const u = new URL(url);
  u.searchParams.set("page", String(page));
  return u.toString();
}

/** Title suffix for page 2 and later, so paginated titles are not duplicates. */
export function pageTitleSuffix(page: number): string {
  return page > 1 ? ` – Trang ${page}` : "";
}
