import { Metadata } from "next";
import { BRAND_LOGO_URL, BRAND_NAME, OG_BASE, SITE_URL, viOnlyAlternates, viUrl } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchApi, isApiNotFound, type BlogItem } from "@/lib/api";
import { redirectLegacyBlogSlug } from "@/lib/legacyBlogSlugs";
import { redirectMergedBlog } from "@/lib/blogMerges";
import { BlogCard } from "@/components/BlogCard";
import { ShareButton } from "@/components/ShareButton";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { getTranslations } from "next-intl/server";
import { TableOfContents } from "@/components/TableOfContents";
import {
  extractHeadings,
  extractText,
  generateSlug,
  isHtmlContent,
} from "@/lib/toc";
import { EmbeddedProduct } from "@/components/EmbeddedProduct";
import { AISummaryButtons } from "@/components/AISummaryButtons";

export const revalidate = 60; // Cache for 60s

async function getBlogData(
  slug: string,
): Promise<{ blog: BlogItem; relatedBlogs: BlogItem[] }> {
  try {
    return await fetchApi<{ blog: BlogItem; relatedBlogs: BlogItem[] }>(
      `/blogs/${slug}`,
      {
        next: { revalidate: 60 },
      },
    );
  } catch (error) {
    if (isApiNotFound(error)) notFound();
    console.error(`[BlogDetail Error - slug: ${slug}]:`, error);
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale?: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  await redirectLegacyBlogSlug(resolvedParams.slug);
  await redirectMergedBlog(resolvedParams.slug);
  // getBlogData calls notFound() for a missing blog (real 404 status for
  // crawlers) and rethrows other API errors so they are not served as 404s.
  const { blog } = await getBlogData(resolvedParams.slug);
  const title = blog.metaTitle || blog.title;
  const description = blog.metaDescription || blog.excerpt;
  const url = viUrl(`/blogs/${blog.slug}`);

  return {
    title,
    description,
    alternates: viOnlyAlternates(`/blogs/${blog.slug}`),
    openGraph: {
      ...OG_BASE,
      title,
      description,
      url,
      type: "article",
      publishedTime: blog.publishedAt || blog.createdAt,
      authors: [
        typeof blog.authorId === "object"
          ? (blog.authorId as any).name
          : "FROM THE STRESS",
      ],
      images:
        blog.ogImage || blog.thumbnail
          ? [blog.ogImage || (blog.thumbnail as string)]
          : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images:
        blog.ogImage || blog.thumbnail
          ? [blog.ogImage || (blog.thumbnail as string)]
          : [],
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale?: string }>;
}) {
  const { slug } = await params;
  await redirectLegacyBlogSlug(slug);
  await redirectMergedBlog(slug);
  const t = await getTranslations("blogDetails");
  const data = await getBlogData(slug);

  const { blog, relatedBlogs } = data;
  const dateStr = new Date(
    blog.publishedAt || blog.createdAt,
  ).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const categoryName =
    typeof blog.categoryId === "object" && "name" in blog.categoryId
      ? blog.categoryId.name
      : null;
  const authorName =
    typeof blog.authorId === "object"
      ? (blog.authorId as any).name
      : "FROM THE STRESS";

  // Build JSON-LD Schemas
  const baseUrl = SITE_URL;
  const articleUrl = viUrl(`/blogs/${blog.slug}`);
  const wordCount = blog.content
    ? blog.content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length
    : 0;

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${baseUrl}/blogs/${blog.slug}`,
    },
    headline: blog.metaTitle || blog.title,
    description: blog.metaDescription || blog.excerpt,
    image: blog.ogImage || blog.thumbnail,
    wordCount,
    ...(categoryName ? { articleSection: categoryName } : {}),
    inLanguage: "vi-VN",
    // Posts without a linked author are written by the brand itself.
    author:
      typeof blog.authorId === "object"
        ? { "@type": "Person", name: authorName }
        : { "@type": "Organization", name: BRAND_NAME, url: baseUrl },
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
      // /ftsshop.png does not exist (404).
      logo: { "@type": "ImageObject", url: BRAND_LOGO_URL },
    },
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt || blog.createdAt,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${baseUrl}/blogs`,
      },
      ...(categoryName
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: categoryName,
              item: `${baseUrl}/blogs?category=${typeof blog.categoryId === "object" ? (blog.categoryId as any).slug : ""}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: blog.title,
              item: `${baseUrl}/blogs/${blog.slug}`,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name: blog.title,
              item: `${baseUrl}/blogs/${blog.slug}`,
            },
          ]),
    ],
  };

  /**
   * Decode HTML entities (vì Quill dùng &nbsp;, &amp;...)
   */
  function decodeEntities(text: string): string {
    return text
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#(\d+);/g, (_m, d) => String.fromCharCode(Number(d)))
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Với nội dung HTML: inject id vào các thẻ heading để TOC anchor hoạt động.
   * Markdown: xử lý ::product{} như cũ.
   */
  function injectHeadingIds(html: string): string {
    return html.replace(
      /<h([2-4])([^>]*)>(.*?)<\/h[2-4]>/gi,
      (_match, level, attrs, inner) => {
        const plainText = decodeEntities(inner.replace(/<[^>]+>/g, ""));
        const id = generateSlug(plainText);
        return `<h${level}${attrs} id="${id}" class="scroll-mt-24">${inner}</h${level}>`;
      },
    );
  }

  // Quill outputs &nbsp; instead of regular spaces which causes word-wrap bugs
  // Some posts start with their own <h1>, usually a copy of the title, which
  // gave the page two H1s. The page title is the only H1: drop a body H1 that
  // repeats it and turn any other into an h2.
  // Body images come from the editor without alt or loading hints. Missing or
  // empty alt falls back to the post title (PageSpeed SEO audit failed on it),
  // and images load lazily so they do not compete with the top of the page.
  let imageIndex = 0;
  const escapeAttr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const withImageDefaults = (_m: string, attrs: string) => {
    imageIndex += 1;
    let out = attrs;
    if (!/\balt\s*=\s*"[^"]+"/i.test(out)) {
      out = out.replace(/\balt\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, "");
      out += ` alt="${escapeAttr(`${blog.title} - ảnh ${imageIndex}`)}"`;
    }
    if (!/\bloading\s*=/i.test(out)) out += ' loading="lazy"';
    if (!/\bdecoding\s*=/i.test(out)) out += ' decoding="async"';
    return `<img${out}>`;
  };
  const normalize = (html: string) =>
    html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const titleKey = normalize(blog.title);
  const rawContent = blog.content
    .replace(/&nbsp;/g, " ")
    .replace(/<h1(\s[^>]*)?>([\s\S]*?)<\/h1>/gi, (_m, attrs = "", inner: string) =>
      normalize(inner) === titleKey ? "" : `<h2${attrs}>${inner}</h2>`,
    )
    .replace(/<img\b([^>]*?)\s*\/?>/gi, withImageDefaults);

  const parsedContent = isHtmlContent(rawContent)
    ? injectHeadingIds(
        rawContent.replace(
          /::product\{slug="([^"]+)"\}/g,
          '<product-embed slug="$1"></product-embed>',
        ),
      )
    : rawContent.replace(
        /::product\{slug="([^"]+)"\}/g,
        '<product-embed slug="$1"></product-embed>',
      );
  const headings = blog.showToc !== false ? extractHeadings(rawContent) : [];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <article className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 sm:py-16">
        {/* Header */}
        <header className="mb-10 text-center flex flex-col items-center max-w-[800px] mx-auto">
          {categoryName && (
            <Link
              href={`/blogs?category=${typeof blog.categoryId === "object" ? blog.categoryId.slug : ""}`}
            >
              <span className="text-xs font-bold text-bg bg-text tracking-widest uppercase px-4 py-1.5 rounded-full mb-6 inline-block hover:bg-accent hover:text-bg hover:border-accent transition-colors border border-text">
                {categoryName}
              </span>
            </Link>
          )}
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-tight mb-6 m-0">
            {blog.title}
          </h1>
          <div className="flex items-center justify-center gap-4 text-xs sm:text-sm text-muted font-bold tracking-widest uppercase">
            <span>
              {t("by")} {authorName}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-border border border-muted"></span>
            <span>{dateStr}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-border border border-muted"></span>
            <span>
              {blog.readingTime || 1} {t("minRead")}
            </span>
          </div>
        </header>

        {/* 12-Column Grid Layout for Editorial Feel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Content (Centered/Constrained) */}
          <div className="lg:col-span-8">
            {blog.bannerImage ? (
              <div className="relative aspect-video w-full overflow-hidden mb-10 bg-surface rounded-xl">
                <img
                  src={blog.bannerImage}
                  alt={blog.title}
                  className="object-cover w-full h-full block hover:scale-105 transition-transform duration-700"
                />
              </div>
            ) : (
              blog.thumbnail && (
                <div className="relative aspect-video w-full overflow-hidden mb-10 bg-surface rounded-xl">
                  <img
                    src={blog.thumbnail}
                    alt={blog.title}
                    className="object-cover w-full h-full block hover:scale-105 transition-transform duration-700"
                  />
                </div>
              )
            )}

            <AISummaryButtons
              articleUrl={articleUrl}
              label={t("summarizeWith")}
              promptTemplate={t("summarizePrompt")}
            />

            <div className="blog-content prose prose-invert max-w-none text-base sm:text-lg leading-relaxed text-text/90">
              {/* Optional inline TOC inside article on mobile */}
              <div className="md:hidden mb-8">
                {blog.showToc !== false && (
                  <TableOfContents headings={headings} />
                )}
              </div>

              {isHtmlContent(blog.content) ? (
                // ── Bài mới viết bằng Quill → render HTML trực tiếp ──
                <div
                  dangerouslySetInnerHTML={{ __html: parsedContent }}
                  className="quill-content"
                />
              ) : (
                // ── Bài cũ viết bằng Markdown → giữ nguyên ReactMarkdown ──
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                  components={{
                    // @ts-expect-error - Custom HTML component mapped in rehypeRaw
                    "product-embed": ({ node, slug, ...props }: any) => {
                      return <EmbeddedProduct slug={slug} />;
                    },
                    h2: ({ node, children, ...props }) => {
                      const id = generateSlug(extractText(children));
                      return (
                        <h2 id={id} className="scroll-mt-24" {...props}>
                          {children}
                        </h2>
                      );
                    },
                    h3: ({ node, children, ...props }) => {
                      const id = generateSlug(extractText(children));
                      return (
                        <h3 id={id} className="scroll-mt-24" {...props}>
                          {children}
                        </h3>
                      );
                    },
                    h4: ({ node, children, ...props }) => {
                      const id = generateSlug(extractText(children));
                      return (
                        <h4 id={id} className="scroll-mt-24" {...props}>
                          {children}
                        </h4>
                      );
                    },
                    p: ({ node, children, ...props }: any) => {
                      return (
                        <div className="mb-4 leading-relaxed" {...props}>
                          {children}
                        </div>
                      );
                    },
                  }}
                >
                  {parsedContent}
                </ReactMarkdown>
              )}
            </div>

            {/* Tags display */}
            {blog.tags && blog.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-12 pt-6 border-t border-border">
                {blog.tags.map((tag: any) => (
                  <Link
                    key={tag._id}
                    href={`/blogs?tag=${tag.slug}`}
                    className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-surface border border-border rounded hover:border-accent hover:text-accent transition-colors"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Footer actions inside the column */}
            <div className="mt-8 pt-8 border-t border-border flex justify-between items-center sm:flex-row flex-col gap-4">
              <Link
                href="/blogs"
                className="font-semibold text-text hover:text-accent flex items-center gap-2 uppercase text-sm tracking-widest"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
                {t("backToJournal")}
              </Link>

              {/* <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-muted uppercase tracking-widest">
                  {t("share")}
                </span>
                <div className="flex gap-2">
                  <ShareButton />
                </div>
              </div> */}
            </div>
          </div>

          {/* Sticky Sidebar (Desktop Only) */}
          <aside className="hidden lg:block lg:col-span-4 lg:pl-6">
            <div className="sticky top-24 space-y-12 h-[calc(100vh-100px)] overflow-y-auto pb-12 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {blog.showToc !== false && headings.length > 0 && (
                <TableOfContents headings={headings} />
              )}
              {/* Newsletter Stub */}
              <div className="bg-surface rounded-xl p-6 border border-border">
                <h3 className="font-display text-xl uppercase tracking-wider mb-2">
                  {t("theDispatch")}
                </h3>
                <p className="text-sm text-muted mb-6">{t("dispatchDesc")}</p>
                <form className="flex flex-col gap-3">
                  <input
                    type="email"
                    placeholder={t("enterEmail")}
                    className="bg-bg border border-border rounded px-4 py-3 text-sm focus:border-accent outline-none"
                  />
                  <button className="bg-text text-bg uppercase font-bold text-sm tracking-widest py-3 rounded hover:bg-accent hover:text-white transition-colors">
                    {t("subscribe")}
                  </button>
                </form>
              </div>

              {/* Tag Cloud Overview could go here based on all tags but keeping simple for now */}
              <div className="pt-8 border-t border-border">
                <p className="text-xs font-bold uppercase tracking-widest text-muted mb-4">
                  {t("shareThisArticle")}
                </p>
                <div className="flex gap-2">
                  <ShareButton />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </article>

      {/* Related Posts */}
      {relatedBlogs?.length > 0 && (
        <section className="bg-surface border-t border-border mt-12">
          <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6">
            <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-wide mb-10 text-center text-text m-0">
              {t("relatedEditorial")}
            </h2>
            <ul className="grid list-none grid-cols-1 gap-6 p-0 m-0 sm:grid-cols-3">
              {relatedBlogs.map((b) => (
                <li key={b._id}>
                  <BlogCard blog={b} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
