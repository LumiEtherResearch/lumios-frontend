import React from "react";
import { createRoot } from "react-dom/client";
import { applyTheme, getStoredTheme } from "./os/theme";
import App from "./App";

applyTheme(getStoredTheme());

const container = document.getElementById("root") as HTMLElement;
createRoot(container).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
