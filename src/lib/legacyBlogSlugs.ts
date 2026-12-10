import { permanentRedirect } from "next/navigation";
import { fetchApi } from "@/lib/api";

/**
 * Blog slugs that were saved with their accented letters stripped instead of
 * transliterated ("xu-hng" instead of "xu-huong"). Map: old slug → fixed slug.
 *
 * Deploy this first, then rename the slug in admin: until the fixed slug
 * exists the old URL keeps serving the post, and as soon as it exists the old
 * URL (and its /en copy) 301s to it. No window where the post is a 404.
 */
export const LEGACY_BLOG_SLUGS: Record<string, string> = {
  "xu-hng-thi-trang-streetwear-2026-a-phong-cch-ng-ph-ln-tm-cao-mi":
    "xu-huong-thoi-trang-streetwear-2026-dua-phong-cach-duong-pho-len-tam-cao-moi",
  "khi-tr-tu-gp-g-ng-ph-xu-hng-streetwear-ha-tit-c-vua-chess-core":
    "khi-tri-tue-gap-go-duong-pho-xu-huong-streetwear-hoa-tiet-co-vua-chess-core",
  "baby-tee-rebirth-lm-th-no-din-xu-hng-y2k-chun-fashionista":
    "baby-tee-rebirth-lam-the-nao-dien-xu-huong-y2k-chuan-fashionista",
};

/** 301 to the fixed slug when `slug` is a legacy one and the fixed post exists. */
export async function redirectLegacyBlogSlug(slug: string): Promise<void> {
  const target = LEGACY_BLOG_SLUGS[slug];
  if (!target) return;
  let exists = false;
  try {
    await fetchApi(`/blogs/${target}`, { next: { revalidate: 60 } });
    exists = true;
  } catch {
    // Not renamed yet (or API hiccup): keep serving the old slug.
  }
  // permanentRedirect() throws, so it must stay outside the try/catch.
  // Always the Vietnamese URL: blog content exists only in Vietnamese.
  if (exists) permanentRedirect(`/blogs/${target}`);
}
