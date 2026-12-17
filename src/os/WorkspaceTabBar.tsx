import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import {
  Button,
  Menu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Popover,
  Header,
  Separator,
  Tab,
  TabList,
} from "react-aria-components";
import { useTranslate } from "@refinedev/core";
import { Icon } from "./icons/Icon";
import { useTheme } from "./theme";
import { NewTabMenu, type NewTabMenuProps } from "./NewTabMenu";
import type { OsApp } from "./config";
import type { OpenTab } from "./workspace-tabs";

/** Everything the tab strip needs to behave like browser tabs. */
export type WorkspaceTabsModel = {
  tabs: OpenTab[];
  activeKey?: string;
  onClose: (key: string) => void;
  menu: Omit<NewTabMenuProps, "children">;
};

type WorkspaceTabBarProps = {
  app: OsApp;
  /** Browser-style tabs; omitted for screens without tabs. */
  model?: WorkspaceTabsModel;
  onHome: () => void;
  onSignOut: () => void;
};

/** Top bar of a workspace: brand, tabs (must sit inside <Tabs> when there are any) and window controls. */
export function WorkspaceTabBar({ app, model, onHome, onSignOut }: WorkspaceTabBarProps) {
  const t = useTranslate();
  const { theme, setTheme, themes } = useTheme();

  return (
    <header className="os-topbar">
      <div className="os-topbar__brand">
        <Icon name={app.brandIcon} size={44} />
        <span className="os-topbar__brand-text">
          <span className="os-topbar__brand-name">{t(app.labelKey)}</span>
          <span className="os-topbar__brand-sub">{t("os.workspace")}</span>
        </span>
      </div>
      <span className="os-sep" aria-hidden="true" />

      {model ? (
        <>
          <TabStrip model={model} />
          <NewTabMenu {...model.menu}>
            <Button className="os-iconbtn os-iconbtn--raised os-topbar__newtab" aria-label={t("os.action.newTab")}>
              <Icon name="plus" size={28} strokeWidth={1.6} />
            </Button>
          </NewTabMenu>
        </>
      ) : (
        <div className="os-topbar__spacer" />
      )}
      <span className="os-sep" aria-hidden="true" />

      <div className="os-topbar__controls" role="group" aria-label={t("os.window.label")}>
        <Button className="os-iconbtn os-iconbtn--raised" aria-label={t("os.action.home")} onPress={onHome}>
          <Icon name="home" size={30} strokeWidth={1.5} />
        </Button>
        <Button className="os-iconbtn os-iconbtn--raised" aria-label={t("os.action.window")}>
          <Icon name="window" size={28} strokeWidth={1.5} />
        </Button>
        <MenuTrigger>
          <Button className="os-iconbtn os-iconbtn--flat" aria-label={t("os.action.more")}>
            <Icon name="more" size={28} />
          </Button>
          <Popover className="os-menu-popover" placement="bottom end">
            <Menu className="os-menu" onAction={(key) => key === "signout" && onSignOut()}>
              <MenuSection
                selectionMode="single"
                selectedKeys={[theme]}
                onSelectionChange={(keys) => {
                  const [next] = keys as Set<string>;
                  if (next) setTheme(next);
                }}
              >
                <Header className="os-menu__header">{t("appearance.label")}</Header>
                {themes.map((id) => (
                  <MenuItem key={id} id={id} className="os-menu__item">
                    {({ isSelected }) => (
                      <>
                        <span className={`os-theme__swatch os-theme__swatch--${id} os-theme__swatch--sm`} />
                        <span>{t(`theme.${id}`)}</span>
                        {isSelected && <Icon name="check" size={18} className="os-menu__check" />}
                      </>
                    )}
                  </MenuItem>
                ))}
              </MenuSection>
              <Separator className="os-menu__sep" />
              <MenuItem id="signout" className="os-menu__item">
                {t("os.action.signOut")}
              </MenuItem>
            </Menu>
          </Popover>
        </MenuTrigger>
        <Button className="os-iconbtn os-iconbtn--flat" aria-label={t("os.action.close")}>
          <Icon name="close" size={28} strokeWidth={1.6} />
        </Button>
      </div>
    </header>
  );
}

const keyOf = (target: EventTarget) => (target as Element).closest?.<HTMLElement>("[data-tab-key]")?.dataset.tabKey;

/**
 * Scrollable strip of closable tabs. Closing: × (pointer), middle-click, or Delete on the
 * focused tab. Arrow keys move focus (React Aria); Enter/Space activates.
 */
