"use client";

import { useActionState } from "react";
import {
  resendSignUpVerification,
  signUp,
  verifySignUpEmail,
  type AuthActionState,
} from "@/app/actions/auth";
import { GoogleButton } from "@/components/auth/google-button";

const initialState: AuthActionState = {};

export function SignUpForm() {
  const [state, signUpAction, signingUp] = useActionState(signUp, initialState);
  const [verifyState, verifyAction, verifying] = useActionState(verifySignUpEmail, initialState);
  const [resendState, resendAction, resending] = useActionState(resendSignUpVerification, initialState);
  const verification = state.step === "verify-email";

  if (verification) {
    return (
      <div className="verification-state">
        <div className="verification-icon" aria-hidden="true">✉</div>
        <h3>Check your email</h3>
        <p>Enter the 6-digit code we sent to <strong>{state.email}</strong>.</p>
        {(resendState.message || state.message) && <p className="form-message form-message-success" role="status">{resendState.message || state.message}</p>}
        {verifyState.error && <p className="form-message form-message-error" role="alert">{verifyState.error}</p>}
        {resendState.error && <p className="form-message form-message-error" role="alert">{resendState.error}</p>}
        <form action={verifyAction} className="auth-form">
          <input type="hidden" name="email" value={state.email ?? ""} />
          <input type="hidden" name="name" value={state.name ?? ""} />
          <label htmlFor="otp">Verification code</label>
          <input id="otp" name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="000000" required />
          <button className="primary-button" type="submit" disabled={verifying}>{verifying ? "Verifying…" : "Verify email"}<span aria-hidden="true">→</span></button>
        </form>
        <form action={resendAction}>
          <input type="hidden" name="email" value={state.email ?? ""} />
          <input type="hidden" name="name" value={state.name ?? ""} />
          <button className="resend-button" type="submit" disabled={resending}>{resending ? "Sending a new code…" : "Resend verification code"}</button>
        </form>
        <p className="verification-hint">The code expires after 5 minutes. Check your spam folder if it doesn’t arrive.</p>
      </div>
    );
  }

  return (
    <>
      <GoogleButton />
      <div className="auth-divider"><span />or sign up with email<span /></div>
      <form action={signUpAction} className="auth-form">
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" type="text" autoComplete="name" placeholder="Your name" minLength={2} required />
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" placeholder="At least 6 characters" minLength={6} required />
        {state.error && <p className="form-message form-message-error" role="alert">{state.error}</p>}
        <button className="primary-button" type="submit" disabled={signingUp}>{signingUp ? "Creating account…" : "Create account"}<span aria-hidden="true">→</span></button>
      </form>
    </>
  );
}
