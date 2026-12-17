import { Link } from "react-aria-components";
import { useTranslate } from "@refinedev/core";
import { Icon } from "./icons/Icon";
import { StartMenu } from "./StartMenu";
import type { OsApp } from "./config";

type DockProps = { apps: OsApp[]; activeAppId?: string };

/** Bottom application dock. */
export function Dock({ apps, activeAppId }: DockProps) {
  const t = useTranslate();
  return (
    <nav className="os-dock" aria-label={t("os.dock.label")}>
      <StartMenu apps={apps} activeAppId={activeAppId} />
      <span className="os-sep" aria-hidden="true" />
      <ul className="os-dock__apps">
        {apps.map((app) => {
          const active = app.id === activeAppId;
          return (
            <li key={app.id}>
              <Link
                href={app.route}
                className="os-dock__app"
                data-active={active || undefined}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={app.icon} size={30} strokeWidth={1.5} />
                <span>{t(app.labelKey)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
