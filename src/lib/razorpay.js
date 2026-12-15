import { siteConfig } from "../data/catalog.js";

const SRC = "https://checkout.razorpay.com/v1/checkout.js";
let loader = null;

/* No key configured = dummy checkout (see DummyCheckout.jsx). No real money moves in that mode. */
export const isDummyPayment = !/^rzp_(test|live)_/.test(siteConfig.razorpayKey);
export const paymentMode = isDummyPayment || siteConfig.razorpayKey.startsWith("rzp_test_") ? "test" : "live";

export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve(window.Razorpay);
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SRC;
      s.async = true;
      s.onload = () => resolve(window.Razorpay);
      s.onerror = () => { loader = null; reject(new Error("Razorpay failed to load")); };
      document.head.appendChild(s);
    });
  }
  return loader;
}

/* Opens Razorpay Checkout. amount is in rupees; Razorpay expects paise (total x 100). */
export async function openRazorpay({ total, name, location, onSuccess, onFailure }) {
  const Razorpay = await loadRazorpay();
  const rzp = new Razorpay({
    key: siteConfig.razorpayKey,
    amount: total * 100,
    currency: "INR",
    name: "Diet Crate",
    description: "Meal Crate Order",
    image: "/img/hero.jpg",
    prefill: { name },
    notes: { location },
    theme: { color: "#2b7a4b" },
    handler: onSuccess,
  });
  if (onFailure) rzp.on("payment.failed", onFailure);
  rzp.open();
}

/* Same response shape as Razorpay's success handler, with clearly fake ids. */
export function dummyPaymentResponse() {
  const id = () => Math.random().toString(36).slice(2, 10).toUpperCase() + Date.now().toString(36).slice(-6).toUpperCase();
  return { razorpay_payment_id: "pay_TEST" + id(), razorpay_order_id: "order_TEST" + id(), razorpay_signature: "dummy_signature" };
}
