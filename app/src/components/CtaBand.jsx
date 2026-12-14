import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";
import WaLink from "./WaLink.jsx";

export default function CtaBand() {
  return (
    <section className="cta-section">
      <div className="container">
        <div className="cta-band">
          <div>
            <h2>Ready for your first crate?</h2>
            <p>Message us on WhatsApp and we&rsquo;ll set up your first delivery this week.</p>
          </div>
          <div className="cta-row">
            <WaLink className="btn btn-wa btn-lg" text="Hi Diet Crate, I am ready for my first crate."><Icon name="chat" />WhatsApp us</WaLink>
            <Link className="btn btn-white btn-lg" to="/book">Order online<Icon name="arrow" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
