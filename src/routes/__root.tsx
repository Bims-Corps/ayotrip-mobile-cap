import { useEffect, useState } from "react";
import {
  createRootRouteWithContext,
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import {
  Building2,
  Home,
  Map as Peta,
  MapPin,
  Sparkles,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Toaster } from "@/components/ui/sonner";
import { useProfile } from "@/features/auth/hooks/auth.hook";
import { useMyOrders } from "@/features/orders/hooks/order.hook";
import { formatUrlServer, getInitials } from "@/utils/helper";
import { BRAND_CAPTION, BRAND_LOGO, BRAND_NAME } from "@/utils/config";
import { getStoredAuthUser, hasValidAuthSession } from "@/utils/token";

export interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
});

const ALLOWED_DEEP_LINK_PREFIXES = [
  "/auth/google/callback",
  "/transaction/success",
  "/transaction/failed",
  "/orders/",
  "/events/",
  "/destinations/",
  "/travel-agents/",
  "/bookings",
  "/wishlist",
  "/profile",
] as const;

function RootComponent() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const isAuthPage =
    currentPath === "/login" ||
    currentPath === "/register" ||
    currentPath === "/auth/google/callback";
  const [isLoggedIn, setIsLoggedIn] = useState(() => hasValidAuthSession());
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const updateAuth = () => {
      setIsLoggedIn(hasValidAuthSession());
    };
    updateAuth();
    window.addEventListener("ayotrip_user_updated", updateAuth);
    return () => {
      window.removeEventListener("ayotrip_user_updated", updateAuth);
    };
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let appUrlHandle: { remove: () => Promise<void> } | null = null;

    App.addListener("appUrlOpen", async ({ url }) => {
      if (!url) return;
      try {
        const parsed = new URL(url);
        const internalTarget = `${parsed.pathname}${parsed.search}`;
        const isAllowed = ALLOWED_DEEP_LINK_PREFIXES.some((prefix) =>
          parsed.pathname.startsWith(prefix),
        );
        if (!isAllowed) return;

        await Browser.close().catch(() => {});
        navigate({ href: internalTarget });
      } catch {
        // Ignore malformed deep link URLs
      }
    })
      .then((handle) => {
        appUrlHandle = handle;
      })
      .catch(() => {});

    return () => {
      appUrlHandle?.remove().catch(() => {});
    };
  }, [navigate]);

  const { data: pendingOrdersRes } = useMyOrders(
    { page: 1, limit: 1, status: "PENDING" },
    { enabled: isLoggedIn },
  );
  const { data: profileRes } = useProfile({ enabled: isLoggedIn });

  const serverProfile = profileRes?.body?.data;
  const storedUser = isLoggedIn ? getStoredAuthUser() : null;
  const userDisplayName =
    serverProfile?.displayName ||
    storedUser?.profile?.displayName ||
    storedUser?.username ||
    "Akun";
  const userAvatarUrl = formatUrlServer(
    serverProfile?.avatarUrl || storedUser?.profile?.avatarUrl,
  );

  const pendingOrdersCount = isLoggedIn ? (pendingOrdersRes?.meta?.total ?? 0) : 0;
  const isHomeActive = currentPath === "/";
  const isExploreActive = currentPath.startsWith("/events");
  const isDestinationsActive = currentPath.startsWith("/destinations");
  const isTravelAgentsActive = currentPath.startsWith("/travel-agents");
  const isAccountActive =
    currentPath === "/profile" ||
    currentPath === "/bookings" ||
    currentPath.startsWith("/orders") ||
    currentPath === "/wishlist" ||
    currentPath === "/compass" ||
    currentPath === "/near-mosque";

  return (
    <div className="min-h-screen bg-[#EEF2F6] text-[#172B3A] flex flex-col justify-between items-center selection:bg-[#123B5D] selection:text-white font-sans">
      {/* Mobile Shell Frame */}
      <div className="w-full max-w-md min-h-screen flex flex-col bg-[#F7F9FC] border-x border-[#E7ECF0] shadow-xl relative">
        {!isAuthPage && (
          <header
            id="app-mobile-header"
            className="fixed top-0 left-0 right-0 z-30 max-w-md mx-auto bg-white/95 backdrop-blur-md border-b border-x border-[#E7ECF0] px-4 pt-3 pb-3 flex items-center justify-between"
          >
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[#123B5D] to-[#2878A5] flex items-center justify-center text-white font-bold shadow-sm shadow-[#123B5D]/25 shrink-0 overflow-hidden p-1">
                {BRAND_LOGO && !logoError ? (
                  <img
                    src={BRAND_LOGO}
                    alt={BRAND_NAME}
                    loading="lazy"
                    decoding="async"
                    onError={() => setLogoError(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Sparkles className="w-5 h-5 text-[#F4A340]" />
                )}
              </div>
              <div className="min-w-0">
                <span className="font-extrabold text-base tracking-tight text-[#172B3A] block leading-none">
                  {BRAND_NAME}
                </span>
                <p className="text-[11px] text-[#7B8794] mt-0.5 truncate">
                  {BRAND_CAPTION}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-1.5 shrink-0">
              {!isLoggedIn ? (
                <>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center px-3 py-1.5 text-[11px] font-bold rounded-full bg-[#123B5D] text-white hover:bg-[#0e2f4a] shadow-xs transition-all"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center px-3 py-1.5 text-[11px] font-bold rounded-full border border-[#123B5D]/30 bg-white text-[#123B5D] hover:bg-[#EBF3F8] transition-all"
                  >
                    Daftar
                  </Link>
                </>
              ) : (
                <Link
                  to="/profile"
                  className={`inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border transition-all ${
                    isAccountActive
                      ? "bg-[#EBF3F8] border-[#123B5D]/40 text-[#123B5D]"
                      : "bg-[#F7F9FC] border-[#E7ECF0] text-[#172B3A] hover:border-[#2878A5]/40"
                  }`}
                >
                  <div className="relative shrink-0">
                    <Avatar size="sm" className="border border-[#E7ECF0]">
                      {userAvatarUrl && (
                        <AvatarImage src={userAvatarUrl} alt={userDisplayName} />
                      )}
                      <AvatarFallback className="bg-[#123B5D] text-white text-[10px] font-bold">
                        {getInitials(userDisplayName)}
                      </AvatarFallback>
                    </Avatar>
                    {pendingOrdersCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#F4A340] rounded-full border-2 border-white animate-pulse" />
                    )}
                  </div>
                  <span className="max-w-[100px] truncate text-xs font-bold leading-none">
                    {userDisplayName}
                  </span>
                </Link>
              )}
            </div>
          </header>
        )}

        <main className={`flex-1 ${!isAuthPage ? "pt-[61px] pb-24" : "pb-6"}`}>
          <Outlet />
        </main>

        {!isAuthPage && (
          <nav className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-white/95 backdrop-blur-lg border-t border-[#E7ECF0] px-1.5 py-2 flex items-center justify-around safe-area-bottom shadow-[0_-4px_16px_rgba(18,59,93,0.06)]">
            <Link
              to="/"
              className={`flex flex-col items-center justify-center gap-1 py-1 px-1.5 rounded-xl transition-all ${
                isHomeActive
                  ? "text-[#123B5D] font-bold"
                  : "text-[#7B8794] hover:text-[#172B3A]"
              }`}
            >
              <Home
                className={`w-5 h-5 ${
                  isHomeActive ? "text-[#123B5D]" : "text-[#7B8794]"
                }`}
              />
              <span className="text-[10px] tracking-tight whitespace-nowrap">
                Beranda
              </span>
              {isHomeActive && (
                <span className="w-1 h-1 rounded-full bg-[#123B5D] mt-0.5" />
              )}
            </Link>

            <Link
              to="/events"
              search={{}}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-1.5 rounded-xl transition-all ${
                isExploreActive
                  ? "text-[#123B5D] font-bold"
                  : "text-[#7B8794] hover:text-[#172B3A]"
              }`}
            >
              <Peta
                className={`w-5 h-5 ${
                  isExploreActive ? "text-[#123B5D]" : "text-[#7B8794]"
                }`}
              />
              <span className="text-[10px] tracking-tight whitespace-nowrap">
                Jelajah
              </span>
              {isExploreActive && (
                <span className="w-1 h-1 rounded-full bg-[#123B5D] mt-0.5" />
              )}
            </Link>

            <Link
              to="/destinations"
              search={{}}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-1.5 rounded-xl transition-all ${
                isDestinationsActive
                  ? "text-[#123B5D] font-bold"
                  : "text-[#7B8794] hover:text-[#172B3A]"
              }`}
            >
              <MapPin
                className={`w-5 h-5 ${
                  isDestinationsActive ? "text-[#123B5D]" : "text-[#7B8794]"
                }`}
              />
              <span className="text-[10px] tracking-tight whitespace-nowrap">
                Wisata
              </span>
              {isDestinationsActive && (
                <span className="w-1 h-1 rounded-full bg-[#123B5D] mt-0.5" />
              )}
            </Link>

            <Link
              to="/travel-agents"
              search={{}}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-1.5 rounded-xl transition-all ${
                isTravelAgentsActive
                  ? "text-[#123B5D] font-bold"
                  : "text-[#7B8794] hover:text-[#172B3A]"
              }`}
            >
              <Building2
                className={`w-5 h-5 ${
                  isTravelAgentsActive ? "text-[#123B5D]" : "text-[#7B8794]"
                }`}
              />
              <span className="text-[10px] tracking-tight whitespace-nowrap">
                Travel Agent
              </span>
              {isTravelAgentsActive && (
                <span className="w-1 h-1 rounded-full bg-[#123B5D] mt-0.5" />
              )}
            </Link>
          </nav>
        )}

        <Toaster richColors position="top-center" />
      </div>
    </div>
  );
}
