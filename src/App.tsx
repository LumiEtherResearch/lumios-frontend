import { Authenticated, Refine, useTranslate } from "@refinedev/core";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useHref,
  useNavigate,
  type NavigateOptions,
} from "react-router";
import routerProvider, { CatchAllNavigate, DocumentTitleHandler } from "@refinedev/react-router";
import { RouterProvider } from "react-aria-components";

declare module "react-aria-components" {
  interface RouterConfig {
    routerOptions: NavigateOptions;
  }
}
import "./styles/themes.css";
import "./styles/global.css";
import "./os/os.css";
// TEMPORARY: mock auth until Supabase is connected. Swap for "./providers/auth" later.
import { mockAuthProvider } from "./providers/auth.mock";
import { i18nProvider } from "./providers/i18n";
import { defaultRoute, OsToastRegion } from "./os";
import { AppRoute } from "./apps/AppRoute";
import { LoginPage } from "./pages/login/LoginPage";
import { ProfilePage } from "./pages/system/ProfilePage";
import { SettingsPage } from "./pages/system/SettingsPage";

/** Lets React Aria <Link>/<Tab href> navigate client-side through react-router. */
function AriaRouter({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  return (
    <RouterProvider navigate={(to, options) => navigate(to, options)} useHref={useHref}>
      {children}
    </RouterProvider>
  );
}

function Loading() {
  const t = useTranslate();
  return <div className="app-loading" role="status" aria-label={t("os.loading")} />;
}

function App() {
  return (
    <BrowserRouter>
      <AriaRouter>
        <Refine
          authProvider={mockAuthProvider}
          i18nProvider={i18nProvider}
          routerProvider={routerProvider}
          options={{ syncWithLocation: true, disableTelemetry: true }}
        >
          <Routes>
            <Route
              path="/login"
              element={
                <Authenticated key="login" fallback={<LoginPage />} loading={<Loading />}>
                  <Navigate to={defaultRoute} replace />
                </Authenticated>
              }
            />
            <Route
              element={
                <Authenticated key="protected" fallback={<CatchAllNavigate to="/login" />} loading={<Loading />}>
                  <Outlet />
                </Authenticated>
              }
            >
              <Route index element={<Navigate to={defaultRoute} replace />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path=":appId" element={<AppRoute />} />
              <Route path=":appId/:tabId" element={<AppRoute />} />
              <Route path=":appId/object/:objectType/:objectId" element={<AppRoute />} />
              <Route path=":appId/object/:objectType/:objectId/focus/:widgetId" element={<AppRoute />} />
              <Route path=":appId/:tabId/object/:objectType/:objectId" element={<AppRoute />} />
              <Route path=":appId/:tabId/object/:objectType/:objectId/focus/:widgetId" element={<AppRoute />} />
              <Route path="*" element={<Navigate to={defaultRoute} replace />} />
            </Route>
          </Routes>
          <OsToastRegion />
          <DocumentTitleHandler handler={() => "LumiOS"} />
        </Refine>
      </AriaRouter>
    </BrowserRouter>
  );
}

export default App;
