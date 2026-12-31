import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Pricing & ordering" };

const steps = [
  ["01", "Design your card", "Choose a template, customize the front and back, and pick your finish."],
  ["02", "Send your request", "Tell us the quantity and anything else we should know. No payment is taken online."],
  ["03", "Review your quote", "Our team will confirm pricing, production details and delivery with you before work begins."],
  ["04", "Approve & receive", "Once you approve the final proof and quote, we’ll prepare your cards and keep you updated."],
];

export default function PricingPage() {
  return (
    <div className="page-wrap">
      <section className="page-hero pricing-hero"><span className="eyebrow">CLEAR FROM THE FIRST STEP</span><h1>A good design.<br /><em>A clear next step.</em></h1><p>Every card is made to order, so your quote reflects your design, finish and quantity. We confirm everything with you before production begins.</p><Link className="button" href="/design">Create a card design <span aria-hidden="true">↗</span></Link></section>
      <section className="price-note"><div className="price-symbol">◈</div><div><span className="eyebrow">MADE AROUND YOUR ORDER</span><h2>Your card, your quantity, your quote.</h2><p>Pricing varies with card type, finish, quantity and delivery. Send a design request and we’ll get back to you with a clear quote — no surprises, and no payment until you approve.</p></div><Link className="text-link" href="/contact">Ask us anything <span aria-hidden="true">→</span></Link></section>
      <section className="section order-section"><div className="section-heading"><div><span className="eyebrow">FROM IDEA TO IN HAND</span><h2>Here’s how it <em>works.</em></h2></div></div><div className="order-steps">{steps.map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
      <section className="faq-panel"><div><span className="eyebrow">GOOD TO KNOW</span><h2>A few things<br /><em>worth knowing.</em></h2></div><div className="faq-list"><details><summary>Do I have to pay to submit a request?</summary><p>No. Your request lets our team understand what you need. We’ll confirm the price and details before you approve production or make a payment.</p></details><details><summary>Can I order for a team or organization?</summary><p>Absolutely. Include the quantity and any special requirements in your request, or contact us for help coordinating multiple designs.</p></details><details><summary>Can I make changes after submitting?</summary><p>Yes. We’ll confirm the proof with you before production. You can request adjustments during that review.</p></details></div></section>
    </div>
  );
}
