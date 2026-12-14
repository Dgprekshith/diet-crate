import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import CartDrawer from "./CartDrawer.jsx";
import Toast from "./Toast.jsx";

export default function SiteLayout() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <Outlet />
      <Footer />
      <CartDrawer />
      <Toast />
    </>
  );
}
