import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/* Scrolls to the hash target after route changes, or to the top for new pages. */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      const tick = () => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView();
        else if (tries++ < 20) setTimeout(tick, 50);
      };
      requestAnimationFrame(tick);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}
