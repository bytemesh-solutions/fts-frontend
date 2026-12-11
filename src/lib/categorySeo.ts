/**
 * Search-facing names and intro copy for product listings.
 *
 * Category names in the admin are short nav labels ("Boxy", "Short") that
 * nobody searches for on their own, and categories have no description yet,
 * so every listing had the same one-line template description. A category's
 * own `description` (admin) still wins over the intro here.
 */
type ListingSeo = {
  /** Page title / H1: the phrase people search for. */
  title: string;
  /** One or two sentences shown under the H1 and used in the meta description. */
  intro: string;
};

const LISTING_SEO: Record<string, ListingSeo> = {
  tops: {
    title: "Áo thun local brand",
    intro:
      "Áo thun FROM THE STRESS: form boxy, oversize, baby tee và raglan, chất cotton dày dặn, in hình streetwear mang tinh thần chữa lành cho Gen Z.",
  },
  bottoms: {
    title: "Quần short & quần dài streetwear",
    intro:
      "Quần short và quần dài FROM THE STRESS phong cách đường phố, dễ phối cùng áo thun boxy và oversize của thương hiệu.",
  },
  "boxy-t-shirt": {
    title: "Áo thun form boxy",
    intro:
      "Áo thun form boxy vai rộng, thân ngắn, chất cotton dày dặn, in logo STRESS. Mặc rộng thoải mái mà vẫn gọn dáng.",
  },
  "baby-tee": {
    title: "Áo baby tee",
    intro:
      "Áo baby tee ôm nhẹ, ngắn gọn, dễ phối với quần cạp cao hoặc chân váy, in hình streetwear của FROM THE STRESS.",
  },
  oversize: {
    title: "Áo thun oversize",
    intro:
      "Áo thun oversize form rộng thoải mái, chất cotton dày dặn, in hình streetwear của FROM THE STRESS.",
  },
  short: {
    title: "Quần short streetwear",
    intro:
      "Quần short FROM THE STRESS phong cách streetwear, phối cùng áo thun boxy hay oversize cho ngày dạo phố.",
  },
  pants: {
    title: "Quần dài streetwear",
    intro:
      "Quần dài FROM THE STRESS phong cách đường phố, dễ phối với áo thun boxy và oversize của thương hiệu.",
  },
};

export function getListingSeo(
  slug: string,
  label: string,
  adminDescription?: string,
): ListingSeo {
  const known = LISTING_SEO[slug.toLowerCase()];
  return {
    title: known?.title ?? label,
    intro:
      adminDescription?.trim() ||
      known?.intro ||
      `Bộ sưu tập ${label} phong cách streetwear từ FROM THE STRESS.`,
  };
}
