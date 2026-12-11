const base =
  "absolute inset-0 bg-contain bg-center bg-no-repeat opacity-[0.07]";

/** Both variants; data-theme CSS (globals.css) shows one, so no flash or mismatch. */
export function AboutLogoBackground() {
  return (
    <>
      <div
        className={`${base} theme-dark-only`}
        style={{ backgroundImage: "url('/logo/logo_white.webp')" }}
        aria-hidden
      />
      <div
        className={`${base} theme-light-only`}
        style={{ backgroundImage: "url('/logo/logo_black.webp')" }}
        aria-hidden
      />
    </>
  );
}
