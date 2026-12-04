import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createAuthActions } from "@insforge/sdk/ssr";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCampaignForUser } from "@/lib/campaigns/data";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("insforge_code");
  const cookieStore = await cookies();
  const codeVerifier = cookieStore.get("insforge_code_verifier")?.value;

  if (!code || !codeVerifier || request.nextUrl.searchParams.has("error")) {
    return NextResponse.redirect(new URL("/sign-in?error=google", request.url));
  }

  const response = NextResponse.redirect(new URL("/dashboard", request.url));
  const auth = createAuthActions({
    requestCookies: request.cookies,
    responseCookies: response.cookies,
  });
  const { data, error } = await auth.exchangeOAuthCode(code, codeVerifier);

  if (error || !data?.user) {
    return NextResponse.redirect(new URL("/sign-in?error=google", request.url));
  }

  try {
    await db
      .insert(users)
      .values({
        email: data.user.email,
        name: data.user.profile?.name || data.user.email.split("@")[0],
      })
      .onConflictDoNothing({ target: users.email });
  } catch {
    return NextResponse.redirect(new URL("/sign-in?error=profile", request.url));
  }

  response.cookies.delete("insforge_code_verifier");
  const campaign = await getCampaignForUser(data.user.id);
  response.headers.set(
    "location",
    new URL(campaign ? "/dashboard" : "/create-campaign", request.url).toString(),
  );
  return response;
}
