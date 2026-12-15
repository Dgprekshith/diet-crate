import express from "express";
import cors from "cors";
import ExcelJS from "exceljs";
import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

export const ORDER_STATUSES = ["pending", "paid", "preparing", "out_for_delivery", "delivered", "cancelled"];

/* Credentials: Cloud Functions provides them automatically; elsewhere set FIREBASE_SERVICE_ACCOUNT
   (the service account JSON as one line) or GOOGLE_APPLICATION_CREDENTIALS (path to the JSON file). */
function initFirebase() {
  if (getApps().length) return;
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || "diet-crate";
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (sa) initializeApp({ credential: cert(JSON.parse(sa)), projectId });
  else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) initializeApp({ credential: applicationDefault(), projectId });
  else initializeApp({ projectId });
}

function adminEmails() {
  return (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}

/* Verifies the Firebase Auth ID token sent as "Authorization: Bearer <token>" and checks the user is an admin:
   either their email is listed in ADMIN_EMAILS or they have the custom claim admin=true. */
async function requireAdmin(req, res, next) {
  const match = /^Bearer (.+)$/.exec(req.get("Authorization") || "");
  if (!match) return res.status(401).json({ error: "Sign in required." });
  let user;
  try {
    user = await getAuth().verifyIdToken(match[1], true);
  } catch {
    return res.status(401).json({ error: "Session expired. Please sign in again." });
  }
  const email = (user.email || "").toLowerCase();
  if (user.admin !== true && !adminEmails().includes(email)) {
    return res.status(403).json({ error: "This account is not an admin." });
  }
  req.user = user;
  next();
}

function serializeOrder(doc) {
  const d = doc.data();
  return {
    id: doc.id,
    customerName: d.customerName || "",
    location: d.location || "",
    amountINR: Number(d.amountINR) || 0,
    status: d.status || "pending",
    paymentId: d.paymentId || "",
    paymentMode: d.paymentMode || "",
    items: d.items || "",
    plan: d.plan || "",
    jain: !!d.jain,
    notes: d.notes || "",
    createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : null,
    updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : null,
  };
}

async function listOrders() {
  const snap = await getFirestore().collection("orders").orderBy("createdAt", "desc").get();
  return snap.docs.map(serializeOrder);
}

async function buildWorkbook(orders) {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Diet Crate";
  wb.created = new Date();
  const ws = wb.addWorksheet("Orders", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = [
    { header: "Order ID", key: "id", width: 24 },
    { header: "Date & Time (IST)", key: "date", width: 22 },
    { header: "Customer", key: "customerName", width: 24 },
    { header: "Location", key: "location", width: 34 },
    { header: "Items", key: "items", width: 40 },
    { header: "Plan", key: "plan", width: 16 },
    { header: "Jain", key: "jain", width: 8 },
    { header: "Amount (₹)", key: "amountINR", width: 14, style: { numFmt: "#,##0" } },
    { header: "Status", key: "status", width: 18 },
    { header: "Payment ID", key: "paymentId", width: 28 },
    { header: "Payment Mode", key: "paymentMode", width: 14 },
    { header: "Notes", key: "notes", width: 40 },
  ];
  for (const o of orders) {
    ws.addRow({
      ...o,
      date: o.createdAt ? new Date(o.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "",
      jain: o.jain ? "Yes" : "No",
    });
  }
  const header = ws.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2B7A4B" } };
  ws.autoFilter = { from: "A1", to: { row: 1, column: ws.columns.length } };
  return wb;
}

export function createApp() {
  initFirebase();
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (req, res) => res.json({ ok: true }));

  const admin = express.Router();
  admin.use(requireAdmin);

  admin.get("/me", (req, res) => res.json({ email: req.user.email || "", uid: req.user.uid }));

  admin.get("/orders", async (req, res, next) => {
    try {
      res.json({ orders: await listOrders(), statuses: ORDER_STATUSES });
    } catch (e) { next(e); }
  });

  admin.get("/orders/export.xlsx", async (req, res, next) => {
    try {
      const wb = await buildWorkbook(await listOrders());
      const stamp = new Date().toISOString().slice(0, 10);
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="diet-crate-orders-${stamp}.xlsx"`);
      await wb.xlsx.write(res);
      res.end();
    } catch (e) { next(e); }
  });

  admin.patch("/orders/:id", async (req, res, next) => {
    const { status } = req.body || {};
    if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ error: "Unknown status." });
    try {
      const ref = getFirestore().collection("orders").doc(req.params.id);
      const snap = await ref.get();
      if (!snap.exists) return res.status(404).json({ error: "Order not found." });
      await ref.update({ status, updatedAt: FieldValue.serverTimestamp(), updatedBy: req.user.email || req.user.uid });
      res.json({ order: serializeOrder(await ref.get()) });
    } catch (e) { next(e); }
  });

  app.use("/api/admin", admin);
  app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Server error." });
  });

  return app;
}
