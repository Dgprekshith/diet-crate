import { siteConfig } from "../data/catalog.js";

const SRC = "https://checkout.razorpay.com/v1/checkout.js";
let loader = null;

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
export async function openRazorpay({ total, name, location, onSuccess }) {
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
  rzp.open();
}
