import { Label, Radio, RadioGroup } from "react-aria-components";
import { useTranslate } from "@refinedev/core";
import { Icon } from "./icons/Icon";
import { useTheme } from "./theme";

type ThemeSwitcherProps = {
  /** "full" = large labelled options (login, settings); "compact" = swatches only (start menu). */
  variant?: "full" | "compact";
};

/** Appearance selector: one radio per theme, with a colour swatch. */
export function ThemeSwitcher({ variant = "full" }: ThemeSwitcherProps) {
  const t = useTranslate();
  const { theme, setTheme, themes } = useTheme();

  if (variant === "compact") {
    return (
      <RadioGroup className="os-theme-compact" value={theme} onChange={setTheme} orientation="horizontal" aria-label={t("appearance.label")}>
        {themes.map((id) => (
          <Radio key={id} value={id} className="os-theme-compact__option" aria-label={t(`theme.${id}`)}>
            <span className={`os-theme__swatch os-theme__swatch--${id} os-theme-compact__swatch`} aria-hidden="true" />
            <span className="os-theme-compact__tip" aria-hidden="true">
              {t(`theme.${id}`)}
            </span>
          </Radio>
        ))}
      </RadioGroup>
    );
  }

  return (
    <RadioGroup className="os-theme" value={theme} onChange={setTheme} orientation="horizontal">
      <Label className="os-theme__label">
        <Icon name="palette" size={36} strokeWidth={1.4} />
        <span>{t("appearance.label")}</span>
      </Label>
      <span className="os-theme__sep" aria-hidden="true" />
      <div className="os-theme__options">
        {themes.map((id) => (
          <Radio key={id} value={id} className="os-theme__option">
            <span className={`os-theme__swatch os-theme__swatch--${id}`} aria-hidden="true" />
            <span>{t(`theme.${id}`)}</span>
          </Radio>
        ))}
      </div>
    </RadioGroup>
  );
}
