import { BUSINESS } from "./businessInfo";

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

/**
 * Brand name as Google should show it (site name, Organization, publisher).
 * The logo and page titles keep the all-caps styling; structured data uses
 * the readable form, with the other spellings people use as alternates.
 */
export const BRAND_NAME = "From the Stress";
export const BRAND_ALTERNATE_NAMES = ["FROM THE STRESS", "FTS", "F.T.S", "fromthestress.vn"];
export const BRAND_LOGO_URL = `${SITE_URL}/logo/from_the_stress_big_logo_black.webp`;

/**
 * Official profiles, used as Organization.sameAs. Keep these in step with the
 * real handles: a sameAs that 404s weakens the brand entity instead of
 * confirming it. If the TikTok handle is renamed, update it here.
 */
export const SOCIAL_PROFILES = [
  "https://www.facebook.com/fromthestress",
  "https://www.instagram.com/fromthestress.official/",
  "https://www.tiktok.com/@fromthestress_offcial",
];

/**
 * Open Graph fields shared by every page. Next.js replaces the layout's
 * `openGraph` object when a page sets its own, so each page spreads this in
 * to keep og:site_name (one of the signals for Google's site name).
 */
export const OG_BASE = {
  siteName: BRAND_NAME,
  locale: "vi_VN",
  type: "website",
} as const;

/** E.164 form of the hotline, e.g. "085 378 3578" -> "+84853783578". */
function e164(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `+84${digits.slice(1)}` : `+${digits}`;
}

/** WebSite node for the homepage: the main input for Google's site name. */
export function webSiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: BRAND_NAME,
    alternateName: BRAND_ALTERNATE_NAMES,
    url: `${SITE_URL}/`,
    inLanguage: "vi-VN",
    description:
      "From the Stress – local brand thời trang chữa lành cho Gen Z tại TP.HCM. Biến áp lực thành bản sắc và sức mạnh tinh thần.",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/san-pham?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * Organization node for the homepage (brand entity, logo, contact details).
 * Contact details come from businessInfo so the site, the footer and the
 * structured data always agree.
 */
export function organizationLd() {
  const telephone = e164(BUSINESS.phone);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: BRAND_NAME,
    alternateName: BRAND_ALTERNATE_NAMES,
    legalName: BUSINESS.legalName,
    taxID: BUSINESS.taxCode,
    url: `${SITE_URL}/`,
    logo: BRAND_LOGO_URL,
    slogan: "From the Stress to the Best",
    description:
      "Local brand thời trang chữa lành cho Gen Z tại TP.HCM: áo thun boxy, baby tee, oversize và quần streetwear.",
    email: BUSINESS.email,
    telephone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Tầng trệt, số 55 Hiệp Nhất",
      addressLocality: "Phường Tân Sơn Nhất",
      addressRegion: "Thành phố Hồ Chí Minh",
      addressCountry: "VN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone,
      email: BUSINESS.email,
      areaServed: "VN",
      availableLanguage: ["vi", "en"],
    },
    founder: { "@type": "Person", name: BUSINESS.representative },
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
