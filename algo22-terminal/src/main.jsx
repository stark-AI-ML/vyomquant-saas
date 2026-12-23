import React, { startTransition } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App, { preloadPrerenderedRoute } from "./App";
import { ThemeProvider } from "./design/theme";
import './App.css';
// Imported here and not from index.css: Tailwind inlines that file's imports without rebasing url().
import './styles/fonts.css';

// Initialize Sentry dynamically after first paint so it
// stays out of the critical public entry bundle.
const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
const isDummySentry = !sentryDsn ||
  sentryDsn.indexOf("dummy") !== -1 ||
  sentryDsn.indexOf("placeholder") !== -1 ||
  sentryDsn.indexOf("test") !== -1;

if (!isDummySentry) {
  const loadSentry = () => {
    import("./observability/initSentry")
      .then(({ initSentry }) => initSentry(sentryDsn, import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE))
      .catch(() => {});
  };
  if (typeof window !== "undefined" && "requestIdleCallback" in window) {
    window.requestIdleCallback(loadSentry, { timeout: 3000 });
  } else {
    setTimeout(loadSentry, 0);
  }
}

// THEME-01: `ThemeProvider` is OUTSIDE `BrowserRouter` on purpose. The theme is
// a device preference, not route state — nothing about it should re-resolve on
// navigation, and a provider inside the router would remount with it. It does
// not apply the theme at mount either: `public/theme-boot.js` has already done
// that synchronously before the first paint, and this provider initialises
// itself FROM the document so the two cannot disagree.
const container = document.getElementById("root");

const render = () => {
  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <ThemeProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </React.StrictMode>,
  );
};

// A prerendered page is readable before any script runs. Rendering straight away replaced it with
// the loading screen until the page's own code arrived, about a second on a phone. The static copy
// stays up until React can draw the same thing.
//
// `startTransition` lets React build the replacement in short slices. As one block it held up taps
// and scrolling for about 0.4 s on a slow phone, for a page the visitor could already see.
if (container.childElementCount > 0) {
  preloadPrerenderedRoute(window.location.pathname).then(() => startTransition(render));
} else {
  render();
}
