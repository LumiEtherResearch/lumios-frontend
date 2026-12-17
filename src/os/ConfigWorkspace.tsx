import { useTranslate } from "@refinedev/core";
import { WidgetLayout } from "./object-layer/widgets";
import type { LayoutRow, ObjectData } from "./object-layer/types";
import "./object-layer/object-layer.css";

type ConfigWorkspaceProps = {
  titleKey?: string;
  layout: LayoutRow[];
  data: ObjectData;
  /** Row-store scope for local edits made in this tab. */
  scope: string;
};

/** A Level 1 workspace tab rendered entirely from its layout in apps.json. */
export function ConfigWorkspace({ titleKey, layout, data, scope }: ConfigWorkspaceProps) {
  const t = useTranslate();
  return (
    <div className="os-config-workspace">
      {titleKey && <h1 className="os-config-workspace__title">{t(titleKey)}</h1>}
      <WidgetLayout rows={layout} data={data} scope={scope} variant="workspace" />
    </div>
  );
}
