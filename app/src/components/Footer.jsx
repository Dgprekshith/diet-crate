import Icon from "./Icon.jsx";
import SectionLink from "./SectionLink.jsx";
import WaLink from "./WaLink.jsx";
import { siteConfig } from "../data/catalog.js";

export default function Footer() {
  const phone = siteConfig.phoneDisplay || siteConfig.phonePlaceholder;
  const tel = "tel:" + (siteConfig.phoneDisplay ? String(siteConfig.phoneDisplay).replace(/[^\d+]/g, "") : "+919999999999");
  const email = siteConfig.email || siteConfig.emailPlaceholder;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="foot">
          <div>
            <SectionLink to="home" className="brand on-dark" aria-label="Diet Crate, home">
              <span className="brand-mark"><Icon name="crate" /></span>
              <span className="brand-text"><b>Diet Crate</b><small>Meal Delivery</small></span>
            </SectionLink>
            <p>Four smart meal crates. One perfect fit for your goals, lifestyle and appetite. Healthy meals, delivered fresh to your workplace across Bangalore IT parks.</p>
          </div>
          <div>
            <h3>Reach us</h3>
            <ul className="foot-list">
              <li><Icon name="chat" /><WaLink text="Hi Diet Crate, I have a question.">WhatsApp {phone}</WaLink></li>
              <li><Icon name="call" /><a href={tel}>{phone}</a></li>
              <li><Icon name="mail" /><a href={"mailto:" + email}>{email}</a></li>
              <li><Icon name="pin" /><span>Bangalore, India</span></li>
            </ul>
          </div>
          <div>
            <h3>Explore</h3>
            <ul className="foot-list plain">
              <li><SectionLink to="crates">Our Crates</SectionLink></li>
              <li><SectionLink to="pricing">Pricing</SectionLink></li>
              <li><SectionLink to="it-parks">For IT Parks</SectionLink></li>
              <li><SectionLink to="menu">Sample Menu</SectionLink></li>
            </ul>
          </div>
        </div>
        <div className="legal"><span>&copy; 2026 Diet Crate. All rights reserved.</span><span>Nutrition-matched. Desk-delivered.</span></div>
      </div>
    </footer>
  );
}
