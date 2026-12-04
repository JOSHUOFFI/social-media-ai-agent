"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthActions, createServerClient } from "@insforge/sdk/ssr";
import { db } from "@/db";
import { users } from "@/db/schema";
import { redirectAfterAuthentication } from "@/lib/campaigns/redirect";

export type AuthActionState = {
  error?: string;
  message?: string;
  step?: "verify-email";
  email?: string;
  name?: string;
};

const initialError = "Something went wrong. Please try again.";

async function saveUser(email: string, name?: string | null) {
  try {
    await db
      .insert(users)
      .values({ email, name: name?.trim() || null })
      .onConflictDoNothing({ target: users.email });
    return null;
  } catch {
    return "Your account is authenticated, but we couldn't save your profile. Please try again.";
  }
}

function safeError(error: { message?: string } | null, fallback = initialError) {
  return error?.message || fallback;
}

export async function signIn(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !/^\S+@\S+\.\S+$/.test(email) || !password) {
    return { error: "Enter a valid email and password." };
  }

  const auth = createAuthActions({ cookies: await cookies() });
  const { data, error } = await auth.signInWithPassword({ email, password });

  if (error || !data?.user) {
    return {
      error:
        error?.statusCode === 403
          ? "Verify your email before signing in. Check your inbox for the code."
          : safeError(error, "We couldn't sign you in with those details."),
    };
  }

  const profileError = await saveUser(
    data.user.email,
    data.user.profile?.name,
  );
  if (profileError) return { error: profileError };

  await redirectAfterAuthentication(data.user.id);
}

export async function signUp(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2) return { error: "Enter your name (at least 2 characters)." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 6) return { error: "Your password must be at least 6 characters." };

  const auth = createAuthActions({ cookies: await cookies() });
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { data, error } = await auth.signUp({
    name,
    email,
    password,
    redirectTo: new URL("/sign-in", appUrl).toString(),
  });

  if (error) return { error: safeError(error, "We couldn't create your account.") };

  if (data?.requireEmailVerification) {
    return {
      step: "verify-email",
      email,
      name,
      message: "We sent a 6-digit verification code to your email.",
    };
  }

  if (!data?.user) return { error: "Your account was created, but no session was returned. Please sign in." };

  const profileError = await saveUser(data.user.email, data.user.profile?.name || name);
  if (profileError) return { error: profileError };

  await redirectAfterAuthentication(data.user.id);
}

export async function verifySignUpEmail(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const otp = String(formData.get("otp") ?? "").trim();

  if (!/^\d{6}$/.test(otp)) {
    return { step: "verify-email", email, name, error: "Enter the 6-digit code from your email." };
  }

  const auth = createAuthActions({ cookies: await cookies() });
  const { data, error } = await auth.verifyEmail({ email, otp });

  if (error || !data?.user) {
    return {
      step: "verify-email",
      email,
      name,
      error: safeError(error, "That code is invalid or expired. Request a new one and try again."),
    };
  }

  const profileError = await saveUser(data.user.email, data.user.profile?.name || name);
  if (profileError) return { step: "verify-email", email, name, error: profileError };

  await redirectAfterAuthentication(data.user.id);
}

export async function resendSignUpVerification(
  _state: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return { step: "verify-email", email, name, error: "Enter a valid email address." };
  }

  const client = createServerClient({ cookies: await cookies() });
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { error } = await client.auth.resendVerificationEmail({
    email,
    redirectTo: new URL("/sign-in", appUrl).toString(),
  });

  if (error) return { step: "verify-email", email, name, error: safeError(error) };
  return {
    step: "verify-email",
    email,
    name,
    message: "A new verification code is on its way.",
  };
}

export async function signInWithGoogle() {
  const cookieStore = await cookies();
  const auth = createAuthActions({ cookies: cookieStore });
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { data, error } = await auth.signInWithOAuth("google", {
    redirectTo: new URL("/api/auth/callback", appUrl).toString(),
    skipBrowserRedirect: true,
  });
  const oauthUrl = data?.url;
  const codeVerifier = data?.codeVerifier;

  if (error || !oauthUrl || !codeVerifier) redirect("/sign-in?error=google");

  cookieStore.set("insforge_code_verifier", codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  redirect(oauthUrl);
}

export async function signOut() {
  const auth = createAuthActions({ cookies: await cookies() });
  await auth.signOut();
  redirect("/sign-in");
}
