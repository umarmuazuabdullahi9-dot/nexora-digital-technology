import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";

export const metadata: Metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  pending: "Received", in_review: "In review", approved: "Approved",
  printing: "In production", shipped: "Shipped", completed: "Completed", cancelled: "Cancelled",
};

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const user = await requireUser();
  const params = await searchParams;
  const supabase = await createClient();
  const [{ data: profile, error: profileError }, { data: orders, error: ordersError }] = await Promise.all([
    supabase.from("profiles").select("full_name,role").eq("id", user.id).single(),
    supabase.from("orders").select("id,status,material,quantity,created_at").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);
  if (profileError) throw new Error(`Unable to load your profile: ${profileError.message}`);
  if (ordersError) throw new Error(`Unable to load your orders: ${ordersError.message}`);
  return (
    <div className="dashboard-page page-wrap">
      <div className="dashboard-welcome"><div><span className="eyebrow">YOUR NEXORA ACCOUNT</span><h1>Good to see you, <em>{profile.full_name || "there"}.</em></h1><p>Your designs, order requests and everything in between.</p></div><form action={signOut}><button className="button button-outline button-small" type="submit">Sign out</button></form></div>
      {params.order && <div className="notice success" role="status">Your order request has been received. Reference: {params.order}</div>}
      <div className="dashboard-columns"><section className="dashboard-card orders-card"><div className="dashboard-card-head"><div><span className="eyebrow">YOUR ORDERS</span><h2>Order requests</h2></div><span className="count-pill">{orders.length}</span></div>{orders.length ? <div className="order-list">{orders.map((order) => <article className="order-row" key={order.id}><div><strong>Card order · {order.quantity} cards</strong><span>{new Date(order.created_at).toLocaleDateString("en", { dateStyle: "medium" })} · {order.material.replace("-", " ")}</span><small>Reference {order.id.slice(0, 8).toUpperCase()}</small></div><span className={`order-status status-${order.status}`}>{statusLabels[order.status] ?? order.status}</span></article>)}</div> : <div className="empty-state"><div className="empty-icon">◈</div><h3>Your next introduction starts here.</h3><p>Your submitted card orders and their progress will show up here.</p><a className="button" href="/design">Create a card design <span aria-hidden="true">↗</span></a></div>}</section>
      <aside className="dashboard-side"><section className="dashboard-card"><span className="eyebrow">READY WHEN YOU ARE</span><h2>Your idea<br /><em>looks good on you.</em></h2><p>Create a new card design or send a quick question to our team.</p><a className="button form-button" href="/design">Open the studio <span aria-hidden="true">↗</span></a><a className="text-link" href="/contact">Talk to our team <span aria-hidden="true">→</span></a></section><section className="dashboard-card profile-card"><span className="eyebrow">ACCOUNT DETAILS</span><p><strong>{profile.full_name || "Nexora customer"}</strong><span>{user.email}</span></p><span className="account-role">{profile.role === "admin" ? "Administrator" : "Customer account"}</span>{profile.role === "admin" && <a className="text-link" href="/admin">Open admin dashboard <span aria-hidden="true">→</span></a>}</section></aside></div>
    </div>
  );
}
