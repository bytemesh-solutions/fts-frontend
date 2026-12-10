import type { Metadata } from "next";
import { DoiTacShell } from "./DoiTacShell";

// Logged-in affiliate area: keep it out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DoiTacLayout({ children }: { children: React.ReactNode }) {
  return <DoiTacShell>{children}</DoiTacShell>;
}
