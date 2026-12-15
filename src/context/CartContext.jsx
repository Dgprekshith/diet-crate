import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { crateById } from "../data/catalog.js";

const KEY = "dietcrate_cart_v1";
const MAX = 99;

function load() {
  let raw;
  try { raw = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { raw = {}; }
  const cart = {};
  if (raw && typeof raw === "object") {
    Object.keys(raw).forEach((id) => {
      const q = parseInt(raw[id], 10);
      if (crateById[id] && q > 0) cart[id] = Math.min(q, MAX);
    });
  }
  return cart;
}

function reducer(state, action) {
  switch (action.type) {
    case "add":
    case "inc":
      return { ...state, [action.id]: Math.min((state[action.id] || 0) + 1, MAX) };
    case "dec": {
      const next = { ...state };
      next[action.id] = (next[action.id] || 0) - 1;
      if (next[action.id] <= 0) delete next[action.id];
      return next;
    }
    case "set": {
      const next = { ...state };
      const q = Math.min(Math.max(parseInt(action.qty, 10) || 0, 0), MAX);
      if (q > 0) next[action.id] = q; else delete next[action.id];
      return next;
    }
    case "remove": {
      const next = { ...state };
      delete next[action.id];
      return next;
    }
    case "clear":
      return {};
    default:
      return state;
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage unavailable */ }
  }, [cart]);

  const value = useMemo(() => {
    const items = Object.keys(cart).map((id) => ({ ...crateById[id], qty: cart[id] }));
    return {
      cart,
      items,
      count: items.reduce((n, it) => n + it.qty, 0),
      total: items.reduce((n, it) => n + it.qty * it.price, 0),
      add: (id) => dispatch({ type: "add", id }),
      inc: (id) => dispatch({ type: "inc", id }),
      dec: (id) => dispatch({ type: "dec", id }),
      setQty: (id, qty) => dispatch({ type: "set", id, qty }),
      remove: (id) => dispatch({ type: "remove", id }),
      clear: () => dispatch({ type: "clear" }),
    };
  }, [cart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
