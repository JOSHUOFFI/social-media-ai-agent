import { cookies } from "next/headers";
import { createServerClient } from "@insforge/sdk/ssr";

export async function getAuthenticatedUser() {
  const client = createServerClient({ cookies: await cookies() });
  const { data, error } = await client.auth.getCurrentUser();
  return error ? null : data?.user ?? null;
}
