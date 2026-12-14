import { useCallback, useState } from "react";
import Icon from "../components/Icon.jsx";
import Lightbox from "../components/Lightbox.jsx";
import VideoEmbed from "../components/VideoEmbed.jsx";
import CtaBand from "../components/CtaBand.jsx";
import { aboutValues, itParks, serviceArea } from "../data/catalog.js";
import { photos as rawPhotos, videos as rawVideos } from "../data/gallery.js";
import useTitle from "../lib/useTitle.js";

const photos = rawPhotos.map((p) => (typeof p === "string" ? { src: p, alt: "", caption: "" } : { alt: "", caption: "", ...p }));
const videos = rawVideos.map((v) => (typeof v === "string" ? { src: v } : v));

export default function AboutPage() {
  useTitle("About Us | Diet Crate");
  const [index, setIndex] = useState(null);
  const close = useCallback(() => setIndex(null), []);

  return (
    <main id="main">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="badge-pill"><Icon name="utensils" />Our kitchen</p>
            <h1>The kitchen <span className="accent">behind every crate</span></h1>
            <p className="lead">Diet Crate is cooked by a small team of chefs and a dietician in our own kitchen in {serviceArea}. Every crate is prepared fresh each morning and delivered to your desk by lunch.</p>
          </div>
          <div className="hero-photo">
            <img src="/img/hero.jpg" width="698" height="548" alt="Fresh bowl with avocado, chickpeas, sweet potato, cherry tomatoes and red cabbage" />
          </div>
        </div>
      </section>

      <section className="section" id="story">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Our story</p>
            <h2>From one kitchen <em>to your desk.</em></h2>
          </div>
          <div className="about-grid">
            <div className="about-text">
              <p>Our restaurant started as a small neighbourhood kitchen serving home-style meals. When our regulars from nearby tech parks kept asking for lighter, healthier lunches they could eat at their desks, we started packing nutrition-matched meals for them.</p>
              <p>Those first lunch boxes became Diet Crate. Today our chefs work with a dietician to plan every weekly menu, balancing protein, carbs and fibre for each of our four crates.</p>
              <p>We cook every meal fresh each morning with seasonal produce and zero preservatives, then deliver it to {itParks.join(", ")}.</p>
              <h3 style={{ marginTop: "1.5rem" }}>🧅 Jain Option Available</h3>
              <p>We offer a <strong>Jain meal option</strong> — no onion, no garlic, no root vegetables. Select Jain preference when placing your order and we will prepare your crate accordingly at no extra charge.</p>
            </div>
            <div className="about-values about-values-card">
              <ul className="park-list">
                {aboutValues.map((v) => <li key={v}><Icon name="check" />{v}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section tint" id="gallery">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Gallery</p>
            <h2>Inside <em>our kitchen</em></h2>
          </div>
          {photos.length ? (
            <ul className="gallery-grid">
              {photos.map((p, i) => (
                <li key={p.src + i}>
                  <button type="button" className="gallery-item" onClick={() => setIndex(i)} aria-label={"View photo: " + (p.caption || p.alt || i + 1)}>
                    <img src={p.src} alt={p.alt} loading="lazy" />
                    {p.caption && <span className="gallery-caption">{p.caption}</span>}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="fine">Photos coming soon.</p>
          )}
        </div>
      </section>

      <section className="section" id="videos">
        <div className="container">
          <div className="sec-head">
            <p className="eyebrow">Videos</p>
            <h2>See how <em>your crate is made</em></h2>
          </div>
          {videos.length ? (
            <div className="video-grid">
              {videos.map((v, i) => (
                <figure className="video-card" key={v.src + i}>
                  <VideoEmbed src={v.src} title={v.title} poster={v.poster} />
                  {v.title && <figcaption>{v.title}</figcaption>}
                </figure>
              ))}
            </div>
          ) : (
            <div className="video-empty">
              <span className="step-ic"><Icon name="play" /></span>
              <p>Kitchen videos coming soon.</p>
            </div>
          )}
        </div>
      </section>

      <CtaBand />

      <Lightbox photos={photos} index={index} onClose={close} onIndex={setIndex} />
    </main>
  );
}
