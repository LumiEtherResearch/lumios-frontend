import { useTranslate } from "@refinedev/core";
import { branding } from "./branding";
import { useTheme } from "./theme";

type LogoProps = {
  /** "login" = large mark on the login panel, "dock" = compact mark in the dock. */
  variant?: "login" | "dock";
  className?: string;
};

/** Company logo, read from src/definitions/branding.json. Keeps its aspect ratio. */
export function LumiLogo({ variant = "dock", className }: LogoProps) {
  const t = useTranslate();
  const { theme } = useTheme();
  const image = (theme.endsWith("dark") && branding.logoOnDark) || branding.logo;
  return (
    <span className={`lumi-logo lumi-logo--${variant} ${className ?? ""}`}>
      <img
        className="lumi-logo__img"
        src={image.src}
        alt={t(image.altKey)}
        width={image.width}
        height={image.height}
        decoding="async"
      />
    </span>
  );
}
