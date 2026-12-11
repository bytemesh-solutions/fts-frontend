import { notFound, permanentRedirect, redirect } from "next/navigation";
import { fetchApi, isApiNotFound, type ProductListResult, type Category, type EventItem, type Product, getProductUrl } from "@/lib/api";
import { ProductGrid } from "@/components/ProductGrid";
import { TrackViewItemList } from "@/components/TrackViewItemList";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { breadcrumbLd, collectionLd, OG_BASE, pageNumber, pageTitleSuffix, toMetaDescription, viUrl, withPage } from "@/lib/seo";
import { getListingSeo } from "@/lib/categorySeo";

const NAV_SLUG_TO_CATEGORY_SLUG: Record<string, string> = {
  boxy: "ao-thun", "baby-tee": "ao-thun", oversize: "ao-thun",
  cargo: "quan", shorts: "quan", jeans: "quan",
  "heavy-crown": "ao-hoodie", "gen-stress": "ao-thun",
};
const NAV_GROUPS = ["tops", "bottoms"];

// No fallback: with an empty list every category slug would be mistaken for a
// legacy product URL and end up as a 404.
async function getCategories(): Promise<Category[]> {
  return fetchApi<Category[]>("/categories");
}

async function getEvents(): Promise<EventItem[]> {
  try { return await fetchApi<EventItem[]>("/events"); } catch { return []; }
}

function isCategorySlug(slug: string, categories: Category[]): boolean {
  if (NAV_GROUPS.includes(slug.toLowerCase())) return true;
  if (categories.some((c) => c.slug === slug)) return true;
  if (NAV_SLUG_TO_CATEGORY_SLUG[slug]) return true;
  return false;
}

async function getCategoryProducts(
  categorySlug: string,
  categories: Category[],
  searchParams: Record<string, string>,
): Promise<ProductListResult> {
  const page = searchParams.page ?? "1";
  const q = (searchParams.q ?? "").trim();
  const sort = searchParams.sap_xep ?? "";
  const params = new URLSearchParams({ page, limit: "12" });

  if (NAV_GROUPS.includes(categorySlug.toLowerCase())) {
    params.set("navGroup", categorySlug.toLowerCase() === "tops" ? "Tops" : "Bottoms");
  } else {
    let cat = categories.find((c) => c.slug === categorySlug);
    if (!cat) {
      const mapped = NAV_SLUG_TO_CATEGORY_SLUG[categorySlug];
      if (mapped) cat = categories.find((c) => c.slug === mapped);
    }
    if (cat) params.set("category", cat._id);
  }
  if (q) params.set("q", q);
  if (sort) params.set("sort", sort);
  return fetchApi<ProductListResult>(`/products?${params}`);
}

type Props = {
  params: Promise<{ slug: string; locale?: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = pageNumber((await searchParams)?.page);
  const categories = await getCategories();

  if (!isCategorySlug(slug, categories)) {
    // Legacy product URL (redirects) or unknown slug (404): keep it out of the index.
    return { title: { absolute: "FROM THE STRESS" }, robots: { index: false, follow: true } };
  }

  const isNavGroup = NAV_GROUPS.includes(slug.toLowerCase());
  const cat = isNavGroup ? null : categories.find((c) => c.slug === slug);
  const label = isNavGroup ? slug.charAt(0).toUpperCase() + slug.slice(1) : (cat?.name ?? slug);
  const url = withPage(viUrl(`/san-pham/${slug}`), page);
  const seo = getListingSeo(slug, label, cat?.description);
  const description = toMetaDescription(seo.intro);

  return {
    // The layout title template already appends "| FROM THE STRESS".
    title: `${seo.title}${pageTitleSuffix(page)}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...OG_BASE,
      url,
      title: `${seo.title} | FROM THE STRESS`,
      description,
      images: [{ url: "/images/og_image.jpg", width: 1200, height: 630 }],
    },
  };
}

export default async function CategoryOrRedirectPage({ params, searchParams }: Props) {
  const { slug, locale } = await params;
  const categories = await getCategories();

  // The homepage "Sắp ra mắt" CTA used to link /san-pham/{category ObjectId}.
  // Google indexed those URLs: send them to the category slug, keeping filters.
  const catById = categories.find((c) => c._id === slug);
  if (catById) {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries((await searchParams) ?? {})) {
      if (typeof v === "string") query.set(k, v);
    }
    const qs = query.toString();
    const localePrefix = locale && locale !== "vi" ? `/${locale}` : "";
    permanentRedirect(`${localePrefix}/san-pham/${catById.slug}${qs ? `?${qs}` : ""}`);
  }

  if (!isCategorySlug(slug, categories)) {
    // Old product URL - fetch product and redirect to correct URL.
    // permanentRedirect() works by throwing, so it must stay outside the
    // try/catch or the catch turns every redirect into a (soft) 404.
    let product: Product | null = null;
    try {
      product = await fetchApi<Product>(`/products/${encodeURIComponent(slug)}`);
    } catch (error) {
      if (!isApiNotFound(error)) throw error;
    }
    if (!product) notFound();
    const localePrefix = locale && locale !== "vi" ? `/${locale}` : "";
    permanentRedirect(`${localePrefix}${getProductUrl(product)}`);
  }

  const rawSearch = (await searchParams) ?? {};
  const normalizedSearch: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawSearch)) {
    if (!v) continue;
    normalizedSearch[k] = Array.isArray(v) ? v[0] : v;
  }

  const events = await getEvents();
  const result = await getCategoryProducts(slug, categories, normalizedSearch);
  const t = await getTranslations("products");
  const isNavGroup = NAV_GROUPS.includes(slug.toLowerCase());
  const cat = isNavGroup ? null : categories.find((c) => c.slug === slug);
  const label = isNavGroup ? slug.charAt(0).toUpperCase() + slug.slice(1) : (cat?.name ?? slug);
  const seo = getListingSeo(slug, label, cat?.description);
  const path = `/san-pham/${slug}`;

  // Sản phẩm > [Tops/Bottoms] > category. A nav group is its own second level.
  const groupLabel = cat?.navGroup;
  const crumbs = [
    { name: t("productsTitle"), path: "/san-pham" },
    ...(groupLabel && !isNavGroup
      ? [{ name: groupLabel, path: `/san-pham/${groupLabel.toLowerCase()}` }]
      : []),
    { name: label, path },
  ];
  const listLd = collectionLd(
    path,
    seo.title,
    toMetaDescription(seo.intro),
    result.items.map((p) => ({ name: p.name, path: getProductUrl(p) })),
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(crumbs)) }}
      />
      <TrackViewItemList products={result.items} listName={label} />
      <h1 className="font-display mb-3 text-2xl tracking-wide sm:text-3xl">
        {seo.title.toUpperCase()}
      </h1>
      <p className="text-muted mb-8 max-w-2xl text-sm">{seo.intro}</p>
      <ProductGrid
        initialData={result}
        categories={categories}
        events={events}
        currentParams={normalizedSearch}
        categorySlug={slug}
        basePath="/san-pham"
      />
    </div>
  );
}
