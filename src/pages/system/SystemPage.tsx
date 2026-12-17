import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { useLogout } from "@refinedev/core";
import { Workspace, defaultRoute, osApps, type IconName, type OsApp } from "../../os";
import "./system.css";

type SystemPageProps = { id: string; labelKey: string; icon: IconName; route: string; children: ReactNode };

/** OS-level pages (Profile, Settings) rendered in the normal shell, so the dock and start menu stay available. */
export function SystemPage({ id, labelKey, icon, route, children }: SystemPageProps) {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const app: OsApp = { id, labelKey, icon, route, brandIcon: icon, tabs: [] };
  return (
    <Workspace app={app} apps={osApps} onHome={() => navigate(defaultRoute)} onSignOut={() => logout()}>
      <div className="system-page">{children}</div>
    </Workspace>
  );
}
