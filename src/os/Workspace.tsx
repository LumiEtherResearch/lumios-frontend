import type { ReactNode } from "react";
import { Button, TabPanel, Tabs } from "react-aria-components";
import { useTranslate } from "@refinedev/core";
import { WorkspaceTabBar, type WorkspaceTabsModel } from "./WorkspaceTabBar";
import { NewTabMenu } from "./NewTabMenu";
import { Dock } from "./Dock";
import { Icon } from "./icons/Icon";
import type { OsApp } from "./config";

type WorkspaceProps = {
  app: OsApp;
  apps: OsApp[];
  /** Browser-style tabs; omit for screens without tabs. */
  tabs?: WorkspaceTabsModel & { onSelect: (key: string) => void };
  onHome: () => void;
  onSignOut: () => void;
  children: ReactNode;
};

/** OS shell: workspace top bar, main content surface and dock. */
export function Workspace({ app, apps, tabs, onHome, onSignOut, children }: WorkspaceProps) {
  const bar = <WorkspaceTabBar app={app} model={tabs} onHome={onHome} onSignOut={onSignOut} />;
  const active = tabs?.activeKey && tabs.tabs.some((tab) => tab.key === tabs.activeKey) ? tabs.activeKey : undefined;
  return (
    <div className="os-shell">
      {tabs && active ? (
        <Tabs
          selectedKey={active}
          onSelectionChange={(key) => key !== active && tabs.onSelect(String(key))}
          keyboardActivation="manual"
          className="os-shell__tabs"
        >
          {bar}
          <TabPanel id={active} className="os-shell__main">
            {children}
          </TabPanel>
        </Tabs>
      ) : tabs ? (
        <Tabs className="os-shell__tabs">
          {bar}
          <main className="os-shell__main">
            <NoTabs menu={tabs.menu} />
          </main>
        </Tabs>
      ) : (
        <div className="os-shell__tabs">
          {bar}
          <main className="os-shell__main">{children}</main>
        </div>
      )}
      <Dock apps={apps} activeAppId={app.id} />
    </div>
  );
}

/** Shown after the last tab is closed. */
function NoTabs({ menu }: { menu: WorkspaceTabsModel["menu"] }) {
  const t = useTranslate();
  return (
    <div className="os-notabs">
      <span className="os-notabs__icon" aria-hidden="true">
        <Icon name="window" size={40} strokeWidth={1.4} />
      </span>
      <p className="os-notabs__title">{t("os.tabs.empty.title")}</p>
      <p className="os-notabs__body">{t("os.tabs.empty.body")}</p>
      <NewTabMenu {...menu}>
        <Button className="os-notabs__button">
          <Icon name="plus" size={22} strokeWidth={1.8} />
          <span>{t("os.tabs.empty.action")}</span>
        </Button>
      </NewTabMenu>
    </div>
  );
}
