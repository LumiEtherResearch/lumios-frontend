import { useState } from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Input,
  Link,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
  SearchField,
} from "react-aria-components";
import { useGetIdentity, useLogout, useTranslate } from "@refinedev/core";
import startMenu from "../definitions/start-menu.json";
import { Avatar } from "./Avatar";
import { Icon, type IconName } from "./icons/Icon";
import { LanguageSelect } from "./LanguageSelect";
import { LumiLogo } from "./Logo";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { formatReference } from "./reference";
import { useRecentObjects } from "./recent-objects";
import { shortAddress, type OsIdentity } from "./identity";
import type { OsApp } from "./config";

/* ───────── config (src/definitions/start-menu.json) ───────── */
type QuickItem =
  | { id: string; kind: "appearance"; labelKey: string; icon: IconName }
  | { id: string; kind: "language"; labelKey: string; icon: IconName }
  | { id: string; kind: "link"; labelKey: string; icon: IconName; href: string };
type Section =
  | { id: string; kind: "profile" }
  | { id: string; kind: "search"; labelKey: string; placeholderKey: string }
  | { id: string; kind: "apps"; titleKey: string }
  | { id: string; kind: "recent"; titleKey: string; emptyKey: string; limit?: number }
  | { id: string; kind: "quick-settings"; titleKey: string; items: QuickItem[] };
type PowerItem = { id: string; labelKey: string; icon: IconName; action: "lock" | "sign-out" };
type StartMenuConfig = { sections: Section[]; power: PowerItem[] };

const config = startMenu as StartMenuConfig;

type StartMenuProps = {
  apps: OsApp[];
  activeAppId?: string;
};

/**
 * The OS start menu: the logo button in the dock opens a panel above it with the user's
 * profile, app search, apps, recently opened objects, quick settings and power actions.
 * Sections come from src/definitions/start-menu.json.
 */
export function StartMenu({ apps, activeAppId }: StartMenuProps) {
  const t = useTranslate();
  const [isOpen, setOpen] = useState(false);

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setOpen}>
      <Button className="os-dock__logo os-start__trigger" aria-label={t("start.open")} data-open={isOpen || undefined}>
        <LumiLogo variant="dock" />
      </Button>
      <Popover className="os-start-popover" placement="top start" offset={16} crossOffset={-12}>
        <Dialog className="os-start" aria-label={t("start.title")}>
          {({ close }) => <StartPanel apps={apps} activeAppId={activeAppId} close={close} />}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}

