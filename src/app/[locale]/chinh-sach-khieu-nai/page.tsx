import type { Metadata } from "next";
import { complaintPolicy } from "@/content/policies";
import { PolicyPage, policyMetadata } from "@/components/PolicyPage";

type Props = { params: Promise<{ locale?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return policyMetadata(complaintPolicy, locale);
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  return <PolicyPage policy={complaintPolicy} locale={locale} />;
}
