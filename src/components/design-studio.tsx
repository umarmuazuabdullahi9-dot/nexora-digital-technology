"use client";

import { useMemo, useState } from "react";
import { placeOrder } from "@/app/actions";

type Template = {
  id: string;
  name: string;
  category: string;
  design: { finish?: string; accent?: string; style?: string };
};

const finishes = [
  { id: "classic", label: "Classic", note: "Crisp, timeless white", tone: "#f6f3ec", text: "#1f2927", accent: "#b38b50" },
  { id: "matte-black", label: "Matte black", note: "Quiet confidence", tone: "#202523", text: "#f5f2eb", accent: "#d2ab6e" },
  { id: "white-gold", label: "White & gold", note: "A refined detail", tone: "#f7f5ef", text: "#29302d", accent: "#b58a46" },
];

const accents = [
  { id: "gold", label: "Warm gold", color: "#b38b50" },
  { id: "sage", label: "Soft sage", color: "#718779" },
  { id: "ocean", label: "Deep ocean", color: "#5e788a" },
];

const layouts = [
  { id: "classic", label: "Classic", note: "A timeless, left-aligned layout" },
  { id: "editorial", label: "Editorial", note: "A considered, structured look" },
  { id: "minimal", label: "Centered", note: "A calm, centered composition" },
];