function StartPanel({ apps, activeAppId, close }: StartMenuProps & { close: () => void }) {
  const t = useTranslate();
  const { data: identity } = useGetIdentity<OsIdentity>();
  const { mutate: logout } = useLogout<{ lock?: boolean }>();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = (...texts: string[]) => !q || texts.some((x) => x.toLowerCase().includes(q));

  const render = (section: Section) => {
    switch (section.kind) {
      case "profile":
        return identity ? (
          <header key={section.id} className="os-start__profile">
            <Avatar identity={identity} size="lg" />
            <div className="os-start__who">
              <h2 className="os-start__name">{identity.name}</h2>
              <p className="os-start__email">{identity.email}</p>
              <p className="os-start__meta">
                {identity.role && <span className="os-start__role">{identity.role}</span>}
                {identity.wallet && (
                  <span className="os-start__wallet" title={identity.wallet}>
                    <Icon name="wallet" size={16} strokeWidth={1.6} />
                    <span>{shortAddress(identity.wallet)}</span>
                  </span>
                )}
              </p>
            </div>
          </header>
        ) : null;

      case "search":
        return (
          <SearchField key={section.id} className="os-search os-start__search" value={query} onChange={setQuery} aria-label={t(section.labelKey)}>
            <Icon name="search" size={20} strokeWidth={1.7} className="os-search__icon" />
            <Input className="os-search__input" placeholder={t(section.placeholderKey)} autoFocus />
            <Button className="os-search__clear">
              <Icon name="close" size={16} strokeWidth={1.8} />
            </Button>
          </SearchField>
        );

      case "apps": {
        const shown = apps.filter((a) => matches(t(a.labelKey)));
        return (
          <section key={section.id} className="os-start__section" aria-label={t(section.titleKey)}>
            <h3 className="os-start__heading">{t(section.titleKey)}</h3>
            {shown.length ? (
              <ul className="os-start__apps">
                {shown.map((app) => (
                  <li key={app.id}>
                    <Link
                      href={app.route}
                      className="os-start__app"
                      data-active={app.id === activeAppId || undefined}
                      onPress={close}
                    >
                      <span className="os-start__app-icon" aria-hidden="true">
                        <Icon name={app.icon} size={28} strokeWidth={1.5} />
                      </span>
                      <span>{t(app.labelKey)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="os-start__empty">{t("start.search.noApps")}</p>
            )}
          </section>
        );
      }

      case "recent":
        return <RecentSection key={section.id} section={section} matches={matches} close={close} />;

      case "quick-settings":
        return (
          <section key={section.id} className="os-start__section" aria-label={t(section.titleKey)}>
            <h3 className="os-start__heading">{t(section.titleKey)}</h3>
            <div className="os-start__quick">
              {section.items.map((item) => {
                if (item.kind === "appearance")
                  return (
                    <div key={item.id} className="os-start__quick-item os-start__quick-item--control">
                      <span className="os-start__quick-label">
                        <Icon name={item.icon} size={18} strokeWidth={1.6} />
                        {t(item.labelKey)}
                      </span>
                      <ThemeSwitcher variant="compact" />
                    </div>
                  );
                if (item.kind === "language")
                  return (
                    <div key={item.id} className="os-start__quick-item os-start__quick-item--control">
                      <span className="os-start__quick-label">
                        <Icon name={item.icon} size={18} strokeWidth={1.6} />
                        {t(item.labelKey)}
                      </span>
                      <LanguageSelect className="os-start__language" />
                    </div>
                  );
                return (
                  <Link key={item.id} href={item.href} className="os-start__quick-item os-start__quick-link" onPress={close}>
                    <Icon name={item.icon} size={24} strokeWidth={1.5} />
                    <span>{t(item.labelKey)}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
    }
  };

  return (
    <div className="os-start__inner">
      <div className="os-start__body">{config.sections.map(render)}</div>
      <footer className="os-start__footer">
        {identity && (
          <span className="os-start__footer-user">
            <Avatar identity={identity} size="sm" />
            <span>{identity.name}</span>
          </span>
        )}
        <MenuTrigger>
          <Button className="os-start__power" aria-label={t("start.power.label")}>
            <Icon name="power" size={22} strokeWidth={1.8} />
          </Button>
          <Popover className="os-menu-popover os-start__power-menu" placement="top end">
            <Menu
              className="os-menu"
              onAction={(key) => {
                const item = config.power.find((p) => p.id === key);
                if (!item) return;
                close();
                logout(item.action === "lock" ? { lock: true } : {});
              }}
            >
              {config.power.map((p) => (
                <MenuItem key={p.id} id={p.id} className="os-menu__item">
                  <Icon name={p.icon} size={18} strokeWidth={1.7} />
                  <span>{t(p.labelKey)}</span>
                </MenuItem>
              ))}
            </Menu>
          </Popover>
        </MenuTrigger>
      </footer>
    </div>
  );
}

function RecentSection({
  section,
  matches,
  close,
}: {
  section: Extract<Section, { kind: "recent" }>;
  matches: (...texts: string[]) => boolean;
  close: () => void;
}) {
  const t = useTranslate();
  const recent = useRecentObjects(section.limit ?? 5).filter((r) => matches(r.title, r.id, r.type));
  return (
    <section className="os-start__section" aria-label={t(section.titleKey)}>
      <h3 className="os-start__heading">{t(section.titleKey)}</h3>
      {recent.length ? (
        <ul className="os-start__recent">
          {recent.map((r) => (
            <li key={`${r.type}:${r.id}`}>
              <Link href={r.href} routerOptions={{ state: { fromWorkspace: true } }} className="os-start__recent-item" onPress={close}>
                <span className="os-start__recent-ref">{formatReference(r)}</span>
                <span className="os-start__recent-title">{r.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="os-start__empty">{t(section.emptyKey)}</p>
      )}
    </section>
  );
}
