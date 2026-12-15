import Icon from "./Icon.jsx";
import { crates } from "../data/catalog.js";
import { money } from "../lib/whatsapp.js";
import { track } from "../lib/analytics.js";
import { useCart } from "../context/CartContext.jsx";
import { useUI } from "../context/UIContext.jsx";

export default function Crates() {
  const { add } = useCart();
  const { showToast } = useUI();

  function addToCart(c) {
    add(c.id);
    showToast(c.name + " added to cart");
    track("add_to_cart", { item_id: c.id, value: c.price, currency: "INR" });
  }

  return (
    <section className="section" id="crates">
      <div className="container">
        <div className="sec-head">
          <p className="eyebrow line">Our Crates</p>
          <h2>Four nutrition solutions. <em>Delivered to fit you.</em></h2>
        </div>

        <div className="crates">
          {crates.map((c) => (
            <article className="crate" style={{ "--c": c.color }} key={c.id}>
              <figure>
                <img src={c.image.src} width={c.image.width} height={c.image.height} loading="lazy" alt={c.image.alt} />
                <figcaption className="pill">{c.tag}</figcaption>
              </figure>
              <div className="crate-body">
                <div className="crate-head">
                  <span className="crate-icon"><Icon name={c.icon} /></span>
                  <div><h3>{c.name}</h3><p>{c.tagline}</p></div>
                </div>
                <p className="crate-desc">{c.description}</p>
                <dl className="stats">
                  {c.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
                </dl>
                <div className="buy">
                  <div className="price"><small>per crate</small><b>{money(c.price)}</b></div>
                  <button className="btn btn-solid" type="button" onClick={() => addToCart(c)}>Add to cart</button>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="fine">Calorie ranges are approximate. Tell us about any food allergies when you order.</p>
      </div>
    </section>
  );
}
