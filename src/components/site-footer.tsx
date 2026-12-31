import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link className="brand footer-brand" href="/"><span className="brand-mark">N</span><span>NEXORA<span className="brand-sub">DIGITAL TECHNOLOGY</span></span></Link>
          <p>Make every introduction unforgettable.</p>
        </div>
        <div className="footer-links"><strong>Explore</strong><Link href="/services">Our services</Link><Link href="/pricing">Pricing &amp; process</Link><Link href="/design">Card studio</Link></div>
        <div className="footer-links"><strong>Get in touch</strong><Link href="/contact">Send us a message</Link><span>Tell us what you have in mind.</span></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Nexora Digital Technology</span><span>Thoughtfully made. Proudly yours.</span></div>
    </footer>
  );
}
