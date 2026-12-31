import Link from "next/link";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { signOut } from "@/app/actions";

const links = [
  ["Services", "/services"],
  ["How it works", "/pricing"],
  ["Contact", "/contact"],
] as const;

export async function SiteHeader() {
  await cookies();
  const user = await getCurrentUser();
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link className="brand" href="/" aria-label="Nexora home">
          <span className="brand-mark">N</span>
          <span>NEXORA<span className="brand-sub">DIGITAL TECHNOLOGY</span></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
          <Link href="/design">Card studio</Link>
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <Link className="nav-signin" href="/dashboard">My account</Link>
              <form action={signOut}><button className="button button-small button-outline" type="submit">Sign out</button></form>
            </>
          ) : (
            <>
              <Link className="nav-signin" href="/sign-in">Sign in</Link>
              <Link className="button button-small" href="/design">Create your card <span aria-hidden="true">↗</span></Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
