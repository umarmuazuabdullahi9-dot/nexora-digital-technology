import type { Metadata } from "next";
import Link from "next/link";
import { signIn, signUp } from "@/app/actions";
import { BackendUnavailable } from "@/components/backend-unavailable";

export const metadata: Metadata = { title: "Your Nexora account" };
export const dynamic = "force-dynamic";

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const errorCode = Array.isArray(params.error) ? params.error[0] : params.error;
  const errors: Record<string, string> = {
    credentials: "Enter your email and password to continue.",
    signin: "We couldn’t sign you in with those details. Check them and try again.",
    signup: "We couldn’t create your account. Use a valid email and a password with at least 10 characters.",
    confirmation: "That confirmation link is invalid or has expired. Request a new link or sign in again.",
  };
  return (
    <div className="account-page page-wrap">
      <div className="account-aside"><span className="eyebrow">YOUR NEXORA, ALL IN ONE PLACE</span><h1>A thoughtful<br />first impression<br /><em>starts here.</em></h1><p>Save your designs, send an order request and follow every next step — all in one place.</p><Link className="text-link" href="/design">Explore the card studio <span aria-hidden="true">→</span></Link><div className="account-aside-mark">✳</div></div>
      {!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? <BackendUnavailable feature="Customer sign-in" /> : <div className="auth-panels">
        {params.created === "1" && <div className="notice success" role="status">Your account is ready. If email confirmation is enabled, check your inbox before signing in.</div>}
        {errorCode && <div className="notice error" role="alert">{errors[errorCode] ?? "Something went wrong. Please try again."}</div>}
        <form className="auth-card" action={signIn}><span className="eyebrow">WELCOME BACK</span><h2>Sign in</h2><p>Pick up where you left off.</p><label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label><label>Password<input name="password" type="password" autoComplete="current-password" maxLength={128} required /></label><button className="button form-button" type="submit">Sign in <span aria-hidden="true">↗</span></button></form>
        <form className="auth-card create-account" action={signUp}><span className="eyebrow">NEW TO NEXORA?</span><h2>Create your account</h2><p>It only takes a moment to get started.</p><label>Your name<input name="full_name" autoComplete="name" maxLength={100} required /></label><label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label><label>Create a password<input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required /><small>Use at least 10 characters.</small></label><button className="button button-outline form-button" type="submit">Create account <span aria-hidden="true">↗</span></button></form>
      </div>}
    </div>
  );
}
