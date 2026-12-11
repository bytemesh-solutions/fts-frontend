import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { POLICY_EFFECTIVE_DATE, type Policy } from "@/content/policies";
import { OG_BASE, viOnlyAlternates, viUrl } from "@/lib/seo";

// `_locale` is kept so callers do not change if policies get translated.
export function policyMetadata(policy: Policy, _locale?: string): Metadata {
  // Policies are published in Vietnamese only (the /en page shows the same
  // text with a notice), so every locale points to the Vietnamese URL.
  const url = viUrl(policy.path);
  return {
    title: policy.title,
    description: policy.description,
    alternates: viOnlyAlternates(policy.path),
    openGraph: {
      ...OG_BASE,
      url,
      images: [{ url: policy.ogImage, width: 1200, height: 630, alt: policy.title }],
    },
  };
}

export async function PolicyPage({ policy, locale }: { policy: Policy; locale?: string }) {
  const shared = await getTranslations("about");
  return (
    <div className="mx-auto max-w-[720px] px-4 py-8 sm:px-6">
      <h1 className="font-display mb-2 text-2xl tracking-wide sm:text-3xl">{policy.h1}</h1>
      <p className="mb-6 text-xs text-muted sm:text-sm">
        Hiệu lực từ ngày {POLICY_EFFECTIVE_DATE}
      </p>
      {locale && locale !== "vi" && (
        <p className="mb-6 rounded border border-border p-3 text-sm text-muted">
          This policy is published in Vietnamese, which is the governing version. Please
          contact us if you need help understanding any part of it.
        </p>
      )}
      <div className="space-y-6 text-sm leading-relaxed text-muted sm:text-base">
        {policy.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {policy.sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-2 text-base font-semibold text-text sm:text-lg">
              {section.title}
            </h2>
            <div className="space-y-2">
              {section.blocks.map((block, i) =>
                typeof block === "string" ? (
                  <p key={i}>{block}</p>
                ) : (
                  <ul key={i} className="list-disc space-y-1 pl-5">
                    {block.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ),
              )}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-8">
        <Link href="/" className="text-accent hover:underline">
          {shared("backToHome")}
        </Link>
      </p>
    </div>
  );
}
