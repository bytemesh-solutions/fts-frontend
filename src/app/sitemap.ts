import type { MetadataRoute } from 'next';
import { fetchApi, getProductUrl, type Product, type ProductListResult } from '@/lib/api';
import { GONE_BLOG_SLUGS, activeMergeTarget } from '@/lib/blogMerges';

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fromthestress.vn';

// Built per request (not prerendered at build time, when the API may be
// unreachable). If the API fails, the sitemap request fails with a 5xx so
// Google keeps the sitemap it already has instead of receiving one that
// silently lost every product and blog URL.
export const dynamic = 'force-dynamic';

async function fetchAllProducts(): Promise<Product[]> {
  const all: Product[] = [];
  for (let page = 1; ; page++) {
    const res = await fetchApi<ProductListResult>(`/products?limit=100&page=${page}`);
    all.push(...res.items);
    if (page >= res.totalPages || res.items.length === 0) return all;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // hreflang only for pages that are genuinely translated into English.
  // Products, blogs, categories, listings and policies exist only in
  // Vietnamese; their /en routes canonicalize to the Vietnamese URL.
  const TRANSLATED_PATHS = new Set(["", "/ve-chung-toi", "/lien-he", "/huong-dan-mua-hang", "/chinh-sach-gioi-thieu"]);
  const getAlternates = (path: string) => ({
    languages: {
      vi: `${BASE}${path}`,
      en: `${BASE}/en${path}`,
      "x-default": `${BASE}${path}`,
    },
  });

  // 1. Static Pages
  const staticPaths = [
    { path: "", priority: 1.0, freq: "daily" as const },
    { path: "/san-pham", priority: 0.9, freq: "daily" as const },
    { path: "/blogs", priority: 0.9, freq: "daily" as const },
    { path: "/best-selling", priority: 0.8, freq: "daily" as const },
    { path: "/ve-chung-toi", priority: 0.7, freq: "monthly" as const },
    { path: "/lien-he", priority: 0.7, freq: "monthly" as const },
    { path: "/chinh-sach-bao-mat", priority: 0.3, freq: "yearly" as const },
    { path: "/chinh-sach-doi-tra", priority: 0.3, freq: "yearly" as const },
    { path: "/chinh-sach-gioi-thieu", priority: 0.3, freq: "yearly" as const },
    { path: "/chinh-sach-van-chuyen", priority: 0.3, freq: "yearly" as const },
    { path: "/chinh-sach-thanh-toan", priority: 0.3, freq: "yearly" as const },
    { path: "/chinh-sach-gia", priority: 0.3, freq: "yearly" as const },
    { path: "/chinh-sach-khieu-nai", priority: 0.3, freq: "yearly" as const },
    { path: "/dieu-kien-giao-dich", priority: 0.3, freq: "yearly" as const },
    { path: "/huong-dan-mua-hang", priority: 0.5, freq: "monthly" as const },
  ];

  const staticPages: MetadataRoute.Sitemap = staticPaths.map((item) => ({
    url: `${BASE}${item.path}`,
    lastModified: now,
    changeFrequency: item.freq,
    priority: item.priority,
    ...(TRANSLATED_PATHS.has(item.path) ? { alternates: getAlternates(item.path) } : {}),
  }));

  // 2. Fetch Dynamic Data — no try/catch on purpose (see `dynamic` above).
  const [products, blogsData, productCategories, blogCats] = await Promise.all([
    fetchAllProducts(),
    fetchApi<{ blogs?: { slug: string; updatedAt?: string }[] }>("/blogs?limit=1000"),
    fetchApi<{ slug: string; updatedAt?: string }[]>("/categories"),
    fetchApi<{ slug: string; updatedAt?: string }[]>("/blogs/categories"),
  ]);
  // Leave out posts that 301 (merged into another post) or 410 (removed):
  // a sitemap should only list URLs that return 200.
  const allBlogs = blogsData.blogs || [];
  const publishedSlugs = new Set(allBlogs.map((b) => b.slug));
  const blogSlugs = allBlogs.filter(
    (b) => !GONE_BLOG_SLUGS.has(b.slug) && !activeMergeTarget(b.slug, publishedSlugs),
  );
  const blogCategories = blogCats || [];

  // 3. Map Dynamic Pages

  // Products Detail — use the canonical /san-pham/{category}/{slug} URL.
  // The bare /san-pham/{slug} form only redirects, so listing it here makes
  // Google crawl redirects instead of the real product pages.
  const productPages: MetadataRoute.Sitemap = products.map((p) => {
    const path = getProductUrl(p);
    return {
      url: `${BASE}${path}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    };
  });

  // Product Categories
  const productCategoryPages: MetadataRoute.Sitemap = productCategories.map((c) => ({
    url: `${BASE}/san-pham/${c.slug}`,
    lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  // Special Nav Groups
  const specialNavPages: MetadataRoute.Sitemap = ["tops", "bottoms"].map((slug) => ({
    url: `${BASE}/san-pham/${slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  // Blogs Detail
  const blogPages: MetadataRoute.Sitemap = blogSlugs.map((b) => ({
    url: `${BASE}/blogs/${b.slug}`,
    lastModified: b.updatedAt ? new Date(b.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Blog Categories
  const blogCategoryPages: MetadataRoute.Sitemap = blogCategories.map((c) => ({
    url: `${BASE}/blogs?category=${c.slug}`,
    lastModified: c.updatedAt ? new Date(c.updatedAt) : now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  // Blog tag pages (/blogs?tag=…) are noindex: thin and overlapping with
  // categories, so they are deliberately left out of the sitemap.

  return [
    ...staticPages,
    ...productPages,
    ...productCategoryPages,
    ...specialNavPages,
    ...blogPages,
    ...blogCategoryPages,
  ];
}
