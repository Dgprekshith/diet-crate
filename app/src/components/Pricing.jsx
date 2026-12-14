import Icon from "./Icon.jsx";
import WaLink from "./WaLink.jsx";
import PrefillLink from "./PrefillLink.jsx";
import { plans } from "../data/catalog.js";

export default function Pricing() {
  return (
    <section className="section" id="pricing">
      <div className="container">
        <div className="sec-head">
          <p className="eyebrow">Pricing</p>
          <h2>Simple plans. <em>No surprises.</em></h2>
        </div>
        <div className="plans">
          {plans.map((p) => (
            <article className={"plan" + (p.featured ? " featured" : "")} key={p.id}>
              <p className="eyebrow">{p.name}</p>
              <p className="plan-price">{p.priceLabel}</p>
              <p className="plan-sub">{p.sub}</p>
              <ul>
                {p.features.map((f) => <li key={f}><Icon name="check" />{f}</li>)}
              </ul>
              {p.cta.wa ? (
                <WaLink className={"btn " + p.cta.style + " btn-block"} text={p.cta.wa}>{p.cta.label}</WaLink>
              ) : (
                <PrefillLink className={"btn " + p.cta.style + " btn-block"} prefill={p.cta.prefill}>{p.cta.label}</PrefillLink>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
