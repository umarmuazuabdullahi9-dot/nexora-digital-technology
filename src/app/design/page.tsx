import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { DesignStudio } from "@/components/design-studio";

export const metadata: Metadata = { title: "Card studio" };

export default async function DesignPage({ searchParams }: PageProps<"/design">) {
  const params = await searchParams;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const previewTemplates = [
      { id: "preview-essential", name: "The Essential", category: "identity", design: { style: "classic" } },
      { id: "preview-atelier", name: "The Atelier", category: "business", design: { style: "editorial" } },
      { id: "preview-signature", name: "The Signature", category: "business", design: { style: "minimal" } },
    ];
    const errors: Record<string, string> = {
      invalid: "Your design details need another look. Please review the selected design and try again.",
      quantity: "Choose a quantity between 1 and 5,000 cards.",
      template: "That design template is no longer available. Please choose another.",
    };
    const errorCode = Array.isArray(params.error) ? params.error[0] : params.error;
    return <DesignStudio templates={previewTemplates} signedIn={false} previewMode error={errors[errorCode ?? ""]} />;
  }
  const supabase = await createClient();
  const [{ data: templates, error }, user] = await Promise.all([
    supabase.from("templates").select("id,name,category,design").eq("active", true).order("created_at"),
    getCurrentUser(),
  ]);
  if (error) throw new Error(`Unable to load design templates: ${error.message}`);
  const errors: Record<string, string> = {
    invalid: "Your design details need another look. Please review the selected design and try again.",
    quantity: "Choose a quantity between 1 and 5,000 cards.",
    template: "That design template is no longer available. Please choose another.",
  };
  const errorCode = Array.isArray(params.error) ? params.error[0] : params.error;
  return <DesignStudio templates={templates ?? []} signedIn={Boolean(user)} error={errors[errorCode ?? ""]} />;
}
