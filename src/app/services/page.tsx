import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <div className="page-wrap">
      <section className="page-hero"><span className="eyebrow">MADE FOR THE WAY YOU SHOW UP</span><h1>Identity that<br /><em>stays with them.</em></h1><p>From personal introductions to the people who make your organization, we bring a little more intention to every card.</p></section>
      <section className="service-list">
        <article><span className="service-index">01</span><div><span className="eyebrow">FOR YOUR PEOPLE</span><h2>Custom ID cards</h2><p>Thoughtful employee, student, membership and event cards that balance recognition, readability and your organization’s identity. Add a photo, role, ID number, QR code or the details your people need.</p><Link className="text-link" href="/design">Explore card design <span aria-hidden="true">→</span></Link></div><div className="service-mark">✳</div></article>
        <article><span className="service-index">02</span><div><span className="eyebrow">FOR YOUR NEXT HELLO</span><h2>Digital business cards</h2><p>Share your details in a tap. A digital card brings your contact information, links and social profiles together in a polished, easy-to-share identity.</p><Link className="text-link" href="/design">Start your design <span aria-hidden="true">→</span></Link></div><div className="service-mark service-mark-dark">⌁</div></article>
        <article><span className="service-index">03</span><div><span className="eyebrow">FOR A LITTLE EXTRA PRESENCE</span><h2>Premium finishes</h2><p>Make the material part of the message. Choose a clean classic, confident matte black, or a refined white-and-gold finish. We’ll confirm your final production details with you.</p><Link className="text-link" href="/pricing">See how ordering works <span aria-hidden="true">→</span></Link></div><div className="service-mark service-mark-gold">◈</div></article>
      </section>
      <section className="band-cta"><div><span className="eyebrow">A LITTLE MORE YOU</span><h2>Make your first impression<br />feel like <em>you.</em></h2></div><Link className="button" href="/design">Open the card studio <span aria-hidden="true">↗</span></Link></section>
    </div>
  );
}
