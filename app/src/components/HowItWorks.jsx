import Icon from "./Icon.jsx";
import { steps } from "../data/catalog.js";

export default function HowItWorks() {
  return (
    <section className="section tint" id="how">
      <div className="container">
        <div className="sec-head">
          <p className="eyebrow">How it works</p>
          <h2>From crate to desk in <em>four easy steps</em></h2>
        </div>
        <ol className="steps">
          {steps.map((s) => (
            <li key={s.title}><span className="step-ic"><Icon name={s.icon} /></span><h3>{s.title}</h3><p>{s.text}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
