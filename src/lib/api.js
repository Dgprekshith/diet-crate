import { getIdToken } from "./firebase.js";

/* Base URL of the Express API. Empty = same site (Firebase Hosting rewrite or the Vite dev proxy). */
const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function request(path, options = {}) {
  const token = await getIdToken();
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    let msg = "Request failed (" + res.status + ").";
    try { msg = (await res.json()).error || msg; } catch { /* not JSON */ }
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return res;
}

export async function fetchOrders() {
  return (await request("/api/admin/orders")).json();
}

export async function updateOrderStatus(id, status) {
  const res = await request("/api/admin/orders/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify({ status }) });
  return (await res.json()).order;
}

/* Downloads all orders as an Excel (.xlsx) file. */
export async function downloadOrdersExcel() {
  const res = await request("/api/admin/orders/export.xlsx");
  const blob = await res.blob();
  const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") || "")?.[1] || "diet-crate-orders.xlsx";
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
