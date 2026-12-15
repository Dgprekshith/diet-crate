import { useCallback, useEffect, useMemo, useState } from "react";
import { itParks } from "../data/catalog.js";
import { sendAdminPasswordReset, signInAdmin, signOutAdmin, watchAuth } from "../lib/firebase.js";
import { downloadOrdersExcel, fetchOrders, updateOrderStatus } from "../lib/api.js";
import useTitle from "../lib/useTitle.js";
import "../styles/admin.css";

const STATUS_LABELS = {
  pending: "Pending",
  paid: "Paid",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
const REVENUE_STATUSES = ["paid", "preparing", "out_for_delivery", "delivered"];

const AUTH_ERRORS = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/too-many-requests": "Too many attempts. Try again in a few minutes.",
  "auth/network-request-failed": "Network error. Check your connection.",
  "auth/configuration-not-found": "Email/Password sign-in is not enabled in Firebase Authentication.",
  "auth/invalid-api-key": "Firebase is not configured. Set VITE_FIREBASE_API_KEY.",
};

function authMessage(e) {
  return AUTH_ERRORS[e?.code] || "Sign-in failed. " + (e?.message || "");
}

/* Orders dashboard. Sign-in uses Firebase Authentication; orders come from the Express API, which
   verifies the Firebase ID token and the admin email on every request. */
