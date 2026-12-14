import { forwardRef } from "react";
import { Link, useLocation } from "react-router-dom";

/* Links to a storefront section: a plain hash link on "/", a router link to "/#id" elsewhere. */
const SectionLink = forwardRef(function SectionLink({ to, children, ...rest }, ref) {
  const { pathname } = useLocation();
  if (pathname === "/") return <a ref={ref} href={"#" + to} {...rest}>{children}</a>;
  return <Link ref={ref} to={"/#" + to} {...rest}>{children}</Link>;
});

export default SectionLink;
