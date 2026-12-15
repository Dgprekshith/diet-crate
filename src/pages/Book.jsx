import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { crateById, crates, itParks, plans } from "../data/catalog.js";
import { buildOrderMessage, money, waHref } from "../lib/whatsapp.js";
import { isDummyPayment, openRazorpay, paymentMode } from "../lib/razorpay.js";
import DummyCheckout from "../components/DummyCheckout.jsx";
import { saveOrder } from "../lib/firebase.js";
import { track } from "../lib/analytics.js";
import useTitle from "../lib/useTitle.js";
import { useCart } from "../context/CartContext.jsx";

const OTHER = "Other";
const PLAN_OPTIONS = [
  { id: "single", name: "Single order", priceLabel: "Pay per crate", sub: "Order just the crates in your cart", price: null },
  ...plans.map((p) => ({ id: p.id, name: p.name, priceLabel: p.priceLabel, sub: p.sub, price: p.price })),
];

/* Booking page: crate selection, details, plan, order summary, WhatsApp checkout and Razorpay. */
export default function Book() {
  useTitle("Book your crate | Diet Crate");
  const { cart, items, count, total: cartTotal, inc, dec, setQty, clear } = useCart();
  const location = useLocation();
  const [params] = useSearchParams();

  const [name, setName] = useState("");
  const [park, setPark] = useState("");
  const [office, setOffice] = useState("");
  const [note, setNote] = useState("");
  const [jain, setJain] = useState(false);
  const [planId, setPlanId] = useState(() => {
    const p = params.get("plan");
    return PLAN_OPTIONS.some((o) => o.id === p) ? p : "single";
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [checkout, setCheckout] = useState(null);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);
  const parkRef = useRef(null);
  const officeRef = useRef(null);

  /* Preselect a crate via /book?crate=power or navigate("/book", { state: { crate: "power" } }). */
  const preselect = location.state?.crate || params.get("crate");
  useEffect(() => {
    if (preselect && crateById[preselect] && !cart[preselect]) setQty(preselect, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselect]);

  const plan = PLAN_OPTIONS.find((o) => o.id === planId);
  const isQuote = planId === "corporate";
  const total = useMemo(() => {
    if (planId === "single") return cartTotal;
    if (isQuote) return 0;
    return plan.price * count;
  }, [planId, isQuote, plan, cartTotal, count]);

  const locationText = [park === OTHER ? "" : park, office.trim()].filter(Boolean).join(", ");
  const planLine = planId === "single" ? "" : isQuote ? plan.name + " (custom quote)" : plan.name + " (" + plan.priceLabel + " each) x " + count + " = " + money(total);

  function validate() {
    const e = {};
    if (!name.trim()) e.name = "Enter your name so we know who the order is for.";
    if (!locationText) e.loc = "Enter your office or IT Park so we can plan delivery.";
    setErrors(e);
    if (e.name) nameRef.current.focus();
    else if (e.loc) (park ? officeRef : parkRef).current.focus();
    return !e.name && !e.loc;
  }

  function sendWhatsApp() {
    setStatus("");
    if (!validate() || !count) return;
    const msg = buildOrderMessage({
      items: items.map((it) => ({ name: it.name, price: it.price, qty: it.qty })),
      total: isQuote ? null : total,
      name: name.trim(),
      location: locationText,
      note: note.trim(),
      plan: planLine,
      jain,
      perCrate: planId === "single",
    });
    track("whatsapp_order", { value: total, currency: "INR" });
    window.open(waHref(msg), "_blank", "noopener");
    setStatus("WhatsApp is opening with your order. Send the message there to place it. Your cart stays here until you clear it.");
  }

  async function recordPayment(order, response) {
    const paymentId = response.razorpay_payment_id;
    setSaving(true);
    setStatus("Payment received. Saving your booking…");
    const saved = await saveOrder({ ...order, paymentId, paymentMode, status: "paid" }).finally(() => setSaving(false));
    track("purchase", { value: order.amountINR, currency: "INR", transaction_id: paymentId });
    if (saved) {
      clear();
      setStatus("Payment successful" + (paymentMode === "test" ? " (test mode)" : "") + ". Payment ID: " + paymentId + ". We will confirm your delivery on WhatsApp.");
    } else {
      setStatus("Your payment went through, but we could not record your booking. Please send your order on WhatsApp with Payment ID " + paymentId + ".");
    }
  }

  function paymentFailed(resp) {
    setStatus("Payment failed: " + (resp?.error?.description || "please try again") + " You can retry or send your order on WhatsApp.");
  }

  async function payNow() {
    setStatus("");
    if (!count || total === 0) { setStatus("Add at least one crate to pay online."); return; }
    if (!validate()) return;
    const order = {
      customerName: name.trim(),
      location: locationText,
      amountINR: total,
      items: items.map((it) => it.qty + " x " + it.name).join(", "),
      plan: plan.name,
      jain,
      notes: note.trim(),
    };
    track("begin_checkout", { value: total, currency: "INR" });
    if (isDummyPayment) {
      setCheckout(order);
      return;
    }
    try {
      await openRazorpay({
        total,
        name: order.customerName,
        location: order.location,
        onSuccess: (response) => recordPayment(order, response),
        onFailure: paymentFailed,
      });
    } catch (err) {
      console.warn(err);
      setStatus("Online payment could not be started. Please try again or send your order on WhatsApp.");
    }
  }

  return (
    <main id="main">
      <section className="section tint book">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow line">Book your crate</p>
            <h2>Your crates, <em>your schedule.</em></h2>
          </div>

          <div className="book-grid">
            <form className="book-form" noValidate onSubmit={(e) => { e.preventDefault(); sendWhatsApp(); }}>
              <fieldset>
                <legend>1. Choose your crates</legend>
                <ul className="book-crates">
                  {crates.map((c) => {
                    const q = cart[c.id] || 0;
                    return (
                      <li className={"book-crate" + (q ? " selected" : "")} style={{ "--c": c.color }} key={c.id}>
                        <img src={c.image.src} alt="" width={c.image.width} height={c.image.height} loading="lazy" />
                        <div className="book-crate-info">
                          <b>{c.name}</b>
                          <span>{c.tag} · {c.stats[0].value}</span>
                          <span className="book-crate-price">{money(c.price)} <small>per crate</small></span>
                        </div>
                        <div className="qty">
                          <button type="button" aria-label={"Decrease " + c.name + " quantity"} onClick={() => dec(c.id)} disabled={!q}><Icon name="minus" /></button>
                          <span className="n" aria-live="polite">{q}</span>
                          <button type="button" aria-label={"Increase " + c.name + " quantity"} onClick={() => inc(c.id)}><Icon name="plus" /></button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>

              <fieldset>
                <legend>2. Your details</legend>
                <div className="book-fields">
                  <label htmlFor="b-name">Your name
                    <input id="b-name" ref={nameRef} autoComplete="name" maxLength={100} value={name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: "" })); }} />
                    <span className="err" hidden={!errors.name}>{errors.name}</span>
                  </label>
                  <div className="row2">
                    <label htmlFor="b-park">IT Park
                      <select id="b-park" ref={parkRef} value={park} onChange={(e) => { setPark(e.target.value); setErrors((x) => ({ ...x, loc: "" })); }}>
                        <option value="">Select your building</option>
                        {itParks.map((p) => <option key={p}>{p}</option>)}
                        <option value={OTHER}>Other location</option>
                      </select>
                    </label>
                    <label htmlFor="b-office">Office details
                      <input id="b-office" ref={officeRef} maxLength={150} autoComplete="organization" placeholder="Company, tower, floor" value={office} onChange={(e) => { setOffice(e.target.value); setErrors((x) => ({ ...x, loc: "" })); }} />
                    </label>
                  </div>
                  <span className="err" hidden={!errors.loc}>{errors.loc}</span>
                  <label htmlFor="b-note">Notes (optional)
                    <textarea id="b-note" maxLength={1000} placeholder="Allergies, delivery time, start date" value={note} onChange={(e) => setNote(e.target.value)} />
                  </label>
                  <label className="check-label" htmlFor="b-jain">
                    <input type="checkbox" id="b-jain" checked={jain} onChange={(e) => setJain(e.target.checked)} />
                    Jain meal (no onion, no garlic, no root vegetables)
                  </label>
                </div>
              </fieldset>

              <fieldset>
                <legend>3. Choose a plan</legend>
                <div className="book-plans" role="radiogroup">
                  {PLAN_OPTIONS.map((o) => (
                    <label className={"book-plan" + (planId === o.id ? " on" : "")} key={o.id}>
                      <input type="radio" name="plan" value={o.id} checked={planId === o.id} onChange={() => setPlanId(o.id)} />
                      <span className="book-plan-name">{o.name}</span>
                      <span className="book-plan-price">{o.priceLabel}</span>
                      <span className="book-plan-sub">{o.sub}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </form>

            <aside className="book-summary" aria-labelledby="summaryTitle">
              <h3 id="summaryTitle">Order summary</h3>
              {count === 0 ? (
                <p className="book-empty">No crates selected yet. Add at least one crate to continue.</p>
              ) : (
                <ul className="cart-list">
                  {items.map((it) => (
                    <li className="book-line" key={it.id}>
                      <span>{it.qty} x {it.name}</span>
                      <span>{planId === "single" ? money(it.price * it.qty) : ""}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="book-line"><span>Plan</span><span>{plan.name}{planId !== "single" && !isQuote ? " x " + count : ""}</span></div>
              {jain && <div className="book-line"><span>Jain meal</span><span>Yes</span></div>}
              <div className="cart-total"><span>Estimated total</span><b>{isQuote ? "Custom" : money(total)}</b></div>
              <p className="fine left">{isQuote ? "We will share a custom quote for your team on WhatsApp." : "Delivery and payment are confirmed with you on WhatsApp."}</p>

              <button className="btn btn-wa btn-block" type="button" onClick={sendWhatsApp} disabled={!count}><Icon name="chat" />Send order on WhatsApp</button>
              {!isQuote && (
                <button className="btn btn-solid btn-block" type="button" onClick={payNow} disabled={!count || saving} style={{ background: "#2b7a4b" }}>💳 Pay Now{isDummyPayment ? " (test)" : " with Razorpay"}</button>
              )}
              <button className="link-btn" type="button" onClick={clear} hidden={!count}>Clear cart</button>
              <p className="cart-status" role="status" hidden={!status}>{status}</p>
            </aside>
          </div>
        </div>
      </section>
      {checkout && (
        <DummyCheckout
          amount={checkout.amountINR}
          name={checkout.customerName}
          onClose={() => setCheckout(null)}
          onFailure={paymentFailed}
          onSuccess={async (response) => {
            const order = checkout;
            setCheckout(null);
            await recordPayment(order, response);
          }}
        />
      )}
    </main>
  );
}