export default function Admin() {
  useTitle("Diet Crate — Admin Panel");
  const [user, setUser] = useState(undefined);
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loginInfo, setLoginInfo] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadMsg, setLoadMsg] = useState("Loading orders…");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [building, setBuilding] = useState("");
  const [saving, setSaving] = useState({});
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => watchAuth((u) => setUser(u)), []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setLoadMsg("Loading orders…");
    try {
      const data = await fetchOrders();
      setOrders(data.orders);
      setLoading(false);
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        await signOutAdmin();
        setLoginErr(e.message);
        return;
      }
      setLoadMsg("Error loading orders: " + e.message + " Check that the API server is running.");
    }
  }, []);

  useEffect(() => {
    if (user) loadOrders();
    else { setOrders([]); setLoading(true); }
  }, [user, loadOrders]);

  async function doLogin(e) {
    e.preventDefault();
    setLoginErr("");
    setLoginInfo("");
    setSigningIn(true);
    try {
      await signInAdmin(email.trim(), pwd);
      setPwd("");
    } catch (err) {
      setLoginErr(authMessage(err));
    } finally {
      setSigningIn(false);
    }
  }

  async function doReset() {
    setLoginErr("");
    setLoginInfo("");
    if (!email.trim()) { setLoginErr("Enter your email first."); return; }
    try {
      await sendAdminPasswordReset(email.trim());
      setLoginInfo("Password reset email sent to " + email.trim() + ".");
    } catch (err) {
      setLoginErr(authMessage(err));
    }
  }

  async function changeStatus(id, next) {
    setSaving((s) => ({ ...s, [id]: true }));
    setNotice("");
    try {
      const updated = await updateOrderStatus(id, next);
      setOrders((list) => list.map((o) => (o.id === id ? updated : o)));
    } catch (e) {
      setNotice("Could not update status: " + e.message);
    } finally {
      setSaving((s) => ({ ...s, [id]: false }));
    }
  }

  async function exportExcel() {
    setExporting(true);
    setNotice("");
    try {
      await downloadOrdersExcel();
    } catch (e) {
      setNotice("Excel export failed: " + e.message);
    } finally {
      setExporting(false);
    }
  }

  const stats = useMemo(() => {
    const paid = orders.filter((o) => REVENUE_STATUSES.includes(o.status) && o.paymentMode !== "test");
    const rev = paid.reduce((s, o) => s + (Number(o.amountINR) || 0), 0);
    const today = new Date().toDateString();
    return {
      total: orders.length,
      revenue: "₹" + rev.toLocaleString("en-IN"),
      paid: paid.length,
      today: orders.filter((o) => o.createdAt && new Date(o.createdAt).toDateString() === today).length,
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return orders.filter((o) => {
      const matchSearch = !q || o.customerName.toLowerCase().includes(q) || o.location.toLowerCase().includes(q) || o.paymentId.toLowerCase().includes(q);
      const matchStatus = !status || o.status === status;
      const matchBuilding = !building || o.location.includes(building);
      return matchSearch && matchStatus && matchBuilding;
    });
  }, [orders, search, status, building]);

  if (user === undefined) {
    return <div className="admin-root"><div className="login"><div className="login-box"><p>Loading…</p></div></div></div>;
  }

  if (!user) {
    return (
      <div className="admin-root">
        <div className="login">
          <form className="login-box" onSubmit={doLogin}>
            <h1>🥗 Diet Crate Admin</h1>
            <input type="email" placeholder="Admin email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" autoComplete="current-password" value={pwd} onChange={(e) => setPwd(e.target.value)} required />
            <button type="submit" disabled={signingIn}>{signingIn ? "Signing in…" : "Sign in"}</button>
            <button type="button" className="link" onClick={doReset}>Forgot password?</button>
            <div className="err" role="alert">{loginErr}</div>
            <div className="info" role="status">{loginInfo}</div>
          </form>
        </div>
      </div>
    );
  }

  const loaded = stats.total || !loading;

  return (
    <div className="admin-root">
      <header>
        <h1>🥗 Diet Crate — Orders</h1>
        <div className="who">
          <span>{user.email}</span>
          <button type="button" onClick={() => signOutAdmin()}>Logout</button>
        </div>
      </header>

      <div className="stats">
        <div className="stat"><div className="num">{loaded ? stats.total : "—"}</div><div className="lbl">Total Orders</div></div>
        <div className="stat"><div className="num">{loaded ? stats.today : "—"}</div><div className="lbl">Orders Today</div></div>
        <div className="stat"><div className="num">{loaded ? stats.revenue : "—"}</div><div className="lbl">Revenue (live payments)</div></div>
        <div className="stat"><div className="num">{loaded ? stats.paid : "—"}</div><div className="lbl">Paid Orders (live)</div></div>
      </div>

      <div className="filters">
        <input type="text" placeholder="Search name / location / payment ID…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All status</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={building} onChange={(e) => setBuilding(e.target.value)} aria-label="Filter by building">
          <option value="">All buildings</option>
          {itParks.map((p) => <option key={p}>{p}</option>)}
        </select>
        <button type="button" onClick={loadOrders}>🔄 Refresh</button>
        <button type="button" className="excel" onClick={exportExcel} disabled={exporting}>{exporting ? "Preparing…" : "⬇ Download Excel"}</button>
      </div>
      {notice && <p className="notice" role="alert">{notice}</p>}

      <div className="table-wrap">
        {loading ? (
          <div className="loading">{loadMsg}</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Date &amp; Time</th>
                <th>Customer</th>
                <th>Building</th>
                <th>Items</th>
                <th>Amount (₹)</th>
                <th>Status</th>
                <th>Payment ID</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: "center", color: "#888", padding: "2rem" }}>No orders found.</td></tr>
              ) : (
                filtered.map((o, i) => (
                  <tr key={o.id}>
                    <td>{i + 1}</td>
                    <td>{o.createdAt ? new Date(o.createdAt).toLocaleString("en-IN") : "—"}</td>
                    <td>{o.customerName || "—"}{o.jain && <span className="tag">Jain</span>}</td>
                    <td>{o.location || "—"}</td>
                    <td className="items">{o.items || "—"}{o.plan && <div className="sub">{o.plan}</div>}</td>
                    <td>₹{(o.amountINR || 0).toLocaleString("en-IN")}</td>
                    <td>
                      <select
                        className={"status-select " + o.status}
                        value={o.status}
                        disabled={!!saving[o.id]}
                        aria-label={"Status for order " + (i + 1)}
                        onChange={(e) => changeStatus(o.id, e.target.value)}
                      >
                        {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td style={{ fontSize: ".78rem", color: "#666" }}>{o.paymentId || "—"}{o.paymentMode === "test" && <span className="tag test">test</span>}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
