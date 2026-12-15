import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { enquiryTypes } from "../data/catalog.js";
import { track } from "../lib/analytics.js";

const UIContext = createContext(null);

/* Cart drawer, About panel, toast and enquiry-form prefill state shared across sections. */
export function UIProvider({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [enquiryType, setEnquiryType] = useState(enquiryTypes[0]);
  const toastTimer = useRef(null);

  const openDrawer = useCallback(() => {
    setToast(null);
    setDrawerOpen(true);
    track("view_cart");
  }, []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const openAbout = useCallback(() => {
    setDrawerOpen(false);
    setAboutOpen(true);
    track("view_about");
  }, []);
  const closeAbout = useCallback(() => setAboutOpen(false), []);

  const showToast = useCallback((text) => {
    setToast({ text, key: Date.now() });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);
  const hideToast = useCallback(() => setToast(null), []);

  const prefill = useCallback((v) => {
    if (enquiryTypes.includes(v)) setEnquiryType(v);
  }, []);

  const value = useMemo(
    () => ({ drawerOpen, openDrawer, closeDrawer, aboutOpen, openAbout, closeAbout, toast, showToast, hideToast, enquiryType, setEnquiryType, prefill }),
    [drawerOpen, openDrawer, closeDrawer, aboutOpen, openAbout, closeAbout, toast, showToast, hideToast, enquiryType, prefill]
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside UIProvider");
  return ctx;
}
