import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Icon from "./Icon.jsx";
import SectionLink from "./SectionLink.jsx";
import WaLink from "./WaLink.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useUI } from "../context/UIContext.jsx";

const NAV = [
  { id: "home", label: "Home" },
  { id: "crates", label: "Our Crates" },
  { id: "pricing", label: "Pricing" },
  { id: "it-parks", label: "For IT Parks" },
  { id: "about", label: "About Us", panel: true },
  { id: "contact", label: "Contact" },
];
const SPY = ["home", "crates", "pricing", "it-parks", "contact"];

export default function Header() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const { count } = useCart();
  const { openDrawer, openAbout } = useUI();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    if (!isHome) return undefined;
    function markActive() {
      const y = window.scrollY + 140;
      let cur = "home";
      SPY.forEach((id) => {
        const s = document.getElementById(id);
        if (s && s.offsetTop <= y) cur = id;
      });
      setActive(cur);
    }
    window.addEventListener("scroll", markActive, { passive: true });
    markActive();
    return () => window.removeEventListener("scroll", markActive);
  }, [isHome]);

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className="site-header" id="top">
      <div className="container nav">
        <SectionLink to="home" className="brand" aria-label="Diet Crate, home">
          <span className="brand-mark"><Icon name="crate" /></span>
          <span className="brand-text"><b>Diet Crate</b><small>Meal Delivery</small></span>
        </SectionLink>

        <nav
          className={"nav-links" + (menuOpen ? " open" : "")}
          id="navLinks"
          aria-label="Main"
          onClick={(e) => { if (e.target.tagName === "A") setMenuOpen(false); }}
        >
          {NAV.map((n) => {
            if (n.panel) {
              return (
                <button key={n.id} type="button" className="nav-btn" aria-haspopup="dialog" onClick={() => { setMenuOpen(false); openAbout(); }}>
                  {n.label}
                </button>
              );
            }
            return (
              <SectionLink key={n.id} to={n.id} className={isHome && active === n.id ? "on" : undefined}>
                {n.label}
              </SectionLink>
            );
          })}
        </nav>

        <div className="nav-tools">
          <WaLink className="btn btn-wa btn-sm nav-wa" text="Hi Diet Crate, I would like to place an order."><Icon name="chat" />WhatsApp</WaLink>
          <button
            className="icon-btn"
            id="cartBtn"
            type="button"
            aria-label={"Open cart, " + count + (count === 1 ? " item" : " items")}
            aria-haspopup="dialog"
            onClick={openDrawer}
          >
            <Icon name="bag" />
            <span className="badge" id="cartCount" hidden={count === 0}>{count}</span>
          </button>
          <button
            className="icon-btn menu-btn"
            id="menuBtn"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="navLinks"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>
    </header>
  );
}
