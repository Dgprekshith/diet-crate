import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon.jsx";
import SectionLink from "./SectionLink.jsx";
import { money } from "../lib/whatsapp.js";
import { useCart } from "../context/CartContext.jsx";
import { useUI } from "../context/UIContext.jsx";

export default function CartDrawer() {
  const { items, count, total, inc, dec, remove, clear } = useCart();
  const { drawerOpen, closeDrawer } = useUI();
  const navigate = useNavigate();
  const drawerRef = useRef(null);
  const closeRef = useRef(null);
  const browseRef = useRef(null);
  const lastFocus = useRef(null);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    lastFocus.current = document.activeElement;
    document.body.classList.add("lock");
    const t = setTimeout(() => closeRef.current?.focus(), 30);

    function onKey(e) {
      if (e.key === "Escape") { closeDrawer(); return; }
      if (e.key === "Tab") {
        const f = Array.from(drawerRef.current.querySelectorAll("button, a[href], input, textarea, select"))
          .filter((x) => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("lock");
      if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
    };
  }, [drawerOpen, closeDrawer]);

  useEffect(() => {
    if (drawerOpen && count === 0) browseRef.current?.focus();
  }, [count, drawerOpen]);

  function goToBooking() {
    closeDrawer();
    navigate("/book");
  }

  return (
    <>
      <div className="scrim" id="scrim" hidden={!drawerOpen} onClick={closeDrawer} />
      <aside
        className={"drawer" + (drawerOpen ? " open" : "")}
        id="drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawerTitle"
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-head">
          <h2 id="drawerTitle">Your cart</h2>
          <button className="icon-btn" id="drawerClose" ref={closeRef} type="button" aria-label="Close cart" onClick={closeDrawer}><Icon name="x" /></button>
        </div>

        <div className="drawer-empty" id="cartEmpty" hidden={count > 0}>
          <p><b>Your cart is empty.</b></p>
          <p>Add a crate to get started.</p>
          <SectionLink to="crates" className="btn btn-solid" id="browseCrates" ref={browseRef} onClick={closeDrawer}>Browse crates</SectionLink>
        </div>

        <div className="drawer-body" id="cartFull" hidden={count === 0}>
          <ul className="cart-list" id="cartList">
            {items.map((it) => (
              <li className="cart-row" key={it.id} data-id={it.id}>
                <div><b>{it.name}</b><div className="each">{money(it.price)} per crate</div></div>
                <div className="line">{money(it.price * it.qty)}</div>
                <div className="qty">
                  <button type="button" aria-label={"Decrease " + it.name + " quantity"} onClick={() => dec(it.id)}><Icon name="minus" /></button>
                  <span className="n" aria-live="polite">{it.qty}</span>
                  <button type="button" aria-label={"Increase " + it.name + " quantity"} onClick={() => inc(it.id)}><Icon name="plus" /></button>
                </div>
                <button type="button" className="link-btn remove" aria-label={"Remove " + it.name} onClick={() => remove(it.id)}>Remove</button>
              </li>
            ))}
          </ul>
          <div className="cart-total"><span>Estimated total</span><b id="cartTotal">{money(total)}</b></div>
          <p className="fine left">Delivery and payment are confirmed with you on WhatsApp.</p>
          <button className="btn btn-solid btn-block" type="button" id="checkout" onClick={goToBooking}>
            Continue to booking<Icon name="arrow" />
          </button>
          <button className="link-btn" type="button" id="clearCart" onClick={clear}>Clear cart</button>
        </div>
      </aside>
    </>
  );
}