export function DesignStudio({ templates, signedIn, previewMode = false, error }: { templates: Template[]; signedIn: boolean; previewMode?: boolean; error?: string }) {
  const [selected, setSelected] = useState(templates[0]?.id ?? "");
  const [finish, setFinish] = useState("classic");
  const [accent, setAccent] = useState("gold");
  const [layout, setLayout] = useState(() => {
    const initialStyle = templates[0]?.design.style;
    return initialStyle === "editorial" || initialStyle === "minimal" ? initialStyle : "classic";
  });
  const [side, setSide] = useState<"front" | "back">("front");
  const [details, setDetails] = useState({
    name: "",
    title: "",
    organization: "",
    email: "",
    website: "",
    tagline: "",
    identifier: "",
  });
  const template = templates.find((item) => item.id === selected);
  const selectedFinish = finishes.find((item) => item.id === finish) ?? finishes[0];
  const selectedAccent = accents.find((item) => item.id === accent) ?? accents[0];
  const savedDesign = useMemo(
    () => JSON.stringify({ template_id: selected, finish, accent, layout, details }),
    [selected, finish, accent, layout, details],
  );

  function updateDetail(key: keyof typeof details, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="studio-page page-wrap">
      <section className="studio-page-heading"><div><span className="eyebrow">YOUR IDEA, YOUR WAY</span><h1>Make it <em>yours.</em></h1><p>Choose your starting point, then make the details your own. Your preview updates as you go.</p></div><span className="studio-step">01 <i /> 02 <i /> 03</span></section>
      {previewMode && <div className="preview-mode-notice"><span className="status-dot" /><span><strong>Design preview</strong> · Explore layouts and finishes. Changes appear only in this preview and cannot be saved or ordered until the account and database are connected.</span></div>}
      {error && <div className="notice error" role="alert">{error}</div>}
      {templates.length === 0 ? (
        <div className="empty-state"><h2>Templates are on their way.</h2><p>Our team is preparing the first designs. Please check back soon or <a href="/contact">get in touch</a>.</p></div>
      ) : (
        <form className="studio-layout" action={placeOrder} onSubmit={(event) => { if (!signedIn) event.preventDefault(); }}>
          <div className="studio-controls">
            <section className="editor-group"><div className="editor-title"><span>01</span><div><h2>Choose a template</h2><p>A starting point, not a box.</p></div></div><div className="template-options">{templates.map((item, index) => <button type="button" key={item.id} className={`template-option ${selected === item.id ? "is-selected" : ""}`} onClick={() => setSelected(item.id)} aria-pressed={selected === item.id}><span className={`template-sample template-sample-${index % 3}`}><b>N.</b><i>✳</i></span><span>{item.name}</span><small>{item.category === "business" ? "Business card" : "Identity card"}</small></button>)}</div></section>
            <section className="editor-group"><div className="editor-title"><span>02</span><div><h2>Find your layout</h2><p>Pick the composition that feels right.</p></div></div><div className="layout-options">{layouts.map((item) => <button type="button" key={item.id} className={`layout-option ${layout === item.id ? "is-selected" : ""}`} onClick={() => setLayout(item.id)} aria-pressed={layout === item.id}><span className={`layout-mini layout-mini-${item.id}`} aria-hidden="true"><i /><i /><i /></span><span><b>{item.label}</b><small>{item.note}</small></span><span className="layout-check" aria-hidden="true">{layout === item.id ? "✓" : ""}</span></button>)}</div><div className="accent-picker"><span className="accent-label">Accent detail</span><div role="group" aria-label="Card accent color">{accents.map((item) => <button type="button" key={item.id} className={`accent-option ${accent === item.id ? "is-selected" : ""}`} onClick={() => setAccent(item.id)} aria-label={item.label} aria-pressed={accent === item.id}><span style={{ backgroundColor: item.color }} /></button>)}</div><span className="accent-name">{selectedAccent.label}</span></div></section>
            <section className="editor-group"><div className="editor-title"><span>03</span><div><h2>Add your details</h2><p>Keep it personal. Edit each side in the preview.</p></div></div><div className="editor-fields"><label>Name<input value={details.name} onChange={(event) => updateDetail("name", event.target.value)} maxLength={70} placeholder="Your name" /></label><label>Role or title<input value={details.title} onChange={(event) => updateDetail("title", event.target.value)} maxLength={80} placeholder="Your role" /></label><label>Organization<input value={details.organization} onChange={(event) => updateDetail("organization", event.target.value)} maxLength={80} placeholder="Company or organization" /></label><label>ID or member number<input value={details.identifier} onChange={(event) => updateDetail("identifier", event.target.value)} maxLength={40} placeholder="Optional" /></label><label>Email<input type="email" value={details.email} onChange={(event) => updateDetail("email", event.target.value)} maxLength={120} placeholder="you@example.com" /></label><label>Website<input value={details.website} onChange={(event) => updateDetail("website", event.target.value)} maxLength={120} placeholder="yourwebsite.com" /></label><label>Short message<input value={details.tagline} onChange={(event) => updateDetail("tagline", event.target.value)} maxLength={100} placeholder="A few words about you" /></label></div></section>
            <section className="editor-group"><div className="editor-title"><span>04</span><div><h2>Choose a finish</h2><p>Premium options for your first impression.</p></div></div><div className="finish-options">{finishes.map((item) => <button type="button" key={item.id} className={`finish-option ${finish === item.id ? "is-selected" : ""}`} onClick={() => setFinish(item.id)} aria-pressed={finish === item.id}><span className={`finish-swatch swatch-${item.id}`} /><span><b>{item.label}</b><small>{item.note}</small></span><i aria-hidden="true">{finish === item.id ? "✓" : ""}</i></button>)}</div></section>
            <section className="editor-group quantity-group"><div className="editor-title"><span>05</span><div><h2>How many do you need?</h2><p>We’ll confirm the quote before production.</p></div></div><label>Quantity<input type="number" name="quantity" min="1" max="5000" defaultValue="50" required /></label><label>Anything else?<textarea name="notes" rows={3} maxLength={1000} placeholder="Tell us about your requirements, delivery, or anything else..." /></label></section>
          </div>
          <aside className="preview-panel">
            <div className="preview-heading"><span className="eyebrow">LIVE PREVIEW</span><span>PREVIEW ONLY</span></div>
            <div className="card-side-switch" role="group" aria-label="Preview card side"><button type="button" onClick={() => setSide("front")} aria-pressed={side === "front"}>Front</button><button type="button" onClick={() => setSide("back")} aria-pressed={side === "back"}>Back</button></div>
            <div className={`live-card finish-${finish} layout-${layout}`} style={{ backgroundColor: selectedFinish.tone, color: selectedFinish.text, borderColor: selectedAccent.color }}>
              <div className="live-card-head"><span className="live-card-logo" style={{ color: selectedAccent.color }}>N.</span><span>NEXORA / 01</span></div>
              {side === "front" ? <div className="live-front"><span className="live-card-org">{details.organization || template?.name || "YOUR ORGANIZATION"}</span><strong>{details.name || "Your name"}</strong><span className="live-card-title">{details.title || "YOUR ROLE"}</span>{details.identifier && <span className="live-card-title">ID · {details.identifier}</span>}</div> : <div className="live-back"><span className="live-card-spark" style={{ color: selectedAccent.color }}>✳</span><strong>{details.tagline || "A little more you."}</strong><span>{details.email || "you@example.com"}</span><span>{details.website || "yourwebsite.com"}</span><span className="qr-placeholder" aria-label="QR code placeholder">N<br />↗</span></div>}
              <div className="live-card-foot"><span>{template?.name || "NEXORA STUDIO"}</span><span>✳</span></div>
            </div>
            <div className="preview-caption"><span className="status-dot" /> {side === "front" ? "FRONT SIDE" : "BACK SIDE"} · {selectedFinish.label.toUpperCase()}</div>
            {!signedIn ? <div className="sign-in-note"><p>{previewMode ? "This is an interactive design preview. Nothing is sent or saved." : "Sign in or create an account to save your design and submit your order request."}</p>{!previewMode && <a className="button form-button" href="/sign-in">Continue to sign in <span aria-hidden="true">↗</span></a>}</div> : <><input type="hidden" name="design" value={savedDesign} /><input type="hidden" name="material" value={finish} /><button className="button form-button order-button" type="submit">Submit order request <span aria-hidden="true">↗</span></button><span className="form-note">No payment now. We’ll confirm your quote first.</span></>}
          </aside>
        </form>
      )}
    </div>
  );
}
