import brandingJson from "../definitions/branding.json";

export type BrandImage = {
  /** Public URL of the image (served from /public, or an absolute tenant URL). */
  src: string;
  /** i18n key for the alt text. */
  altKey: string;
  /** Intrinsic size: used to keep the aspect ratio and avoid layout shift. */
  width: number;
  height: number;
};

export type Branding = {
  logo: BrandImage;
  /** Optional variant for dark themes (e.g. a transparent logo with light lettering). */
  logoOnDark?: BrandImage | null;
};

/** Default branding. A tenant can override it later by replacing this source. */
export const branding = brandingJson as Branding;
