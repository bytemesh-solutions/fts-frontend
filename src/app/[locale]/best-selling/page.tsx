import {
  fetchApi,
  fetchBestSellingProducts,
  getProductUrl,
  sortProductsBySoldOut,
  type ProductListResult,
  type Category,
  type Product,
} from "@/lib/api";
import { ProductGrid } from "@/components/ProductGrid";
import type { Metadata } from "next";
import { collectionLd, OG_BASE, pageNumber, pageTitleSuffix, viUrl, withPage } from "@/lib/seo";

/** Normalize searchParams: Next.js may give string | string[]; use single string. */
function normalizeParams(
  raw: Record<string, string | string[] | undefined>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v === undefined || v === null) continue;
    const s = Array.isArray(v) ? v[0] : v;
    if (s !== undefined && s !== "") out[k] = s;
  }
  return out;
}

async function getBestSelling(params: Record<string, string>): Promise<ProductListResult> {
  try {
    let products = await fetchBestSellingProducts(48);
    const sort = params.sap_xep;
    if (sort === "price_asc") products.sort((a, b) => (a.finalPrice ?? a.price) - (b.finalPrice ?? b.price));
    else if (sort === "price_desc") products.sort((a, b) => (b.finalPrice ?? b.price) - (a.finalPrice ?? a.price));
    else if (sort === "newest") products.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
    return { items: sortProductsBySoldOut(products), total: products.length, page: 1, limit: 48, totalPages: 1 };
  } catch {
    return { items: [], total: 0, page: 1, limit: 48, totalPages: 0 };
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    return await fetchApi<Category[]>("/categories");
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale?: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const rawSearchParams = await searchParams;
  // Canonical sạch: bỏ mọi tham số lọc, luôn trỏ về bản tiếng Việt.
  const page = pageNumber(rawSearchParams.page);
  const canonicalUrl = withPage(viUrl("/best-selling"), page);

  return {
    title: `Sản phẩm bán chạy${pageTitleSuffix(page)}`,
    description:
      "Những mẫu áo thun boxy, oversize và quần short streetwear bán chạy nhất của FROM THE STRESS, được cộng đồng Gen Z chọn nhiều nhất.",
    alternates: { canonical: canonicalUrl },
    openGraph: {
      ...OG_BASE,
      url: canonicalUrl,
      title: "Sản phẩm bán chạy | FROM THE STRESS",
      description: "Những mẫu streetwear bán chạy nhất của FROM THE STRESS.",
      images: [
        {
          url: "/images/og_image.jpg",
          width: 1200,
          height: 630,
          alt: "FROM THE STRESS",
        },
      ],
    },
  };
}


export const dynamic = "force-dynamic";

export default async function BestSellingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const params = normalizeParams(raw);
  const categories = await getCategories();
  const result = await getBestSelling(params);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            collectionLd(
              "/best-selling",
              "Sản phẩm bán chạy",
              "Những mẫu streetwear bán chạy nhất của FROM THE STRESS.",
              result.items.map((p) => ({ name: p.name, path: getProductUrl(p) })),
            ),
          ),
        }}
      />
      <h1 className="font-display mb-6 text-2xl tracking-wide sm:text-3xl text-accent">
        BEST SELLING ITEMS
      </h1>
      <p className="text-muted mb-8 max-w-2xl text-sm">
        Khám phá danh sách các thiết kế streetwear được săn đón nhiều nhất từ
        cộng đồng của chúng tôi.
      </p>

      <ProductGrid
        initialData={result}
        categories={categories}
        currentParams={params}
        basePath="/best-selling"
      />
    </div>
  );
}
