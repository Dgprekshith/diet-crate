import { useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { crates, enquiryTypes, itParks } from "../data/catalog.js";
import { buildEnquiryMessage, waHref } from "../lib/whatsapp.js";
import { track } from "../lib/analytics.js";
import { useUI } from "../context/UIContext.jsx";

/* Builds a WhatsApp message; nothing is sent from the page. */
export default function EnquiryForm() {
  const { enquiryType, setEnquiryType } = useUI();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [crate, setCrate] = useState("Not sure yet");
  const [message, setMessage] = useState("");
  const [nameErr, setNameErr] = useState("");
  const [sentMsg, setSentMsg] = useState("");
  const [copyLabel, setCopyLabel] = useState("Copy message");
  const nameRef = useRef(null);
  const sentRef = useRef(null);
  const textRef = useRef(null);

  function onSubmit(e) {
    e.preventDefault();
    const n = name.trim();
    if (!n) {
      setNameErr("Enter your name so we know who to reply to.");
      nameRef.current.focus();
      return;
    }
    setNameErr("");
    const msg = buildEnquiryMessage({ type: enquiryType, name: n, company: company.trim(), crate, message: message.trim() });
    setSentMsg(msg);
    requestAnimationFrame(() => sentRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    track("enquiry_prepared", { interest: enquiryType });
  }

  function copy() {
    const done = (t) => { setCopyLabel(t); setTimeout(() => setCopyLabel("Copy message"), 2000); };
    const fallback = () => {
      const r = document.createRange();
      r.selectNodeContents(textRef.current);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      done("Selected. Press Ctrl+C");
    };
    try { navigator.clipboard.writeText(sentMsg).then(() => done("Copied"), fallback); } catch { fallback(); }
  }

  return (
    <section className="section tint" id="contact">
      <div className="container contact">
        <div>
          <p className="eyebrow">Contact &amp; enquiry</p>
          <h2>Book a free tasting or <em>ask us anything</em></h2>
          <p className="contact-lead">Fill in the form and we will prepare a WhatsApp message for you. You review it and send it yourself.</p>
          <ul className="contact-list">
            <li><Icon name="pin" /><span>Serving IT Parks across Bangalore</span></li>
            <li><Icon name="utensils" /><span>Free tasting for individuals and teams</span></li>
          </ul>
        </div>

        <form id="enquiry" noValidate onSubmit={onSubmit}>
          <label htmlFor="f-type">I am interested in
            <select id="f-type" value={enquiryType} onChange={(e) => setEnquiryType(e.target.value)}>
              {enquiryTypes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <div className="row2">
            <label htmlFor="f-name">Your name
              <input
                id="f-name"
                ref={nameRef}
                autoComplete="name"
                aria-describedby="e-name"
                required
                value={name}
                onChange={(e) => { setName(e.target.value); setNameErr(""); }}
              />
              <span className="err" id="e-name" hidden={!nameErr}>{nameErr}</span>
            </label>
            <label htmlFor="f-company">Company or IT Park
              <select id="f-company" value={company} onChange={(e) => setCompany(e.target.value)}>
                <option value="">Select your building</option>
                {itParks.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
          </div>
          <label htmlFor="f-crate">Preferred crate
            <select id="f-crate" value={crate} onChange={(e) => setCrate(e.target.value)}>
              <option>Not sure yet</option>
              {crates.map((c) => <option key={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label htmlFor="f-msg">Message
            <textarea id="f-msg" placeholder="Office location, number of people, preferred start date" value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          <button className="btn btn-solid btn-block" type="submit">Prepare my WhatsApp message</button>

          <div className="sent" id="sent" ref={sentRef} hidden={!sentMsg}>
            <p><b>Your message is ready.</b> Nothing has been sent yet. Open WhatsApp to send it.</p>
            <pre id="sentText" ref={textRef}>{sentMsg}</pre>
            <div className="cta-row">
              <a
                className="btn btn-wa"
                id="sentLink"
                href={sentMsg ? waHref(sentMsg) : "https://wa.me/"}
                target="_blank"
                rel="noopener"
                onClick={(e) => track("whatsapp_click", { link_text: (e.currentTarget.textContent || "").trim().slice(0, 40) })}
              >
                <Icon name="chat" />Open WhatsApp
              </a>
              <button className="btn btn-outline" type="button" id="copyMsg" onClick={copy}>{copyLabel}</button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
