import { siteConfig } from "../data/catalog.js";

export const WA_NUMBER = siteConfig.whatsapp;

if (!WA_NUMBER && typeof console !== "undefined") {
  console.warn("Diet Crate: set VITE_WHATSAPP so buttons reach your phone.");
}

export function money(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

export function waHref(text) {
  return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
}

/* Order message. Lines match the original static site; plan/Jain lines are only added when chosen.
   total = null means a custom quote (Corporate plan). */
export function buildOrderMessage({ items, total, name, location, note, plan, jain, perCrate = true }) {
  const lines = ["Hi Diet Crate, I would like to order:"];
  items.forEach((it) => {
    lines.push(perCrate
      ? "- " + it.qty + " x " + it.name + " (" + money(it.price) + " each) = " + money(it.price * it.qty)
      : "- " + it.qty + " x " + it.name);
  });
  if (plan) lines.push("Plan: " + plan);
  lines.push("Estimated total: " + (total == null ? "Custom quote" : money(total)));
  lines.push("Name: " + name);
  lines.push("Office / IT Park: " + location);
  if (jain) lines.push("Jain meal: Yes (no onion, no garlic, no root vegetables)");
  if (note) lines.push("Notes: " + note);
  return lines.join("\n");
}

export function buildEnquiryMessage({ type, name, company, crate, message }) {
  const lines = ["Hi Diet Crate,", "I am interested in: " + type, "Name: " + name];
  if (company) lines.push("Company / IT Park: " + company);
  lines.push("Preferred crate: " + crate);
  if (message) lines.push("Message: " + message);
  return lines.join("\n");
}
