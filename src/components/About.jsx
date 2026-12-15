import Icon from "./Icon.jsx";
import { aboutValues } from "../data/catalog.js";
import { useUI } from "../context/UIContext.jsx";

/* Short About section on the home page; opens the floating About panel. */
export default function About() {
  const { openAbout } = useUI();
  return (
    <section className="section tint" id="about">
      <div className="container">
        <div className="sec-head">
          <p className="eyebrow">About Us</p>
          <h2>Healthy food. <em>Real people. Real care.</em></h2>
        </div>
        <div className="about-grid">
          <div className="about-text">
            <p>Diet Crate was started with one simple belief — office workers deserve a hot, fresh, nutritious meal every day without the hassle of cooking or ordering junk food.</p>
            <p>We serve Yeswanthpur, Bangalore, delivering daily to Brigade Deccan Heights, Brigade Twin Towers, DNR Altitude and Sattva. Every meal is dietician-approved, made fresh each morning with zero preservatives.</p>
            <h3 style={{ marginTop: "1.5rem" }}>🧅 Jain Option Available</h3>
            <p>We offer a <strong>Jain meal option</strong> — no onion, no garlic, no root vegetables. Select Jain preference when placing your order and we will prepare your crate accordingly at no extra charge.</p>
            <button className="btn btn-outline" type="button" aria-haspopup="dialog" onClick={openAbout}>Read our story<Icon name="arrow" /></button>
          </div>
          <div className="about-values">
            <ul className="park-list">
              {aboutValues.map((v) => <li key={v}><Icon name="check" />{v}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
