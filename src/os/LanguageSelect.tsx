import { Button, Label, ListBox, ListBoxItem, Popover, Select, SelectValue } from "react-aria-components";
import { useTranslation } from "@refinedev/core";
import languages from "../definitions/languages.json";
import { Icon } from "./icons/Icon";

type LanguageSelectProps = {
  /** Show the label visually (otherwise it is only announced). */
  showLabel?: boolean;
  className?: string;
};

/** Interface language picker; the options come from src/definitions/languages.json. */
export function LanguageSelect({ showLabel = false, className }: LanguageSelectProps) {
  const { translate: t, getLocale, changeLocale } = useTranslation();
  const current = getLocale() ?? languages.default;
  return (
    <Select
      className={`os-select ${className ?? ""}`}
      selectedKey={current}
      onSelectionChange={(key) => key !== null && changeLocale(String(key))}
    >
      <Label className={showLabel ? "os-field-label" : "visually-hidden"}>{t("language.label")}</Label>
      <Button className="os-select__button">
        <Icon name="globe" size={18} strokeWidth={1.7} />
        <SelectValue className="os-select__value" />
        <Icon name="chevron-down" size={18} strokeWidth={1.8} />
      </Button>
      <Popover className="os-menu-popover os-select__popover" placement="bottom start">
        <ListBox className="os-menu" items={languages.languages}>
          {(l) => (
            <ListBoxItem id={l.id} className="os-menu__item" textValue={t(l.labelKey)}>
              {({ isSelected }) => (
                <>
                  <span>{t(l.labelKey)}</span>
                  {isSelected && <Icon name="check" size={18} className="os-menu__check" />}
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </Select>
  );
}
