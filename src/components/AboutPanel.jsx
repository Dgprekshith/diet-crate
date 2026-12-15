import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon.jsx";
import Lightbox from "./Lightbox.jsx";
import VideoEmbed from "./VideoEmbed.jsx";
import WaLink from "./WaLink.jsx";
import { aboutValues, brand, crates, itParks, serviceArea } from "../data/catalog.js";
import { photos as rawPhotos, videos as rawVideos } from "../data/gallery.js";
import { money } from "../lib/whatsapp.js";
import { useUI } from "../context/UIContext.jsx";

const photos = rawPhotos.map((p) => (typeof p === "string" ? { src: p, alt: "", caption: "" } : { alt: "", caption: "", ...p }));
const videos = rawVideos.map((v) => (typeof v === "string" ? { src: v } : v));

const TABS = [
  { id: "story", label: "Our story" },
  { id: "kitchen", label: "Kitchen" },
  { id: "menu", label: "What we serve" },
];

/* Floating "About us" button (every storefront page) and the slide-in panel it opens:
   brand story, restaurant/kitchen photos and the crates we serve. */
export default function AboutPanel() {
  const { aboutOpen, openAbout, closeAbout } = useUI();
  const navigate = useNavigate();
  const [tab, setTab] = useState("story");
  const [photoIndex, setPhotoIndex] = useState(null);
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const closePhoto = useCallback(() => setPhotoIndex(null), []);
  const lightboxOpen = photoIndex != null;

  useEffect(() => {
    if (!aboutOpen) return undefined;
    lastFocus.current = document.activeElement;
    document.body.classList.add("lock");
    const t = setTimeout(() => closeRef.current?.focus(), 30);
    return () => {
      clearTimeout(t);
      document.body.classList.remove("lock");
      if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
    };
  }, [aboutOpen]);

  useEffect(() => {
    if (!aboutOpen || lightboxOpen) return undefined;
    function onKey(e) {
      if (e.key === "Escape") { closeAbout(); return; }
      if (e.key === "Tab") {
        const f = Array.from(panelRef.current.querySelectorAll("button, a[href], iframe, video"))
          .filter((x) => !x.disabled && x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aboutOpen, lightboxOpen, closeAbout]);

  function book(crateId) {
    closeAbout();
    navigate("/book", crateId ? { state: { crate: crateId } } : undefined);
  }

  const cover = photos[0]?.src || "/img/hero.jpg";

  return (
    <>
      <button className="about-fab" type="button" aria-haspopup="dialog" onClick={openAbout} hidden={aboutOpen}>
        <img src={cover} alt="" />
        <span>About us</span>
      </button>

      <div className="scrim" hidden={!aboutOpen} onClick={closeAbout} />
      <aside
        className={"about-panel" + (aboutOpen ? " open" : "")}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="aboutPanelTitle"
        aria-hidden={!aboutOpen}
      >
        <div className="about-panel-hero" style={{ backgroundImage: "url(" + cover + ")" }}>
          <button className="icon-btn about-panel-close" ref={closeRef} type="button" aria-label="Close About us" onClick={closeAbout}><Icon name="x" /></button>
          <div className="about-panel-brand">
            <span className="brand-mark"><Icon name="crate" /></span>
            <div>
              <h2 id="aboutPanelTitle">{brand.name}</h2>
              <p>{brand.tagline}</p>
            </div>
          </div>
        </div>

        <div className="about-tabs" role="tablist" aria-label="About sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={"about-tab-" + t.id}
              aria-selected={tab === t.id}
              aria-controls={"about-pane-" + t.id}
              className={tab === t.id ? "on" : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="about-panel-body">
          {tab === "story" && (
            <div role="tabpanel" id="about-pane-story" aria-labelledby="about-tab-story" className="about-pane">
              {brand.story.map((para) => <p key={para}>{para}</p>)}
              <div className="about-stats">
                {brand.stats.map((s) => (
                  <div key={s.label}><b>{s.value}</b><span>{s.label}</span></div>
                ))}
              </div>
              <h3>Our promise</h3>
              <ul className="about-promise">
                {aboutValues.map((v) => <li key={v}><Icon name="check" />{v}</li>)}
              </ul>
              <h3>Where we deliver</h3>
              <p className="about-muted about-where"><Icon name="pin" />Kitchen in {serviceArea}. Daily delivery to {itParks.join(", ")}.</p>
            </div>
          )}

          {tab === "kitchen" && (
            <div role="tabpanel" id="about-pane-kitchen" aria-labelledby="about-tab-kitchen" className="about-pane">
              <p className="about-muted">A look inside our restaurant and kitchen. Tap a photo to enlarge.</p>
              {photos.length ? (
                <ul className="about-gallery">
                  {photos.map((p, i) => (
                    <li key={p.src + i}>
                      <button type="button" className="gallery-item" onClick={() => setPhotoIndex(i)} aria-label={"View photo: " + (p.caption || p.alt || i + 1)}>
                        <img src={p.src} alt={p.alt} loading="lazy" />
                        {p.caption && <span className="gallery-caption">{p.caption}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="about-muted">Photos coming soon.</p>
              )}
              {videos.length > 0 && (
                <div className="about-videos">
                  {videos.map((v, i) => (
                    <figure className="video-card" key={v.src + i}>
                      <VideoEmbed src={v.src} title={v.title} poster={v.poster} />
                      {v.title && <figcaption>{v.title}</figcaption>}
                    </figure>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "menu" && (
            <div role="tabpanel" id="about-pane-menu" aria-labelledby="about-tab-menu" className="about-pane">
              <p className="about-muted">Four nutrition-matched crates, cooked fresh every morning. Jain option available on all of them.</p>
              <ul className="about-serve">
                {crates.map((c) => (
                  <li key={c.id} style={{ "--c": c.color }}>
                    <img src={c.image.src} alt={c.image.alt} loading="lazy" />
                    <div>
                      <b>{c.name}</b>
                      <span>{c.tag} · {c.stats[0].value}</span>
                      <span className="about-serve-price">{money(c.price)} <small>per crate</small></span>
                    </div>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => book(c.id)}>Book</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="about-panel-foot">
          <button type="button" className="btn btn-solid" onClick={() => book()}>Book your crate</button>
          <WaLink className="btn btn-wa" text="Hi Diet Crate, I would like to know more about your meals."><Icon name="chat" />WhatsApp</WaLink>
        </div>
      </aside>

      {aboutOpen && <Lightbox photos={photos} index={photoIndex} onClose={closePhoto} onIndex={setPhotoIndex} />}
    </>
  );
}
