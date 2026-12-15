import Icon from "./Icon.jsx";
import PrefillLink from "./PrefillLink.jsx";
import { itParks, serviceArea } from "../data/catalog.js";

export default function ITParks() {
  return (
    <section className="section dark" id="it-parks">
      <div className="container parks">
        <div>
          <p className="eyebrow on-dark"><Icon name="building" />For IT Parks</p>
          <h2>Healthier teams. <em>Simpler lunches.</em></h2>
          <p className="parks-lead">Partner with Diet Crate to offer nutrition-matched meals to your employees. Dedicated delivery slots, invoiced billing and dietician consults for your workforce.</p>
          <p className="location">Location: {serviceArea}</p>
          <ul className="park-list">
            {itParks.map((p) => <li key={p}><Icon name="check" />{p}</li>)}
          </ul>
          <PrefillLink className="btn btn-solid btn-lg" prefill="IT Park pilot">Request a pilot<Icon name="arrow" /></PrefillLink>
        </div>
        <div className="collage" aria-hidden="true">
          <img src="/img/power.jpg" alt="" width="440" height="220" loading="lazy" />
          <img src="/img/slim.jpg" alt="" width="354" height="170" loading="lazy" />
          <img src="/img/bulk.jpg" alt="" width="352" height="169" loading="lazy" />
          <img src="/img/balance.jpg" alt="" width="428" height="214" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
