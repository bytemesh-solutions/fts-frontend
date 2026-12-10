// The real document shell (<html lang>, <head>, analytics) lives in
// [locale]/layout.tsx so each locale gets the right `lang`. Rendering a second
// <html lang="vi"> here nested the documents and made /en pages declare "vi".
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
