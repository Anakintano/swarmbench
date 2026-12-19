import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/app.css";
import { App } from "./App";
import { readInitialTheme } from "./utils/theme";

// Apply theme synchronously before initial paint without inline scripts (CSP-safe)
document.documentElement.setAttribute("data-theme", readInitialTheme());

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("Missing #root mount element.");
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
