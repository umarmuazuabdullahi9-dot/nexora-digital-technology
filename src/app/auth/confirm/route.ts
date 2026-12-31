import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const allowedTypes = ["signup", "email", "magiclink", "recovery", "invite", "email_change"] as const;

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const requestedType = request.nextUrl.searchParams.get("type");
  const nextPath = request.nextUrl.searchParams.get("next") ?? "/dashboard";
  const safeNextPath = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";

  if (
    !tokenHash ||
    !requestedType ||
    !allowedTypes.includes(requestedType as (typeof allowedTypes)[number])
  ) {
    return NextResponse.redirect(new URL("/sign-in?error=confirmation", request.url));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: requestedType as (typeof allowedTypes)[number],
  });
  if (error) return NextResponse.redirect(new URL("/sign-in?error=confirmation", request.url));
  return NextResponse.redirect(new URL(safeNextPath, request.url));
}
