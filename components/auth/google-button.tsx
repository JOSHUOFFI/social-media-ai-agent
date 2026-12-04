"use client";

import { signInWithGoogle } from "@/app/actions/auth";

export function GoogleButton() {
  return (
    <form action={signInWithGoogle}>
      <button className="google-button" type="submit">
        <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19">
          <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.87h5.38a4.6 4.6 0 0 1-2 3.02v2.52h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z" />
          <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.52c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.06v2.6A10 10 0 0 0 12 22Z" />
          <path fill="#FBBC05" d="M6.41 13.91a6 6 0 0 1 0-3.82v-2.6H3.06a10 10 0 0 0 0 9.02l3.35-2.6Z" />
          <path fill="#EA4335" d="M12 5.97c1.47 0 2.8.5 3.84 1.5l2.88-2.88A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.94 5.49l3.35 2.6C7.2 7.73 9.4 5.97 12 5.97Z" />
        </svg>
        Continue with Google
      </button>
    </form>
  );
}
