import type { Metadata } from "next";
import { submitInquiry } from "@/app/actions";
import { BackendUnavailable } from "@/components/backend-unavailable";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const params = await searchParams;
  const backendAvailable = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    <div className="page-wrap">
      <section className="contact-layout">
        <div className="contact-intro"><span className="eyebrow">LET’S MAKE SOMETHING THAT FEELS RIGHT</span><h1>We’d love to<br /><em>hear from you.</em></h1><p>Questions, team orders, a half-formed idea? Tell us a little about it and our team will be in touch.</p><div className="contact-details"><span className="eyebrow">SAY HELLO</span><span>Share a few details in the form and we’ll take it from there.</span><span>Your message goes directly to the Nexora team.</span></div></div>
        {backendAvailable ? <form className="contact-form" action={submitInquiry}>
          <h2>Start a conversation.</h2><p>We’ll take it from there.</p>
          {params.sent === "1" && <div className="notice success" role="status">Thank you. Your message has been sent to our team.</div>}
          {params.error === "invalid" && <div className="notice error" role="alert">Please complete the required fields and include a little more detail.</div>}
          <label>Your name<input name="name" autoComplete="name" maxLength={100} required /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label>Phone <span className="optional">(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
          <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <label>What can we help with?<input name="subject" maxLength={120} required /></label>
          <label>Your message<textarea name="message" rows={4} maxLength={3000} minLength={10} required /></label>
          <button className="button form-button" type="submit">Send your message <span aria-hidden="true">↗</span></button>
          <span className="form-note">Your details are only used to respond to your message.</span>
        </form> : <BackendUnavailable feature="The contact form" />}
      </section>
    </div>
  );
}
