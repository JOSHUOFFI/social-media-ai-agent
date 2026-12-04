import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { redirectAfterAuthentication } from "@/lib/campaigns/redirect";

const messages: Record<string, string> = {
  google: "Google sign-in could not be completed. Please try again.",
  profile: "Your account is ready, but we couldn't save your profile. Please sign in again.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getAuthenticatedUser();
  if (user) await redirectAfterAuthentication(user.id);

  const params = await searchParams;
  const notice = params.insforge_status === "success" && params.insforge_type === "verify_email"
    ? "Your email is verified. Sign in to continue."
    : undefined;

  return (
    <AuthShell mode="sign-in">
      <SignInForm
        notice={notice}
        errorNotice={typeof params.error === "string" ? messages[params.error] : undefined}
      />
    </AuthShell>
  );
}
