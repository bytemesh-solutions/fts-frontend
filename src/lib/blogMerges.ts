import { permanentRedirect } from "next/navigation";
import { fetchApi } from "@/lib/api";

export { GONE_BLOG_SLUGS } from "@/lib/goneBlogSlugs";

/**
 * Posts that compete for the same topic, merged into one stronger post (P3 in
 * the SEO spec). old slug → target slug.
 *
 * A merge 301s only when `enabled` AND the target post exists, so:
 * - a merge waiting for its target to be published can stay enabled: it turns
 *   on by itself the moment the target slug exists (and never 301s to a 404);
 * - a merge whose target exists but still has to be rewritten / absorb the old
 *   post's content stays `enabled: false` until that work is done.
 * Redirects always go to the Vietnamese URL (blog content is Vietnamese only),
 * from both /blogs/<old> and /en/blogs/<old>.
 *
 * After a merge is live and Google has picked it up, the old post can be
 * deleted in admin; the redirect keeps working.
 */
type BlogMerge = { target: string; enabled: boolean; reason: string };

const BOXY_PILLAR = "ao-boxy-la-gi";
const STREETWEAR_PILLAR = "kham-pha-streetwear-khi-duong-pho-la-san-dien-cua-rieng-ban";
const TREND_2026 =
  "xu-huong-thoi-trang-streetwear-2026-dua-phong-cach-duong-pho-len-tam-cao-moi";

export const BLOG_MERGES: Record<string, BlogMerge> = {
  // Live as soon as the "Áo boxy là gì" pillar is published at this slug.
  "form-boxy-la-gi-ban-phoi-cho-nhung-tam-hon-ua-tu-do-ghet-su-go-bo": {
    target: BOXY_PILLAR,
    enabled: true,
    reason: "Same topic as the boxy pillar",
  },
  "su-troi-day-cua-boxy-fit": {
    target: BOXY_PILLAR,
    enabled: true,
    reason: "Same topic as the boxy pillar (163 words)",
  },
  "ao-boxy-trang-basic": {
    target: BOXY_PILLAR,
    enabled: true,
    reason: "Same topic as the boxy pillar",
  },

  // Enable after the cybercore section is merged into the 2026 trend post
  // (and that post is renamed from its legacy "xu-hng-..." slug).
  "xu-huong-streetwear-2026-cybercore-khi-cong-nghe-chua-lanh-con-stress-pho-thi": {
    target: TREND_2026,
    enabled: false,
    reason: "Second 2026 streetwear trend post",
  },

  // Thin duplicates of the streetwear pillar: nothing to merge, so live now.
  "phong-cach-streetwear-cach-ket-hop-thoi-trang-hien-dai-va-su-tu-do-ca-nhan-mnmmu4lc": {
    target: STREETWEAR_PILLAR,
    enabled: true,
    reason: "21 words, duplicate of the streetwear pillar",
  },
  "streetwear-phong-cach-thoi-trang-duong-pho-xu-huong-toan-cau": {
    target: STREETWEAR_PILLAR,
    enabled: true,
    reason: "79 words, duplicate of the streetwear pillar",
  },
  // ~500 words of its own: enable once the pillar is rewritten as
  // "Streetwear là gì" and has absorbed what is worth keeping from it.
  "kham-pha-the-gioi-streetwear-su-ket-hop-giua-phong-cach-va-sang-tao": {
    target: STREETWEAR_PILLAR,
    enabled: false,
    reason: "Duplicate of the streetwear pillar",
  },
};


/**
 * Target of an active merge, given the slugs of the published posts
 * (sitemap: decides from the list it already has, no extra requests).
 */
export function activeMergeTarget(
  slug: string,
  publishedSlugs: ReadonlySet<string>,
): string | null {
  const merge = BLOG_MERGES[slug];
  if (!merge?.enabled || !publishedSlugs.has(merge.target)) return null;
  return merge.target;
}

/** 301 to the merge target when the merge is enabled and the target exists. */
export async function redirectMergedBlog(slug: string): Promise<void> {
  const merge = BLOG_MERGES[slug];
  if (!merge?.enabled) return;
  let exists = false;
  try {
    await fetchApi(`/blogs/${merge.target}`, { next: { revalidate: 60 } });
    exists = true;
  } catch {
    // Target not published yet (or API hiccup): keep serving the old post.
  }
  // permanentRedirect() throws, so it must stay outside the try/catch.
  if (exists) permanentRedirect(`/blogs/${merge.target}`);
}
