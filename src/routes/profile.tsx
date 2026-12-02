import { createFileRoute } from "@tanstack/react-router";
import { ProfileView } from "@/features/auth/components";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  return <ProfileView />;
}