function TabStrip({ model }: { model: WorkspaceTabsModel }) {
  const t = useTranslate();
  const { tabs, activeKey, onClose } = model;
  const scroller = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });
  const refocus = useRef<string | undefined>(undefined);

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setOverflow((o) => (o.left === left && o.right === right ? o : { left, right }));
  }, []);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [measure, tabs.length]);

  // Keep the active tab in view (also once fonts and sizes have settled after a reload).
  useEffect(() => {
    const reveal = () => {
      const strip = scroller.current;
      const el = activeKey && strip?.querySelector<HTMLElement>(`[data-tab-key="${CSS.escape(activeKey)}"]`);
      if (!strip || !el) return;
      const box = strip.getBoundingClientRect();
      const tab = el.getBoundingClientRect();
      const edge = 36; // clear of the fade mask
      if (tab.left < box.left + edge) strip.scrollLeft -= box.left + edge - tab.left;
      else if (tab.right > box.right - edge) strip.scrollLeft += tab.right - (box.right - edge);
    };
    reveal();
    const frame = requestAnimationFrame(reveal);
    const timer = window.setTimeout(reveal, 250);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [activeKey, tabs.length]);

  // After a keyboard close, move focus to the tab that took the closed one's place.
  useEffect(() => {
    const key = refocus.current;
    if (!key) return;
    const el = scroller.current?.querySelector<HTMLElement>(`[data-tab-key="${CSS.escape(key)}"]`);
    if (el) {
      refocus.current = undefined;
      el.focus();
    }
  }, [tabs]);

  const close = (key: string, fromKeyboard = false) => {
    if (fromKeyboard) {
      const keys = tabs.map((tab) => tab.key);
      const index = keys.indexOf(key);
      refocus.current = keys[index + 1] ?? keys[index - 1];
    }
    onClose(key);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Delete") return;
    const key = keyOf(event.target);
    if (!key) return;
    event.preventDefault();
    close(key, true);
  };
  const onAuxClick = (event: MouseEvent) => {
    if (event.button !== 1) return;
    const key = keyOf(event.target);
    if (!key) return;
    event.preventDefault();
    close(key);
  };

  const scrollBy = (direction: -1 | 1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.6, behavior: "smooth" });
  };

  return (
    <div className="os-tabstrip" data-overflow-left={overflow.left || undefined} data-overflow-right={overflow.right || undefined}>
      {(overflow.left || overflow.right) && (
        <Button
          className="os-tabstrip__scroll"
          aria-label={t("os.tabs.scrollLeft")}
          isDisabled={!overflow.left}
          excludeFromTabOrder
          onPress={() => scrollBy(-1)}
        >
          <Icon name="chevron-left" size={22} strokeWidth={1.8} />
        </Button>
      )}
      <div
        ref={scroller}
        className="os-tabstrip__scroller"
        onScroll={measure}
        onKeyDown={onKeyDown}
        onAuxClick={onAuxClick}
        // Stop the browser's middle-click autoscroll so the click can close the tab.
        onMouseDown={(e) => e.button === 1 && keyOf(e.target) && e.preventDefault()}
      >
        <TabList aria-label={t("os.tabs.label")} className="os-topbar__tabs" items={tabs}>
          {(tab) => {
            const label = tab.labelKey ? t(tab.labelKey) : (tab.label ?? tab.key);
            return (
              <Tab
                id={tab.key}
                data-tab-key={tab.key}
                data-kind={tab.ref ? "object" : "type"}
                className="os-tab os-tab--closable"
                aria-label={label}
              >
                <Icon name={tab.icon} size={26} strokeWidth={1.5} />
                <span className="os-tab__label" title={tab.title}>
                  {label}
                </span>
                {/* Pointer-only: keyboard users close the focused tab with Delete. */}
                <span
                  className="os-tab__close"
                  aria-hidden="true"
                  title={t("os.tabs.close", { name: label })}
                  onPointerDown={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    close(tab.key);
                  }}
                >
                  <Icon name="close" size={16} strokeWidth={2} />
                </span>
              </Tab>
            );
          }}
        </TabList>
      </div>
      {(overflow.left || overflow.right) && (
        <Button
          className="os-tabstrip__scroll"
          aria-label={t("os.tabs.scrollRight")}
          isDisabled={!overflow.right}
          excludeFromTabOrder
          onPress={() => scrollBy(1)}
        >
          <Icon name="chevron-right" size={22} strokeWidth={1.8} />
        </Button>
      )}
    </div>
  );
}
