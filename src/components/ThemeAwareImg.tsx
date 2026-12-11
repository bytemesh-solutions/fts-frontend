type ThemeAwareImgProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  darkSrc: string;
  lightSrc: string;
};

/**
 * Renders both variants; CSS on `data-theme` (see globals.css) shows one.
 * Choosing the src from React theme state made the server HTML (default theme)
 * differ from the client render, a hydration mismatch.
 */
export function ThemeAwareImg({
  darkSrc,
  lightSrc,
  alt = "",
  className,
  ...rest
}: ThemeAwareImgProps) {
  const cls = (variant: string) => [className, variant].filter(Boolean).join(" ");
  return (
    <>
      <img src={darkSrc} alt={alt} className={cls("theme-dark-only")} {...rest} />
      <img src={lightSrc} alt={alt} className={cls("theme-light-only")} {...rest} />
    </>
  );
}
