import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { money } from "../lib/whatsapp.js";
import { dummyPaymentResponse } from "../lib/razorpay.js";

const METHODS = [
  { id: "upi", label: "UPI" },
  { id: "card", label: "Card" },
  { id: "netbanking", label: "Netbanking" },
];
const BANKS = ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra Bank"];

/* Test-mode stand-in for Razorpay Checkout, used while no Razorpay key is configured.
   Pay -> onSuccess(response) with the same fields as Razorpay; "Simulate failure" -> onFailure(error). */
export default function DummyCheckout({ amount, name, onSuccess, onFailure, onClose }) {
  const [method, setMethod] = useState("upi");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const boxRef = useRef(null);
  const payRef = useRef(null);
  const timer = useRef(null);
  const closeRef = useRef(onClose);
  const processingRef = useRef(false);
  closeRef.current = onClose;
  processingRef.current = processing;

  useEffect(() => {
    const prev = document.activeElement;
    document.body.classList.add("lock");
    payRef.current?.focus();
    function onKey(e) {
      if (e.key === "Escape" && !processingRef.current) closeRef.current();
      if (e.key === "Tab") {
        const f = Array.from(boxRef.current.querySelectorAll("button, input, select")).filter((x) => !x.disabled);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("lock");
      if (prev && prev.focus) prev.focus();
    };
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  function finish(ok) {
    setError("");
    setProcessing(true);
    timer.current = setTimeout(() => {
      setProcessing(false);
      if (ok) {
        onSuccess({ ...dummyPaymentResponse(), method });
      } else {
        const err = { error: { code: "BAD_REQUEST_ERROR", description: "Payment failed (simulated). No money was charged.", reason: "payment_failed" } };
        setError(err.error.description);
        onFailure?.(err);
      }
    }, 1200);
  }

  return (
    <div className="dummy-rzp" role="dialog" aria-modal="true" aria-labelledby="dummyRzpTitle" onClick={(e) => { if (e.target === e.currentTarget && !processing) onClose(); }}>
      <div className="dummy-rzp-box" ref={boxRef}>
        <div className="dummy-rzp-head">
          <span className="brand-mark"><Icon name="crate" /></span>
          <div>
            <h2 id="dummyRzpTitle">Diet Crate</h2>
            <p>Meal Crate Order{name ? " · " + name : ""}</p>
          </div>
          <button className="dummy-rzp-x" type="button" aria-label="Close payment" onClick={onClose} disabled={processing}><Icon name="x" /></button>
        </div>
        <div className="dummy-rzp-amount">
          <span>Amount payable</span>
          <b>{money(amount)}</b>
          <span className="dummy-rzp-badge">TEST MODE · dummy payment</span>
        </div>

        <div className="dummy-rzp-methods" role="tablist" aria-label="Payment method">
          {METHODS.map((m) => (
            <button key={m.id} type="button" role="tab" aria-selected={method === m.id} className={method === m.id ? "on" : undefined} onClick={() => setMethod(m.id)} disabled={processing}>
              {m.label}
            </button>
          ))}
        </div>

        <div className="dummy-rzp-body">
          {method === "upi" && (
            <label>UPI ID
              <input defaultValue="success@razorpay" autoComplete="off" />
            </label>
          )}
          {method === "card" && (
            <>
              <label>Card number
                <input defaultValue="4111 1111 1111 1111" inputMode="numeric" autoComplete="off" />
              </label>
              <div className="dummy-rzp-row">
                <label>Expiry<input defaultValue="12/30" autoComplete="off" /></label>
                <label>CVV<input defaultValue="123" inputMode="numeric" autoComplete="off" /></label>
              </div>
            </>
          )}
          {method === "netbanking" && (
            <label>Bank
              <select defaultValue={BANKS[0]}>{BANKS.map((b) => <option key={b}>{b}</option>)}</select>
            </label>
          )}
          <p className="dummy-rzp-note">This is a dummy checkout for testing. No real payment is taken. Add your Razorpay key to switch to real payments.</p>
          {error && <p className="dummy-rzp-err" role="alert">{error}</p>}
        </div>

        <div className="dummy-rzp-foot">
          <button className="btn btn-solid btn-block" type="button" ref={payRef} onClick={() => finish(true)} disabled={processing}>
            {processing ? "Processing…" : "Pay " + money(amount)}
          </button>
          <button className="link-btn" type="button" onClick={() => finish(false)} disabled={processing}>Simulate failed payment</button>
        </div>
      </div>
    </div>
  );
}
