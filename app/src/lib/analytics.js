import { siteConfig } from "../data/catalog.js";

/* Google Analytics 4: only loaded when VITE_GA_ID is set. */
export function initAnalytics() {
  const GA = String(siteConfig.gaId || "").trim();
  if (!/^G-[A-Z0-9]+$/i.test(GA) || window.gtag) return;
  const gs = document.createElement("script");
  gs.async = true;
  gs.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA);
  document.head.appendChild(gs);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GA);
}

export function track(name, params) {
  if (window.gtag) window.gtag("event", name, params || {});
}
