import { createFileRoute } from "@tanstack/react-router";
import { RegisterFormView } from "@/features/auth/components";
import { redirectIfAuthenticated } from "@/utils/authGuard";

export const Route = createFileRoute("/register")({
  beforeLoad: redirectIfAuthenticated,
  component: RegisterPage,
});

function RegisterPage() {
  return <RegisterFormView />;
}
