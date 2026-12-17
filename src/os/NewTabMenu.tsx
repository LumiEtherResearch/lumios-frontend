import { useId, useState, type FormEvent, type ReactNode } from "react";
import {
  Dialog,
  DialogTrigger,
  Form,
  Header,
  Input,
  Label,
  Menu,
  MenuItem,
  Popover,
  Separator,
  Text,
  TextField,
} from "react-aria-components";
import { useTranslate } from "@refinedev/core";
import { Icon } from "./icons/Icon";
import { formatReference, parseReference, type ObjectRef } from "./reference";
import { objectTabKey } from "./workspace-tabs";
import type { WorkspaceTab } from "./config";

export type NewTabMenuProps = {
  /** Tab types the current app supports (apps.json). */
  types: WorkspaceTab[];
  /** Keys of the tabs that are open. */
  openKeys: string[];
  /** Opens (or switches to) the tab with this key. */
  onOpenTab: (key: string) => void;
  /** Whether a parsed reference names an object that exists. */
  canOpenObject: (ref: ObjectRef) => boolean;
  /** The pressable element that opens the menu (a React Aria Button). */
  children: ReactNode;
};

/**
 * The "+" menu of the workspace tab bar: every tab type of the app (open ones checked),
 * and a field that opens an object as a tab from a pasted reference such as [finding:FND-2026-0142].
 */
export function NewTabMenu({ types, openKeys, onOpenTab, canOpenObject, children }: NewTabMenuProps) {
  const [isOpen, setOpen] = useState(false);
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setOpen}>
      {children}
      <Popover className="os-menu-popover os-newtab" placement="bottom end" offset={10}>
        <NewTabDialog
          types={types}
          openKeys={openKeys}
          canOpenObject={canOpenObject}
          onOpenTab={(key) => {
            setOpen(false);
            onOpenTab(key);
          }}
        />
      </Popover>
    </DialogTrigger>
  );
}

function NewTabDialog({ types, openKeys, onOpenTab, canOpenObject }: Omit<NewTabMenuProps, "children">) {
  const t = useTranslate();
  const headerId = useId();
  const [reference, setReference] = useState("");
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const ref = parseReference(reference);
    if (!ref) return setError(t("os.newTab.object.invalid"));
    if (!canOpenObject(ref)) return setError(t("os.newTab.object.unknown", { reference: formatReference(ref) }));
    onOpenTab(objectTabKey(ref));
  };

  return (
    <Dialog className="os-newtab__dialog" aria-label={t("os.newTab.title")}>
      <Header id={headerId} className="os-menu__header">
        {t("os.newTab.section")}
      </Header>
      <Menu
        className="os-menu"
        aria-labelledby={headerId}
        items={types}
        onAction={(key) => onOpenTab(String(key))}
      >
        {(type) => {
          const isOpenTab = openKeys.includes(type.id);
          return (
            <MenuItem id={type.id} className="os-menu__item os-newtab__item" textValue={t(type.labelKey)}>
              <Icon name={type.icon} size={20} strokeWidth={1.6} />
              <span>{t(type.labelKey)}</span>
              {isOpenTab && (
                <>
                  <Icon name="check" size={18} className="os-menu__check" />
                  <span className="visually-hidden">{t("os.newTab.isOpen")}</span>
                </>
              )}
            </MenuItem>
          );
        }}
      </Menu>
      <Separator className="os-menu__sep" />
      <Form className="os-newtab__form" onSubmit={submit} validationBehavior="aria">
        <TextField
          className="os-newtab__field"
          value={reference}
          onChange={(value) => {
            setReference(value);
            setError(undefined);
          }}
          isInvalid={Boolean(error)}
          autoComplete="off"
          spellCheck="false"
        >
          <Label className="os-menu__header os-newtab__label">{t("os.newTab.object.label")}</Label>
          <div className="os-search os-newtab__input-wrap">
            <Icon name="search" size={18} className="os-search__icon" />
            <Input className="os-search__input os-newtab__input" placeholder={t("os.newTab.object.placeholder")} />
          </div>
          {error ? (
            <Text slot="errorMessage" className="os-newtab__error" role="alert">
              {error}
            </Text>
          ) : (
            <Text slot="description" className="os-newtab__hint">
              {t("os.newTab.object.hint")}
            </Text>
          )}
        </TextField>
      </Form>
    </Dialog>
  );
}
