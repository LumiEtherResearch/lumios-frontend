import { useTranslate } from "@refinedev/core";

/** Empty workspace shown for tabs/apps that are not built yet. */
export function PlaceholderWorkspace() {
  const t = useTranslate();
  return (
    <div className="os-placeholder">
      <p className="os-placeholder__title">{t("os.placeholder.title")}</p>
      <p className="os-placeholder__body">{t("os.placeholder.body")}</p>
    </div>
  );
}
