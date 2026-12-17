import type { I18nProvider } from "@refinedev/core";
import en from "../definitions/en.json";

type Dictionary = Record<string, string>;

const dictionaries: Record<string, Dictionary> = { en };
let locale = "en";

/** Replaces {{name}} placeholders with values from `options`. */
const interpolate = (text: string, options?: Record<string, unknown>) =>
  options
    ? text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) =>
        options[k] === undefined ? "" : String(options[k]),
      )
    : text;

export const i18nProvider: I18nProvider = {
  translate: (key, options, defaultMessage) => {
    // Supports both translate(key, defaultMessage) and translate(key, options, defaultMessage).
    const opts = typeof options === "object" && options !== null ? options : undefined;
    const fallback = typeof options === "string" ? options : defaultMessage;
    const text = dictionaries[locale]?.[key] ?? fallback ?? key;
    return interpolate(text, opts);
  },
  changeLocale: (next) => {
    if (dictionaries[next]) locale = next;
    return Promise.resolve();
  },
  getLocale: () => locale,
};
