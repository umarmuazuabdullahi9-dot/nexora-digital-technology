import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const offerings = [
  { number: "01", title: "Custom ID cards", text: "A considered first impression for your people, members and guests.", icon: "✳" },
  { number: "02", title: "Digital business cards", text: "One effortless tap to share your contact details, links and story.", icon: "⌁" },
  { number: "03", title: "Brand-ready design", text: "A card that feels unmistakably yours, from layout to finish.", icon: "◈" },
];

export default async function Home() {
  const copy = {
    hero_title: "Make every introduction",
    hero_emphasis: "count.",
    hero_subtitle: "Your card says a lot before you do. Create an identity people remember — crafted with care, made to feel like you.",
  };
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_content")
      .select("key,value")
      .eq("published", true)
      .in("key", ["hero_title", "hero_emphasis", "hero_subtitle"]);
    if (error) throw new Error(`Unable to load website content: ${error.message}`);
    for (const entry of data ?? []) {
      if (entry.key in copy) copy[entry.key as keyof typeof copy] = entry.value;
    }
  }
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> IDENTITY, BEAUTIFULLY CONSIDERED</div>
          <h1>{copy.hero_title}<br /><em>{copy.hero_emphasis}</em></h1>
          <p className="hero-description">{copy.hero_subtitle}</p>
          <div className="hero-actions"><Link className="button" href="/design">Create your card <span aria-hidden="true">↗</span></Link><Link className="text-link" href="/services">Explore what we do <span aria-hidden="true">→</span></Link></div>
          <div className="hero-note"><span className="avatar-stack"><i>N</i><i>✦</i><i>◈</i></span><span>Thoughtful design. Made for your next chapter.</span></div>
        </div>
        <div className="hero-art" aria-label="Premium Nexora card designs">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="floating-label"><span className="status-dot" /> MADE TO MAKE AN IMPRESSION</div>
          <div className="business-card card-backdrop"><div className="card-flower">✳</div><span className="card-caption">A LITTLE MORE YOU.</span></div>
          <div className="business-card card-feature"><div className="card-topline"><span className="mini-brand">N</span><span>NEXORA / 01</span></div><div className="card-person">Your<br />Name<span className="card-title">YOUR ROLE</span></div><div className="card-bottom"><span>you@example.com</span><span>↗</span></div></div>
          <div className="material-chip"><span className="chip-swatch" />A touch of gold</div>
        </div>
        <div className="hero-bottom"><span>DESIGNED WITH INTENTION</span><span className="scroll-line" /><span>01 — 03</span></div>
      </section>

      <section className="trust-strip"><span>YOUR IDENTITY, REIMAGINED</span><span>Thoughtful by design</span><span>Made for real life</span><span>Yours from the first detail</span></section>

      <section className="section section-services">
        <div className="section-heading"><div><span className="eyebrow">WHAT WE MAKE</span><h2>Small card.<br /><em>Big presence.</em></h2></div><p>From your first hello to the details that stay with you, we make personal identity feel considered, clear and completely your own.</p></div>
        <div className="offering-grid">{offerings.map((item) => <article className="offering-card" key={item.number}><span className="offering-number">{item.number}</span><div className="offering-icon">{item.icon}</div><h3>{item.title}</h3><p>{item.text}</p><Link href="/services" aria-label={`Learn more about ${item.title}`} className="arrow-link">↗</Link></article>)}</div>
      </section>

      <section className="studio-band">
        <div className="studio-preview">
          <div className="preview-card preview-light"><span className="preview-monogram">N.</span><span>IDENTITY, MADE PERSONAL</span><strong>Your name<br />belongs here.</strong><span className="preview-dot">✳</span></div>
          <div className="preview-card preview-dark"><span className="preview-monogram">N.</span><span>GOOD TO MEET YOU</span><strong>Make a<br />lasting mark.</strong><span className="preview-dot">✳</span></div>
        </div>
        <div className="studio-copy"><span className="eyebrow">YOUR IDEA, YOUR WAY</span><h2>Design a card<br />that feels like <em>you.</em></h2><p>Choose a starting point, make the details your own, and see your idea take shape before you order.</p><Link className="button button-light" href="/design">Step into the studio <span aria-hidden="true">↗</span></Link><span className="studio-caption">Katin ku, martabar ku. &nbsp; Your card, your presence.</span></div>
      </section>

      <section className="section process-section">
        <div className="section-heading"><div><span className="eyebrow">A BETTER WAY TO BE REMEMBERED</span><h2>Thoughtful at<br /><em>every step.</em></h2></div><Link className="text-link" href="/pricing">How ordering works <span aria-hidden="true">→</span></Link></div>
        <div className="process-grid"><article><span>01 / MAKE IT YOURS</span><h3>Start with a feeling.</h3><p>Choose a style and personalize the details that make it your identity.</p></article><article><span>02 / SEE IT CLEARLY</span><h3>Preview every side.</h3><p>Take a look at your front and back before your design goes any further.</p></article><article><span>03 / LET US MAKE IT</span><h3>We’ll take it from here.</h3><p>Send your design our way. We’ll confirm the details and make it happen.</p></article></div>
      </section>

      <section className="closing-cta"><span className="eyebrow">A GOOD INTRODUCTION STARTS HERE</span><h2>Ready to make<br />your <em>mark?</em></h2><Link className="button" href="/design">Create your card <span aria-hidden="true">↗</span></Link><span className="cta-flower">✳</span></section>
    </>
  );
}
