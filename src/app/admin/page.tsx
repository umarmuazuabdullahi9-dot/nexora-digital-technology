import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import {
  createTemplate,
  signOut,
  toggleTemplate,
  updateCustomerRole,
  updateInquiryStatus,
  updateOrderStatus,
  updateWebsiteContent,
} from "@/app/actions";

export const metadata: Metadata = { title: "Admin dashboard" };
export const dynamic = "force-dynamic";

const orderStatuses = ["pending", "in_review", "approved", "printing", "shipped", "completed", "cancelled"];
const inquiryStatuses = ["new", "in_progress", "resolved"];

export default async function AdminPage() {
  const { supabase, user } = await requireAdmin();
  const [ordersResult, inquiriesResult, profilesResult, templatesResult, contentResult] = await Promise.all([
    supabase.from("orders").select("id,user_id,status,material,quantity,created_at,notes").order("created_at", { ascending: false }).limit(100),
    supabase.from("inquiries").select("id,name,email,subject,message,status,created_at").order("created_at", { ascending: false }).limit(100),
    supabase.from("profiles").select("id,email,full_name,role,created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("templates").select("id,name,category,active,created_at").order("created_at", { ascending: false }),
    supabase.from("site_content").select("key,value").in("key", ["hero_title", "hero_emphasis", "hero_subtitle"]),
  ]);
  const failure = [ordersResult.error, inquiriesResult.error, profilesResult.error, templatesResult.error, contentResult.error].find(Boolean);
  if (failure) throw new Error(`Unable to load admin dashboard: ${failure.message}`);
  const orders = ordersResult.data ?? [];
  const inquiries = inquiriesResult.data ?? [];
  const profiles = profilesResult.data ?? [];
  const templates = templatesResult.data ?? [];
  const content = Object.fromEntries((contentResult.data ?? []).map(({ key, value }) => [key, value]));

  return (
    <div className="admin-page page-wrap">
      <div className="admin-heading"><div><span className="eyebrow">NEXORA / OPERATIONS</span><h1>Admin <em>dashboard.</em></h1><p>Manage orders, customer accounts, design templates and published website copy.</p></div><form action={signOut}><button className="button button-outline button-small" type="submit">Sign out</button></form></div>
      <nav className="admin-nav" aria-label="Admin sections"><a href="#orders">Orders <span>{orders.length}</span></a><a href="#inquiries">Inquiries <span>{inquiries.length}</span></a><a href="#customers">Customers <span>{profiles.length}</span></a><a href="#templates">Templates <span>{templates.length}</span></a><a href="#content">Website content</a></nav>

      <section className="admin-section" id="orders"><div className="admin-section-heading"><div><span className="eyebrow">CUSTOMER REQUESTS</span><h2>Orders</h2></div><span className="count-pill">{orders.length}</span></div>{orders.length === 0 ? <p className="admin-empty">No order requests yet.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Details</th><th>Submitted</th><th>Status</th></tr></thead><tbody>{orders.map((order) => { const profile = profiles.find((item) => item.id === order.user_id); return <tr key={order.id}><td><code>{order.id.slice(0, 8)}</code></td><td>{profile?.full_name || profile?.email || order.user_id.slice(0, 8)}</td><td>{order.quantity} cards · {order.material.replace("-", " ")}{order.notes && <small>{order.notes}</small>}</td><td>{new Date(order.created_at).toLocaleDateString("en", { dateStyle: "medium" })}</td><td><form action={updateOrderStatus} className="inline-update"><input type="hidden" name="order_id" value={order.id} /><select name="status" defaultValue={order.status} aria-label={`Update order ${order.id} status`}>{orderStatuses.map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</select><button type="submit" className="mini-submit">Save</button></form></td></tr>; })}</tbody></table></div>}</section>

      <section className="admin-section" id="inquiries"><div className="admin-section-heading"><div><span className="eyebrow">A REAL PERSON WILL REPLY</span><h2>Inquiries</h2></div><span className="count-pill">{inquiries.length}</span></div>{inquiries.length === 0 ? <p className="admin-empty">No inquiries yet.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>From</th><th>Message</th><th>Received</th><th>Status</th></tr></thead><tbody>{inquiries.map((inquiry) => <tr key={inquiry.id}><td><strong>{inquiry.name}</strong><a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></td><td><strong>{inquiry.subject}</strong><small>{inquiry.message}</small></td><td>{new Date(inquiry.created_at).toLocaleDateString("en", { dateStyle: "medium" })}</td><td><form action={updateInquiryStatus} className="inline-update"><input type="hidden" name="inquiry_id" value={inquiry.id} /><select name="status" defaultValue={inquiry.status} aria-label={`Update inquiry ${inquiry.id} status`}>{inquiryStatuses.map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}</select><button type="submit" className="mini-submit">Save</button></form></td></tr>)}</tbody></table></div>}</section>

      <section className="admin-section" id="customers"><div className="admin-section-heading"><div><span className="eyebrow">ACCOUNT ACCESS</span><h2>Customers</h2></div><span className="count-pill">{profiles.length}</span></div>{profiles.length === 0 ? <p className="admin-empty">No registered accounts yet.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Joined</th><th>Role</th></tr></thead><tbody>{profiles.map((profile) => <tr key={profile.id}><td><strong>{profile.full_name || "Nexora customer"}</strong><a href={`mailto:${profile.email}`}>{profile.email}</a></td><td>{new Date(profile.created_at).toLocaleDateString("en", { dateStyle: "medium" })}</td><td><form action={updateCustomerRole} className="inline-update"><input type="hidden" name="customer_id" value={profile.id} /><select name="role" defaultValue={profile.role} aria-label={`Update ${profile.email} role`}>{["customer", "admin"].map((role) => <option key={role} value={role}>{role}</option>)}</select>{profile.id !== user.id && <button type="submit" className="mini-submit">Save</button>}</form></td></tr>)}</tbody></table></div>}</section>

      <section className="admin-section admin-management-grid" id="templates"><div><div className="admin-section-heading"><div><span className="eyebrow">DESIGN STUDIO</span><h2>Templates</h2></div><span className="count-pill">{templates.length}</span></div><div className="template-admin-list">{templates.map((template) => <div className="template-admin-row" key={template.id}><div><strong>{template.name}</strong><span>{template.category} · {template.active ? "Published" : "Hidden"}</span></div><form action={toggleTemplate}><input type="hidden" name="template_id" value={template.id} /><input type="hidden" name="active" value={String(!template.active)} /><button className="mini-submit" type="submit">{template.active ? "Hide" : "Publish"}</button></form></div>)}</div><form className="admin-create-form" action={createTemplate}><h3>Add a template</h3><label>Template name<input name="name" maxLength={80} required /></label><label>Description<input name="description" maxLength={240} required /></label><label>Type<select name="category"><option value="identity">Identity card</option><option value="business">Business card</option></select></label><label>Design data (JSON)<textarea name="design" defaultValue={'{"style":"classic","accent":"#b38b50"}'} rows={3} maxLength={4000} required /></label><button type="submit" className="button button-small">Add template</button></form></div>
        <div className="admin-content-editor" id="content"><div className="admin-section-heading"><div><span className="eyebrow">PUBLIC HOMEPAGE</span><h2>Website content</h2></div></div><p>Update the homepage headline and supporting text. Changes publish immediately.</p>{[["hero_title", "Headline"], ["hero_emphasis", "Emphasis"], ["hero_subtitle", "Supporting text"]].map(([key, label]) => <form action={updateWebsiteContent} className="content-field" key={key}><input type="hidden" name="key" value={key} /><label>{label}<textarea name="value" defaultValue={content[key] ?? (key === "hero_title" ? "Make every introduction" : key === "hero_emphasis" ? "count." : "Your card says a lot before you do. Create an identity people remember — crafted with care, made to feel like you.")} rows={key === "hero_subtitle" ? 3 : 2} maxLength={2000} required /></label><button type="submit" className="mini-submit">Publish</button></form>)}</div></section>
    </div>
  );
}
