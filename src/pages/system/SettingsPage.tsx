import { useTranslate } from "@refinedev/core";
import { LanguageSelect, Panel, ThemeSwitcher } from "../../os";
import { SystemPage } from "./SystemPage";

export function SettingsPage() {
  const t = useTranslate();
  return (
    <SystemPage id="settings" labelKey="system.settings" icon="settings" route="/settings">
      <h1 className="system-page__title">{t("system.settings.title")}</h1>
      <Panel title={t("system.settings.appearance")} className="system-settings__appearance">
        <ThemeSwitcher />
      </Panel>
      <Panel title={t("system.settings.language")}>
        <div className="system-settings__row">
          <LanguageSelect showLabel />
          <p className="system-settings__hint">{t("system.settings.languageHint")}</p>
        </div>
      </Panel>
    </SystemPage>
  );
}
