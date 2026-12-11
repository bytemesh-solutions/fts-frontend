import { Metadata } from "next";
import { OG_BASE, pageNumber, pageTitleSuffix, viUrl, withPage } from "@/lib/seo";
import { fetchApi, type BlogCategory, type Tag } from "@/lib/api";
import { BlogGrid } from "@/components/BlogGrid";
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale?: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const rawSearchParams = await searchParams;
  const t = await getTranslations("blogs");
  // Canonical sạch, luôn về bản tiếng Việt: giữ category (trang chủ đề có
  // giá trị riêng) và số trang (trang 2+ tự trỏ về chính nó), bỏ tìm kiếm.
  // Trang tag mỏng và trùng với category nên noindex (vẫn follow để Google
  // đi tiếp vào bài viết).
  const urlObj = new URL(viUrl("/blogs"));
  if (typeof rawSearchParams.category === "string") {
    urlObj.searchParams.set("category", rawSearchParams.category);
  } else if (typeof rawSearchParams.tag === "string") {
    urlObj.searchParams.set("tag", rawSearchParams.tag);
  }

  const page = pageNumber(rawSearchParams.page);
  const canonicalUrl = withPage(urlObj.toString(), page);
  const noIndex = !!rawSearchParams.search || typeof rawSearchParams.tag === "string";

  return {
    title: `${t("title")}${pageTitleSuffix(page)}`,
    description: t("desc"),
    alternates: { canonical: canonicalUrl },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      ...OG_BASE,
      url: canonicalUrl,
      images: [
        {
          url: "/images/og_blogs.jpg",
          width: 1200,
          height: 630,
          alt: t("title"),
        },
      ],
    },
  };
}


async function getCategories() {
  try {
    return await fetchApi<BlogCategory[]>("/blogs/categories");
  } catch {
    return [];
  }
}

async function getTags() {
  try {
    return await fetchApi<Tag[]>("/blogs/tags");
  } catch {
    return [];
  }
}

async function getBlogs(
  searchParams: Record<string, string | string[] | undefined>,
) {
  const query = new URLSearchParams();

  if (typeof searchParams.category === "string")
    query.set("category", searchParams.category);
  if (typeof searchParams.tag === "string") query.set("tag", searchParams.tag);
  if (typeof searchParams.search === "string")
    query.set("search", searchParams.search);
  if (typeof searchParams.page === "string")
    query.set("page", searchParams.page);

  try {
    return await fetchApi<any>(`/blogs?${query.toString()}`);
  } catch {
    return { blogs: [], total: 0, page: 1, totalPages: 0 };
  }
}

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await searchParams;
  const currentParams: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(resolvedParams)) {
    if (typeof v === "string") currentParams[k] = v;
  }

  const [categories, tags, blogsData] = await Promise.all([
    getCategories(),
    getTags(),
    getBlogs(currentParams),
  ]);
  const t = await getTranslations('blogs');

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-12 min-h-[70vh]">
      <div className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-tight uppercase m-0 leading-none">
            {t('h1')}
          </h1>
          <p className="mt-4 text-muted sm:text-lg">
            {t('subtitle')}
          </p>
        </div>
      </div>

      <BlogGrid
        initialData={blogsData}
        categories={categories}
        tags={tags}
        currentParams={currentParams}
        basePath="/blogs"
      />
    </div>
  );
}
