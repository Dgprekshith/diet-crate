import Icon from "./Icon.jsx";
import WaLink from "./WaLink.jsx";
import PrefillLink from "./PrefillLink.jsx";

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="badge-pill"><Icon name="sparkle" />Fresh &middot; Nutrition-matched</p>
          <h1><span className="nw">Nutrition-Matched</span> Meals <span className="accent">Delivered to Your Desk</span></h1>
          <p className="lead">Four smart meal crates. One perfect fit for your goals, lifestyle and appetite. Healthy meals, delivered fresh to your workplace.</p>
          <div className="cta-row">
            <WaLink className="btn btn-wa btn-lg" text="Hi Diet Crate, I would like to place an order."><Icon name="chat" />Order on WhatsApp</WaLink>
            <PrefillLink className="btn btn-outline btn-lg" prefill="Free tasting"><Icon name="utensils" />Get Free Tasting</PrefillLink>
          </div>
          <ul className="trust">
            <li><Icon name="check" />Delivered fresh daily</li>
            <li><Icon name="check" />0 preservatives</li>
            <li><Icon name="check" />Dietician-approved</li>
          </ul>
        </div>
        <div className="hero-photo">
          <img src="/img/hero.jpg" width="698" height="548" fetchpriority="high" alt="Fresh bowl with avocado, chickpeas, sweet potato, cherry tomatoes and red cabbage" />
        </div>
      </div>
    </section>
  );
}
