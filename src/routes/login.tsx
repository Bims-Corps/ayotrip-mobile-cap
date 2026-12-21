import { createFileRoute } from "@tanstack/react-router";
import { LoginFormView } from "@/features/auth/components";
import { redirectIfAuthenticated } from "@/utils/authGuard";

export const Route = createFileRoute("/login")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; registeredEmail?: string; oauth_error?: string } => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
    registeredEmail:
      typeof search.registeredEmail === "string"
        ? search.registeredEmail
        : undefined,
    oauth_error:
      typeof search.oauth_error === "string" ? search.oauth_error : undefined,
  }),
  beforeLoad: redirectIfAuthenticated,
  component: LoginPage,
});

function LoginPage() {
  const { redirect, registeredEmail, oauth_error } = Route.useSearch();
  return (
    <LoginFormView
      redirectTarget={redirect}
      registeredEmail={registeredEmail}
      oauthError={oauth_error}
    />
  );
}
