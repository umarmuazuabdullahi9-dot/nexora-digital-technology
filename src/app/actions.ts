"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin, requireUser } from "@/lib/auth";

function readString(data: FormData, key: string, maxLength: number) {
  const value = data.get(key);
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function readPassword(data: FormData) {
  const value = data.get("password");
  return typeof value === "string" && value.length <= 128 ? value : "";
}

export async function signIn(formData: FormData) {
  const email = readString(formData, "email", 254).toLowerCase();
  const password = readPassword(formData);
  if (!email || !password) redirect("/sign-in?error=credentials");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/sign-in?error=signin");
  redirect("/dashboard");
}

export async function signUp(formData: FormData) {
  const email = readString(formData, "email", 254).toLowerCase();
  const password = readPassword(formData);
  const name = readString(formData, "full_name", 100);
  if (!email || !password || !name || password.length < 10) {
    redirect("/sign-in?error=signup");
  }

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name },
      ...(siteUrl ? { emailRedirectTo: `${siteUrl}/auth/confirm?next=/dashboard` } : {}),
    },
  });
  if (error) redirect("/sign-in?error=signup");
  redirect("/sign-in?created=1");
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Unable to sign out: ${error.message}`);
  redirect("/");
}

export async function submitInquiry(formData: FormData) {
  if (readString(formData, "website", 200)) redirect("/contact?error=invalid");
  const name = readString(formData, "name", 100);
  const email = readString(formData, "email", 254).toLowerCase();
  const phone = readString(formData, "phone", 40);
  const subject = readString(formData, "subject", 120);
  const message = readString(formData, "message", 3000);

  if (!name || !email || !subject || message.length < 10) {
    redirect("/contact?error=invalid");
  }

  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").insert({
    name,
    email,
    phone: phone || null,
    subject,
    message,
  });
  if (error) throw new Error(`Unable to submit inquiry: ${error.message}`);
  redirect("/contact?sent=1");
}

export async function placeOrder(formData: FormData) {
  const user = await requireUser();
  const designJson = readString(formData, "design", 12000);
  const material = readString(formData, "material", 30);
  const quantity = Number(readString(formData, "quantity", 4));
  const notes = readString(formData, "notes", 1000);

  if (!designJson || !["classic", "matte-black", "white-gold"].includes(material)) {
    redirect("/design?error=invalid");
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 5000) {
    redirect("/design?error=quantity");
  }

  let design: unknown;
  try {
    design = JSON.parse(designJson);
  } catch {
    redirect("/design?error=invalid");
  }

  const serialized = JSON.stringify(design);
  if (serialized.length > 8000 || !design || typeof design !== "object") {
    redirect("/design?error=invalid");
  }
  const record = design as Record<string, unknown>;
  const details = record.details;
  if (
    typeof record.template_id !== "string" ||
    record.finish !== material ||
    !["gold", "sage", "ocean"].includes(String(record.accent)) ||
    !["classic", "editorial", "minimal"].includes(String(record.layout)) ||
    !details ||
    typeof details !== "object" ||
    Array.isArray(details) ||
    Object.keys(details).some((key) => !["name", "title", "organization", "email", "website", "tagline", "identifier"].includes(key)) ||
    Object.values(details).some((value) => typeof value !== "string" || value.length > 120)
  ) {
    redirect("/design?error=invalid");
  }

  const supabase = await createClient();
  const { data: template, error: templateError } = await supabase
    .from("templates")
    .select("id")
    .eq("id", record.template_id)
    .eq("active", true)
    .maybeSingle();
  if (templateError) throw new Error(`Unable to verify selected template: ${templateError.message}`);
  if (!template) redirect("/design?error=template");
  const { data: savedDesign, error: designError } = await supabase
    .from("designs")
    .insert({
      user_id: user.id,
      template_id: record.template_id,
      name: "My custom card",
      design,
    })
    .select("id")
    .single();
  if (designError) throw new Error(`Unable to save design: ${designError.message}`);

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      design_id: savedDesign.id,
      material,
      quantity,
      notes: notes || null,
    })
    .select("id")
    .single();
  if (error) throw new Error(`Unable to place order: ${error.message}`);

  redirect(`/dashboard?order=${encodeURIComponent(order.id)}`);
}

export async function updateOrderStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = readString(formData, "order_id", 80);
  const status = readString(formData, "status", 30);
  if (!id || !["pending", "in_review", "approved", "printing", "shipped", "completed", "cancelled"].includes(status)) {
    throw new Error("Invalid order update.");
  }
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(`Unable to update order: ${error.message}`);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}

export async function createTemplate(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = readString(formData, "name", 80);
  const description = readString(formData, "description", 240);
  const category = readString(formData, "category", 30);
  const designJson = readString(formData, "design", 4000);
  if (!name || !description || !["identity", "business"].includes(category)) {
    throw new Error("Complete all template fields.");
  }
  let design: unknown;
  try {
    design = JSON.parse(designJson);
  } catch {
    throw new Error("Template design must be valid JSON.");
  }
  const { error } = await supabase
    .from("templates")
    .insert({ name, description, category, design, active: true });
  if (error) throw new Error(`Unable to create template: ${error.message}`);
  revalidatePath("/admin");
  revalidatePath("/design");
}

export async function toggleTemplate(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = readString(formData, "template_id", 80);
  const active = readString(formData, "active", 5) === "true";
  if (!id) throw new Error("Template ID is required.");
  const { error } = await supabase.from("templates").update({ active }).eq("id", id);
  if (error) throw new Error(`Unable to update template: ${error.message}`);
  revalidatePath("/admin");
  revalidatePath("/design");
}

export async function updateWebsiteContent(formData: FormData) {
  const { supabase } = await requireAdmin();
  const key = readString(formData, "key", 80);
  const value = readString(formData, "value", 2000);
  if (!key || !value) throw new Error("Content key and value are required.");
  const { error } = await supabase
    .from("site_content")
    .upsert({ key, value, published: true }, { onConflict: "key" });
  if (error) throw new Error(`Unable to update website content: ${error.message}`);
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function updateCustomerRole(formData: FormData) {
  const { user, supabase } = await requireAdmin();
  const customerId = readString(formData, "customer_id", 80);
  const role = readString(formData, "role", 20);
  if (!customerId || !["customer", "admin"].includes(role)) {
    throw new Error("Invalid customer role.");
  }
  if (customerId === user.id && role !== "admin") {
    throw new Error("You cannot remove your own administrator access.");
  }
  const { error } = await supabase.rpc("admin_set_customer_role", {
    target_user_id: customerId,
    new_role: role,
  });
  if (error) throw new Error(`Unable to update customer: ${error.message}`);
  revalidatePath("/admin");
}

export async function updateInquiryStatus(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = readString(formData, "inquiry_id", 80);
  const status = readString(formData, "status", 20);
  if (!id || !["new", "in_progress", "resolved"].includes(status)) {
    throw new Error("Invalid inquiry update.");
  }
  const { error } = await supabase.from("inquiries").update({ status }).eq("id", id);
  if (error) throw new Error(`Unable to update inquiry: ${error.message}`);
  revalidatePath("/admin");
}
