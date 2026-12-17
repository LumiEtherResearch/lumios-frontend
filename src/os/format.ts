export type Translate = (key: string, options?: Record<string, unknown>) => string;

/** "today" / "yesterday" are translated; ISO dates (yyyy-mm-dd) are formatted for the locale. */
export function formatDay(day: string, t: Translate, locale: string): string {
  if (day === "today" || day === "yesterday") return t(`time.day.${day}`);
  const date = new Date(`${day}T00:00:00`);
  if (Number.isNaN(date.getTime())) return day;
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(date);
}

/** Day + time through a translation template ("time.dayAt" → "Today, 11:47"). */
export function formatDayTime(day: string, time: string, t: Translate, locale: string, templateKey = "time.dayAt"): string {
  return t(templateKey, { day: formatDay(day, t, locale), time });
}
