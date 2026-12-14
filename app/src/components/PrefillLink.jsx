import SectionLink from "./SectionLink.jsx";
import { useUI } from "../context/UIContext.jsx";

/* Jumps to the enquiry form and preselects "I am interested in" (the original data-prefill links). */
export default function PrefillLink({ prefill: value, children, ...rest }) {
  const { prefill } = useUI();
  return (
    <SectionLink to="contact" onClick={() => prefill(value)} {...rest}>
      {children}
    </SectionLink>
  );
}
