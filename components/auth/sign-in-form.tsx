"use client";

import { useActionState } from "react";
import { signIn, type AuthActionState } from "@/app/actions/auth";
import { GoogleButton } from "@/components/auth/google-button";

const initialState: AuthActionState = {};

export function SignInForm({ notice, errorNotice }: { notice?: string; errorNotice?: string }) {
  const [state, action, pending] = useActionState(signIn, initialState);

  return (
    <>
      {notice && <p className="form-message form-message-success" role="status">{notice}</p>}
      {errorNotice && <p className="form-message form-message-error" role="alert">{errorNotice}</p>}
      <GoogleButton />
      <div className="auth-divider"><span />or continue with email<span /></div>

      <form action={action} className="auth-form">
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required />

        {state.error && <p className="form-message form-message-error" role="alert">{state.error}</p>}
        <button className="primary-button" type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}<span aria-hidden="true">→</span></button>
      </form>
    </>
  );
}
