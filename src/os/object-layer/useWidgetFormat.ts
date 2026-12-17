import { useMemo } from "react";
import { useTranslation } from "@refinedev/core";
import type { Translate } from "../format";

export type { Translate };

/** Shared translate + number/percent formatters for widgets. */
export function useWidgetFormat() {
  const { translate, getLocale } = useTranslation();
  const locale = getLocale() ?? "en";
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const pf = useMemo(() => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }), [locale]);
  return { t: translate as Translate, nf, pf, locale };
}
