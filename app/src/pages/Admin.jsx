import { useMemo, useState } from "react";
import { itParks, siteConfig } from "../data/catalog.js";
import { fetchOrders } from "../lib/firebase.js";
import useTitle from "../lib/useTitle.js";
import "../styles/admin.css";

/* Orders dashboard ported from admin.html. Password check is client-side only. */
export default function Admin() {
  useTitle("Diet Crate — Admin Panel");
  const [loggedIn, setLoggedIn] = useState(false);
  const [pwd, setPwd] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadMsg, setLoadMsg] = useState("Loading orders…");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [building, setBuilding] = useState("");

  async function loadOrders() {
    setLoading(true);
    try {
      setOrders(await fetchOrders());
      setLoading(false);
    } catch {
      setLoadMsg("Error loading orders. Check Firebase config.");
    }
  }

  function doLogin() {
    if (pwd === siteConfig.adminPassword) {
      setLoggedIn(true);
      loadOrders();
    } else {
      setLoginErr("Wrong password.");
    }
  }

  function doLogout() {
    setLoggedIn(false);
    setPwd("");
  }

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.status === "paid");
    const rev = paid.reduce((s, o) => s + (parseInt(o.amountINR) || 0), 0);
    return { total: orders.length, revenue: "₹" + rev.toLocaleString("en-IN"), paid: paid.length };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return orders.filter((o) => {
      const matchSearch = !q || (o.customerName || "").toLowerCase().includes(q) || (o.location || "").toLowerCase().includes(q);
      const matchStatus = !status || o.status === status;
      const matchBuilding = !building || (o.location || "").includes(building);
      return matchSearch && matchStatus && matchBuilding;
    });
  }, [orders, search, status, building]);

  if (!loggedIn) {
    return (
      <div className="admin-root">
        <div className="login">
          <div className="login-box">
            <h1>🥗 Diet Crate Admin</h1>
            <input type="password" placeholder="Enter admin password" value={pwd} onChange={(e) => setPwd(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") doLogin(); }} />
            <button type="button" onClick={doLogin}>Login</button>
            <div className="err">{loginErr}</div>
          </div>
        </div>
      </div>
    );
  }

  const loaded = stats.total || !loading;

  return (
    <div className="admin-root">
      <header>
        <h1>🥗 Diet Crate — Orders</h1>
        <button type="button" onClick={doLogout}>Logout</button>
      </header>

      <div className="stats">
        <div className="stat"><div className="num">{loaded ? stats.total : "—"}</div><div className="lbl">Total Orders</div></div>
        <div className="stat"><div className="num">{loaded ? stats.revenue : "—"}</div><div className="lbl">Total Revenue (₹)</div></div>
        <div className="stat"><div className="num">{loaded ? stats.paid : "—"}</div><div className="lbl">Paid Orders</div></div>
      </div>

      <div className="filters">
        <input type="text" placeholder="Search name / location…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All status</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
        </select>
        <select value={building} onChange={(e) => setBuilding(e.target.value)}>
          <option value="">All buildings</option>
          {itParks.map((p) => <option key={p}>{p}</option>)}
        </select>
        <button type="button" onClick={loadOrders}>🔄 Refresh</button>
      </div>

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
                <th>Amount (₹)</th>
                <th>Status</th>
                <th>Payment ID</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: "center", color: "#888", padding: "2rem" }}>No orders found.</td></tr>
              ) : (
                filtered.map((o, i) => (
                  <tr key={o.id}>
                    <td>{i + 1}</td>
                    <td>{o.createdAt?.toDate ? o.createdAt.toDate().toLocaleString("en-IN") : "—"}</td>
                    <td>{o.customerName || "—"}</td>
                    <td>{o.location || "—"}</td>
                    <td>₹{(o.amountINR || 0).toLocaleString("en-IN")}</td>
                    <td><span className={"badge " + (o.status || "pending")}>{o.status || "pending"}</span></td>
                    <td style={{ fontSize: ".78rem", color: "#666" }}>{o.paymentId || "—"}</td>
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
