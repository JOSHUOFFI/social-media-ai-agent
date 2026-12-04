import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { redirectAfterAuthentication } from "@/lib/campaigns/redirect";

export default async function SignUpPage() {
  const user = await getAuthenticatedUser();
  if (user) await redirectAfterAuthentication(user.id);

  return (
    <AuthShell mode="sign-up">
      <SignUpForm />
    </AuthShell>
  );
}
