import { useCallback } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { useLogout, useTranslate } from "@refinedev/core";
import {
  Workspace,
  PlaceholderWorkspace,
  ConfigWorkspace,
  ObjectNavProvider,
  type ObjectNav,
  ObjectDetailLayer,
  ObjectFocusView,
  osApps,
  findApp,
  defaultRoute,
  getObjectLayerConfig,
  resolveFocusTarget,
  objectTitle,
  objectTabKey,
  tabRoute,
  useWorkspaceTabs,
  type ObjectTabInfo,
  type ObjectRef,
  type OsApp,
} from "../os";
import { views } from "./registry";
import { getObjectData } from "./objects";
import { getWorkspaceData } from "./workspace-data";

/**
 * Location state recording where a layer was opened from, so closing it can step
 * back in history (keeping Back/Forward clean) instead of pushing a new entry.
 * `fromWorkspace` is also set when one layer opens another (e.g. a related object),
 * so closing returns to the previous layer.
 */
export type LayerOpenState = { fromWorkspace?: boolean; fromLayer?: boolean };

/**
 * Resolves the OS routes against apps.json:
 *   /:appId/:tabId                                        Level 1 — workspace tab
 *   …/object/:objectType/:objectId                        Level 2 — Object Detail Layer
 *   …/object/:objectType/:objectId/focus/:widgetId        Level 3 — Object Focus View
 *   /:appId/object/:objectType/:objectId[/focus/:widgetId] an object opened as its own tab
 */
export function AppRoute() {
  const { appId } = useParams();
  const app = findApp(appId);
  if (!app) return <Navigate to={defaultRoute} replace />;
  return <AppWorkspace key={app.id} app={app} />;
}

function AppWorkspace({ app }: { app: OsApp }) {
  const { tabId, objectType, objectId, widgetId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LayerOpenState | null;
  const { mutate: logout } = useLogout();
  const t = useTranslate();

  const objectInfo = useCallback<ObjectTabInfo>(
    (ref) => {
      const data = getObjectData(ref.type, ref.id);
      const config = getObjectLayerConfig(ref.type);
      return data && config ? { icon: config.icon, title: objectTitle(data, t) || ref.id } : undefined;
    },
    [t],
  );

  const tab = app.tabs.find((tt) => tt.id === tabId);
  const objectData = getObjectData(objectType, objectId);
  const layerConfig = getObjectLayerConfig(objectType);
  const objectFound = Boolean(objectType && objectId && objectData && layerConfig);
  /** Object opened as its own tab (/:appId/object/:type/:id) rather than as a layer over a tab. */
  const isObjectTab = !tabId && objectType !== undefined;

  const activeKey = tab
    ? tab.id
    : isObjectTab && objectFound
      ? objectTabKey({ type: objectType!, id: objectId! })
      : undefined;
  const { tabs, close } = useWorkspaceTabs(app, activeKey, objectInfo);

  const goTo = (key: string, replace = false) => {
    const route = tabRoute(app, key);
    if (route) navigate(route, { replace });
  };
  const closeTab = (key: string) => {
    const next = close(key);
    if (key === activeKey) navigate(next ? tabRoute(app, next)! : app.route, { replace: true });
  };

  const menu = {
    types: app.tabs,
    openKeys: tabs.map((open) => open.key),
    onOpenTab: (key: string) => goTo(key),
    canOpenObject: (ref: ObjectRef) => Boolean(objectInfo(ref)),
  };
  const tabsModel = { tabs, activeKey, onClose: closeTab, onSelect: (key: string) => goTo(key), menu };
  const home = app.tabs[0]?.route ?? app.route;

  // Unknown tab or object: back to the app, which shows its first open tab.
  if ((tabId && !tab) || (isObjectTab && !objectFound)) return <Navigate to={app.route} replace />;
  // App route without a tab: show the first open tab (or the "no tabs" state).
  if (!tabId && !isObjectTab && tabs.length > 0) return <Navigate to={tabs[0].route} replace />;

  const tabRouteNow = activeKey ? tabRoute(app, activeKey)! : app.route;
  const isLayer = !isObjectTab && objectType !== undefined;
  if (isLayer && !objectFound) return <Navigate to={tabRouteNow} replace />;

  const objectRoute = isObjectTab ? tabRouteNow : `${tabRouteNow}/object/${objectType}/${objectId}`;
  const isFocus = widgetId !== undefined;
  if (isFocus && !resolveFocusTarget(layerConfig, objectData, widgetId)) {
    return <Navigate to={objectRoute} replace />;
  }

  const closeLayer = () => {
    if (state?.fromWorkspace) navigate(-1);
    else navigate(tabRouteNow, { replace: true });
  };
  const closeFocus = () => {
    if (state?.fromLayer) navigate(-1);
    else navigate(objectRoute, { replace: true });
  };
  const openFocus = (id: string) =>
    navigate(`${objectRoute}/focus/${encodeURIComponent(id)}`, { state: { fromLayer: true } satisfies LayerOpenState });

  // Inside an object tab, object links open the target as another tab; elsewhere as a layer.
  const objectHref = (type: string, id: string) =>
    isObjectTab ? tabRoute(app, objectTabKey({ type, id }))! : `${tabRouteNow}/object/${encodeURIComponent(type)}/${encodeURIComponent(id)}`;
  const layerState = isObjectTab ? undefined : ({ fromWorkspace: true } satisfies LayerOpenState);
  const objectNav: ObjectNav = {
    href: objectHref,
    open: (type, id) => navigate(objectHref(type, id), { state: layerState }),
    routerOptions: { state: layerState },
    isCurrent: (type, id) => objectType !== undefined && type === objectType && id === objectId,
  };

  // An object tab shows the Level 2 view inline; a dedicated view wins for tab types;
  // otherwise a tab with a layout in apps.json is rendered from config.
  const CustomView = tab ? views[`${app.id}/${tab.id}`] : undefined;
  const tabData = tab?.layout ? getWorkspaceData(tab.source) : undefined;
  const content =
    isObjectTab && objectData ? (
      <ObjectDetailLayer
        key={`${objectType}/${objectId}`}
        variant="embedded"
        objectType={objectType!}
        objectId={objectId!}
        data={objectData}
        onClose={() => closeTab(activeKey!)}
        onExpandWidget={openFocus}
      />
    ) : CustomView ? (
      <CustomView />
    ) : tab?.layout && tabData ? (
      <ConfigWorkspace key={tab.id} titleKey={tab.titleKey} layout={tab.layout} data={tabData} scope={tab.source ?? tab.id} />
    ) : (
      <PlaceholderWorkspace />
    );

  return (
    <ObjectNavProvider value={objectNav}>
      <Workspace app={app} apps={osApps} tabs={tabsModel} onHome={() => navigate(home)} onSignOut={() => logout()}>
        {content}
      </Workspace>
      {isLayer && objectData && objectType && objectId && (
        <ObjectDetailLayer
          key={`${objectType}/${objectId}`}
          objectType={objectType}
          objectId={objectId}
          data={objectData}
          onClose={closeLayer}
          onExpandWidget={openFocus}
        />
      )}
      {isFocus && objectData && objectType && objectId && widgetId && (
        <ObjectFocusView
          objectType={objectType}
          objectId={objectId}
          widgetId={widgetId}
          data={objectData}
          onClose={closeFocus}
        />
      )}
    </ObjectNavProvider>
  );
}
