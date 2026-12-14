import { waHref } from "../lib/whatsapp.js";
import { track } from "../lib/analytics.js";

/* WhatsApp link with a prefilled message (the original data-wa links). */
export default function WaLink({ text, children, onClick, ...rest }) {
  return (
    <a
      href={waHref(text)}
      target="_blank"
      rel="noopener"
      onClick={(e) => {
        track("whatsapp_click", { link_text: (e.currentTarget.textContent || "").trim().slice(0, 40) });
        if (onClick) onClick(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
