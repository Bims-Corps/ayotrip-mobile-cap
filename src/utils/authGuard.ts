import { redirect } from "@tanstack/react-router";
import { hasValidAuthSession, removeAllAuthTokens } from "@/utils/token";

export const PROTECTED_PATH_PREFIXES = ["/bookings", "/orders"] as const;

export const isProtectedPath = (pathname: string): boolean =>
  PROTECTED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

export const sanitizeRedirectTarget = (raw?: string | null): string | null => {
  if (!raw || typeof raw !== "string") return null;
  try {
    const decoded = decodeURIComponent(raw).trim();
    if (
      decoded.startsWith("/") &&
      !decoded.startsWith("//") &&
      !decoded.startsWith("/login") &&
      !decoded.startsWith("/register")
    ) {
      return decoded;
    }
  } catch {
    if (
      raw.startsWith("/") &&
      !raw.startsWith("//") &&
      !raw.startsWith("/login") &&
      !raw.startsWith("/register")
    ) {
      return raw;
    }
  }
  return null;
};

export const requireAuthBeforeLoad = ({
  location,
}: {
  location: { href: string };
}) => {
  if (!hasValidAuthSession()) {
    removeAllAuthTokens();
    throw redirect({
      to: "/login",
      search: {
        redirect: location.href,
      },
      replace: true,
    });
  }
};

export const redirectIfAuthenticated = () => {
  if (hasValidAuthSession()) {
    throw redirect({
      to: "/",
      replace: true,
    });
  }
};
