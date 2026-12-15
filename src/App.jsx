import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { CartProvider } from "./context/CartContext.jsx";
import { UIProvider, useUI } from "./context/UIContext.jsx";
import SiteLayout from "./components/SiteLayout.jsx";
import ScrollManager from "./components/ScrollManager.jsx";
import Home from "./pages/Home.jsx";

const Book = lazy(() => import("./pages/Book.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));

/* Old /about links open the floating About panel on the home page. */
function AboutRedirect() {
  const { openAbout } = useUI();
  useEffect(() => openAbout(), [openAbout]);
  return <Navigate to="/" replace />;
}

export default function App() {
  return (
    <CartProvider>
      <UIProvider>
        <ScrollManager />
        <Suspense fallback={null}>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route index element={<Home />} />
              <Route path="book" element={<Book />} />
              <Route path="about" element={<AboutRedirect />} />
            </Route>
            <Route path="admin" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </UIProvider>
    </CartProvider>
  );
}
