import { createFileRoute } from "@tanstack/react-router";
import { LoginFormView } from "@/features/auth/components";
import { redirectIfAuthenticated } from "@/utils/authGuard";

export const Route = createFileRoute("/login")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { redirect?: string; registeredEmail?: string } => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
    registeredEmail:
      typeof search.registeredEmail === "string"
        ? search.registeredEmail
        : undefined,
  }),
  beforeLoad: redirectIfAuthenticated,
  component: LoginPage,
});

function LoginPage() {
  const { redirect, registeredEmail } = Route.useSearch();
  return (
    <LoginFormView
      redirectTarget={redirect}
      registeredEmail={registeredEmail}
    />
  );
}
