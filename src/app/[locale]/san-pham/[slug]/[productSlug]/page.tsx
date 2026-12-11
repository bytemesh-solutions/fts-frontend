import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  fetchApi,
  isApiNotFound,
  type Product,
  type ProductListResult,
  getProductUrl,
} from "@/lib/api";
import dynamic from "next/dynamic";
import { AddToCartForm } from "@/components/AddToCartForm";
import { TrackViewItem } from "@/components/TrackViewItem";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { BRAND_NAME, OG_BASE, toMetaDescription, viOnlyAlternates, viUrl } from "@/lib/seo";

const CountdownPrice = dynamic(() =>
  import("@/components/CountdownPrice").then((m) => m.CountdownPrice),
);
const ProductImageSlider = dynamic(() =>
  import("@/components/ProductImageSlider").then((m) => m.ProductImageSlider),
);
const OtherProductsSection = dynamic(() =>
  import("@/components/OtherProductsSection").then(
    (m) => m.OtherProductsSection,
  ),
);

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://fromthestress.vn";

/**
 * null only when the backend says the product does not exist. Other API
 * failures are rethrown so the page errors (5xx, Google retries later)
 * instead of rendering a noindex "not found" page for a real product.
 */
async function getProduct(slug: string): Promise<Product | null> {
  try {
    return await fetchApi<Product>(`/products/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (isApiNotFound(error)) return null;
    throw error;
  }
}

function getTemplate(product: Product) {
  return typeof product.templateId === "object" && product.templateId !== null
    ? product.templateId
    : null;
}

/**
 * Meta description. Template copy is shared by many products, so when the
 * product has no copy of its own, prefix its name and price to keep every
 * product's snippet distinct.
 */
function productMetaDescription(product: Product): string {
  if (product.metaDescription?.trim()) return toMetaDescription(product.metaDescription, 170);
  if (product.description?.trim()) return toMetaDescription(product.description);
  const price = new Intl.NumberFormat("vi-VN").format(product.finalPrice ?? product.price);
  const lead = `${product.name} – ${price}₫.`;
  const templateCopy = getTemplate(product)?.description;
  return toMetaDescription(templateCopy ? `${lead} ${templateCopy}` : `Mua ${lead} Streetwear FROM THE STRESS.`);
}

async function getOtherProductsByNavGroup(
  navGroup: string,
  excludeSlug: string,
): Promise<Product[]> {
  if (!navGroup.trim()) return [];
  try {
    const params = new URLSearchParams({
      navGroup: navGroup.trim(),
      exclude: excludeSlug,
      limit: "20",
    });
    const result = await fetchApi<ProductListResult>(`/products?${params}`);
    return result.items ?? [];
  } catch {
    return [];
  }
}

type Props = {
  params: Promise<{ slug: string; productSlug: string; locale?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productSlug } = await params;
  const product = await getProduct(productSlug);
  // notFound() here (metadata is resolved before streaming for crawlers)
  // gives Google a real 404 status instead of a 200 soft-404.
  if (!product) notFound();

  const pageTitle = product.metaTitle?.trim() || product.name;
  const title = `${pageTitle} | FROM THE STRESS`;
  const desc = productMetaDescription(product);
  const image = product.images?.[0];
  const canonicalPath = getProductUrl(product);
  const url = viUrl(canonicalPath);

  return {
    // The layout title template appends "| FROM THE STRESS".
    title: pageTitle,
    description: desc,
    alternates: viOnlyAlternates(canonicalPath),
    openGraph: {
      ...OG_BASE,
      title,
      description: desc,
      images: image ? [{ url: image, alt: product.name }] : undefined,
      type: "website",
      url,
    },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug: categorySlug, productSlug } = await params;
  const product = await getProduct(productSlug);
  const tp = await getTranslations("products");
  const td = await getTranslations("productDetails");
  if (!product) notFound();

  const category =
    typeof product.categoryId === "object" && product.categoryId !== null
      ? (product.categoryId as {
          name?: string;
          navGroup?: string;
          slug?: string;
        })
      : null;
  const categoryName = category?.name ?? null;
  const navGroup = category?.navGroup ?? "";

  const template = getTemplate(product);
  // Product-specific copy first (unique per page), then the shared template
  // copy (material, care). Skip the template copy if it is the same text.
  const ownDescription = product.description?.trim() || "";
  const templateDescription = template?.description?.trim() || "";
  const descriptionBlocks = [ownDescription, templateDescription].filter(
    (d, i, all) => d && all.indexOf(d) === i,
  );
  const description = descriptionBlocks.join("\n\n");
  const sizeChart = template?.sizeChart || product.sizeChart;

  const otherProducts =
    navGroup.trim() !== ""
      ? await getOtherProductsByNavGroup(navGroup, productSlug)
      : [];
  const isSoldOut = product.isSoldOut || !product.inStock;

  const now = new Date();
  const qEndMonth = (Math.floor(now.getMonth() / 3) + 1) * 3;
  const priceValidUntil = new Date(now.getFullYear(), qEndMonth, 0)
    .toISOString()
    .split("T")[0];
  const productUrl = `${SITE_URL}${getProductUrl(product)}`;
  const price = product.finalPrice ?? product.price;
  const availability = product.preOrder
    ? "https://schema.org/PreOrder"
    : isSoldOut
      ? "https://schema.org/OutOfStock"
      : "https://schema.org/InStock";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}/#product`,
    name: product.name,
    ...(description ? { description: toMetaDescription(description, 500) } : {}),
    ...(product.images.length > 0 ? { image: product.images } : {}),
    sku: product.slug,
    brand: { "@type": "Brand", name: BRAND_NAME },
    ...(product.colors?.length ? { color: product.colors.join(", ") } : {}),
    ...(otherProducts.length > 0
      ? {
          isRelatedTo: otherProducts.slice(0, 3).map((p) => ({
            "@type": "Product",
            name: p.name,
            url: `${SITE_URL}${getProductUrl(p)}`,
          })),
        }
      : {}),
    // One price for every size/colour, so a single Offer. The previous
    // AggregateOffer used compareAtPrice (0 by default) as highPrice, which
    // put highPrice below lowPrice.
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "VND",
      price,
      priceValidUntil,
      availability,
      itemCondition: "https://schema.org/NewCondition",
      // Inline: no Organization node with this @id exists on the page.
      seller: { "@type": "Organization", name: BRAND_NAME, url: SITE_URL },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "VND" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "VN" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 1,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 3,
            unitCode: "DAY",
          },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "VN",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
    },
  };

  const breadcrumbItems = [
    { name: tp("productsTitle"), url: `${SITE_URL}/san-pham` },
    ...(navGroup
      ? [{ name: navGroup, url: `${SITE_URL}/san-pham/${navGroup.toLowerCase()}` }]
      : []),
    ...(category?.slug && category.slug !== navGroup.toLowerCase()
      ? [{ name: categoryName ?? category.slug, url: `${SITE_URL}/san-pham/${category.slug}` }]
      : []),
    { name: product.name, url: productUrl },
  ];
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <TrackViewItem
        itemId={product._id}
        itemName={product.name}
        price={product.finalPrice ?? product.price}
        category={categoryName ?? undefined}
      />
      <div className="mx-auto max-w-[960px] px-4 py-8 sm:px-6">
        <nav className="mb-4 text-sm text-muted sm:text-base">
          <Link href="/san-pham">{tp("productsTitle")}</Link>
          {navGroup && (
            <>
              {" / "}
              <Link
                href={`/san-pham/${navGroup.toLowerCase()}`}
                className="hover:underline"
              >
                {navGroup}
              </Link>
            </>
          )}
          {category?.slug && category.slug !== navGroup.toLowerCase() && (
            <>
              {" / "}
              <Link
                href={`/san-pham/${category.slug}`}
                className="hover:underline"
              >
                {categoryName}
              </Link>
            </>
          )}
          {" / "}
          <span className="text-text">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 md:gap-8">
          <ProductImageSlider
            images={product.images ?? []}
            productName={product.name}
          />
          <div>
            {/* The sold-out badge sits outside the h1 so the heading Google
                reads is the product name only. */}
            <div className="mb-2 flex flex-col items-start gap-3">
              <h1 className="font-display m-0 text-2xl sm:text-3xl">{product.name}</h1>
              {isSoldOut ? (
                <span className="rounded bg-red-600 px-2 py-1 text-sm font-bold text-white shadow-sm">
                  {td("soldOut")}
                </span>
              ) : null}
            </div>
            {product.eventDiscount?.status === "upcoming" &&
            product.eventDiscount.discountedPrice != null &&
            product.eventDiscount.startDate ? (
              <div className="mb-4">
                <p className="text-lg font-bold text-accent sm:text-xl">
                  {new Intl.NumberFormat("vi-VN").format(product.price)}₫
                </p>
                <CountdownPrice
                  discountedPrice={product.eventDiscount.discountedPrice}
                  startDate={product.eventDiscount.startDate}
                  size="lg"
                />
                <p className="mt-1 text-sm text-muted">
                  {td("event")} {product.eventDiscount.eventName}
                </p>
              </div>
            ) : product.eventDiscount?.status === "active" ? (
              <div className="mb-4">
                <span className="text-lg font-bold text-accent sm:text-xl">
                  {new Intl.NumberFormat("vi-VN").format(
                    product.finalPrice ?? product.price,
                  )}
                  ₫
                </span>
                <span className="ml-2 text-base text-muted line-through">
                  {new Intl.NumberFormat("vi-VN").format(
                    product.eventDiscount.originalPrice,
                  )}
                  ₫
                </span>
                <span className="ml-2 rounded bg-red-500 px-2 py-1 text-xs font-bold text-white">
                  {product.eventDiscount.discountType === "percent"
                    ? `-${product.eventDiscount.discountValue}%`
                    : `-${new Intl.NumberFormat("vi-VN").format(product.eventDiscount.discountValue)}₫`}
                </span>
                <p className="mt-1 text-sm text-muted">
                  {td("event")} {product.eventDiscount.eventName}
                </p>
              </div>
            ) : (
              <p className="mb-4 text-lg font-bold text-accent sm:text-xl">
                {new Intl.NumberFormat("vi-VN").format(product.price)}₫
                {product.compareAtPrice != null &&
                  product.compareAtPrice > product.price && (
                    <span className="ml-2 text-base text-muted line-through">
                      {new Intl.NumberFormat("vi-VN").format(
                        product.compareAtPrice,
                      )}
                      ₫
                    </span>
                  )}
              </p>
            )}
            <AddToCartForm product={product} />
          </div>
        </div>

        {(description || sizeChart) && (
          <div className="mx-auto mt-16 max-w-[800px] border-t border-border pt-10">
            {description && (
              <div className="mb-10 text-muted leading-relaxed">
                {description.split("\n").map((line, i) => (
                  <p key={i} className="mb-0 min-h-[1em]">
                    {line}
                  </p>
                ))}
              </div>
            )}
            {sizeChart && (
              <div className="mt-8 text-center">
                {/* Size charts are uploaded as ~2000px PNGs (600+ KB). next/image
                    serves a resized WebP/AVIF, and lazily (below the fold). The
                    width/height only set the ratio; height:auto keeps the real one. */}
                <Image
                  src={sizeChart}
                  alt={`Bảng size ${product.name}`}
                  width={1000}
                  height={1000}
                  sizes="(max-width: 768px) 100vw, 800px"
                  style={{ width: "100%", height: "auto" }}
                  className="mx-auto max-w-full rounded-lg shadow-sm"
                />
              </div>
            )}
          </div>
        )}
      </div>
      <OtherProductsSection products={otherProducts} />
    </>
  );
}
