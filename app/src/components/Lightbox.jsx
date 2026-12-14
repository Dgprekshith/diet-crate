import { useEffect, useRef } from "react";
import Icon from "./Icon.jsx";

/* Full-screen photo viewer with prev/next, keyboard (Esc, arrows) and click-outside to close. */
export default function Lightbox({ photos, index, onClose, onIndex }) {
  const closeRef = useRef(null);
  const open = index != null;
  const n = photos.length;

  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevFocus = document.activeElement;
    document.body.classList.add("lock");
    closeRef.current?.focus();
    return () => {
      document.body.classList.remove("lock");
      if (prevFocus && prevFocus.focus) prevFocus.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onIndex((index - 1 + n) % n);
      else if (e.key === "ArrowRight") onIndex((index + 1) % n);
      else if (e.key === "Tab") {
        const f = Array.from(dialogRef.current.querySelectorAll("button"));
        const first = f[0], last = f[f.length - 1];
        if (!dialogRef.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, index, n, onClose, onIndex]);

  if (!open) return null;
  const p = photos[index];

  return (
    <div className="lightbox" ref={dialogRef} role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button className="lightbox-btn lightbox-close" ref={closeRef} type="button" aria-label="Close" onClick={onClose}><Icon name="x" /></button>
      {n > 1 && <button className="lightbox-btn lightbox-prev" type="button" aria-label="Previous photo" onClick={() => onIndex((index - 1 + n) % n)}><Icon name="chevronLeft" /></button>}
      <figure className="lightbox-figure">
        <img src={p.src} alt={p.alt} />
        <figcaption>{p.caption && <span>{p.caption}</span>}<span className="lightbox-count">{index + 1} / {n}</span></figcaption>
      </figure>
      {n > 1 && <button className="lightbox-btn lightbox-next" type="button" aria-label="Next photo" onClick={() => onIndex((index + 1) % n)}><Icon name="chevronRight" /></button>}
    </div>
  );
}
