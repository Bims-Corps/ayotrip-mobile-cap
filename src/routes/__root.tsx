import { useEffect, useState } from "react";
import {
  createRootRouteWithContext,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import {
  Compass,
  Heart,
  Home,
  LogIn,
  Map as Peta,
  Sparkles,
  TicketCheck,
  User,
} from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { hasValidAuthSession } from "@/utils/token";
import { useMyOrders } from "@/features/orders/hooks/order.hook";

export interface RouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootComponent,
});

function RootComponent() {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const isAuthPage = currentPath === "/login" || currentPath === "/register";
  const [isLoggedIn, setIsLoggedIn] = useState(() => hasValidAuthSession());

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

  const { data: pendingOrdersRes } = useMyOrders(
    { page: 1, limit: 1, status: "PENDING" },
    { enabled: isLoggedIn },
  );

  const pendingOrdersCount = isLoggedIn ? (pendingOrdersRes?.meta?.total ?? 0) : 0;
  const isOrdersActive =
    currentPath === "/bookings" || currentPath.startsWith("/orders");
  const isExploreActive =
    currentPath.startsWith("/events") ||
    currentPath.startsWith("/destinations") ||
    currentPath.startsWith("/travel-agents");

  return (
    <div className="min-h-screen bg-[#EEF2F6] text-[#172B3A] flex flex-col justify-between items-center selection:bg-[#123B5D] selection:text-white font-sans">
      {/* Mobile Shell Frame */}
      <div className="w-full max-w-md min-h-screen flex flex-col bg-[#F7F9FC] border-x border-[#E7ECF0] shadow-xl relative">
        {!isAuthPage && (
          <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7ECF0] px-4 pt-3 pb-3 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[#123B5D] to-[#2878A5] flex items-center justify-center text-white font-bold shadow-sm shadow-[#123B5D]/25">
                <Sparkles className="w-5 h-5 text-[#F4A340]" />
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-[#172B3A] block leading-none">
                  AyoTrip
                </span>
                <p className="text-[11px] text-[#7B8794] mt-0.5">
                  Jelajahi Pesona Nusantara
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                to="/kompas"
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full transition-all ${
                  currentPath === "/kompas"
                    ? "bg-[#123B5D] text-white shadow-sm"
                    : "bg-[#EBF3F8] text-[#123B5D] border border-[#2878A5]/20 hover:bg-[#E0EDF5]"
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#F4A340]" />
                Kompas
              </Link>

              {!isLoggedIn && (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-bold rounded-full bg-[#123B5D] text-white hover:bg-[#0e2f4a] shadow-xs transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Masuk
                </Link>
              )}
            </div>
          </header>
        )}

        <main className={`flex-1 overflow-y-auto ${!isAuthPage ? "pb-24" : "pb-6"}`}>
          <Outlet />
        </main>

        {!isAuthPage && (
          <nav className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-white/95 backdrop-blur-lg border-t border-[#E7ECF0] px-2 py-2 flex items-center justify-around safe-area-bottom shadow-[0_-4px_16px_rgba(18,59,93,0.06)]">
            <Link
              to="/"
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-xl transition-all ${
                currentPath === "/"
                  ? "text-[#123B5D] font-bold"
                  : "text-[#7B8794] hover:text-[#172B3A]"
              }`}
            >
              <Home
                className={`w-5 h-5 ${
                  currentPath === "/" ? "text-[#123B5D]" : "text-[#7B8794]"
                }`}
              />
              <span className="text-[10px] tracking-tight">Beranda</span>
              {currentPath === "/" && (
                <span className="w-1 h-1 rounded-full bg-[#123B5D] mt-0.5" />
              )}
            </Link>

            <Link
              to="/events"
              search={{}}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-xl transition-all ${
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
              <span className="text-[10px] tracking-tight">Jelajah</span>
              {isExploreActive && (
                <span className="w-1 h-1 rounded-full bg-[#123B5D] mt-0.5" />
              )}
            </Link>

            <Link
              to="/bookings"
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-xl transition-all relative ${
                isOrdersActive
                  ? "text-[#123B5D] font-bold"
                  : "text-[#7B8794] hover:text-[#172B3A]"
              }`}
            >
              <div className="relative">
                <TicketCheck
                  className={`w-5 h-5 ${
                    isOrdersActive ? "text-[#123B5D]" : "text-[#7B8794]"
                  }`}
                />
                {pendingOrdersCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#F4A340] rounded-full border-2 border-white animate-pulse" />
                )}
              </div>
              <span className="text-[10px] tracking-tight">Pesanan</span>
              {isOrdersActive && (
                <span className="w-1 h-1 rounded-full bg-[#123B5D] mt-0.5" />
              )}
            </Link>

            <Link
              to="/wishlist"
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-xl transition-all ${
                currentPath === "/wishlist"
                  ? "text-[#123B5D] font-bold"
                  : "text-[#7B8794] hover:text-[#172B3A]"
              }`}
            >
              <Heart
                className={`w-5 h-5 ${
                  currentPath === "/wishlist"
                    ? "text-[#123B5D]"
                    : "text-[#7B8794]"
                }`}
              />
              <span className="text-[10px] tracking-tight">Favorit</span>
              {currentPath === "/wishlist" && (
                <span className="w-1 h-1 rounded-full bg-[#123B5D] mt-0.5" />
              )}
            </Link>

            <Link
              to="/profile"
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2 rounded-xl transition-all ${
                currentPath === "/profile"
                  ? "text-[#123B5D] font-bold"
                  : "text-[#7B8794] hover:text-[#172B3A]"
              }`}
            >
              <User
                className={`w-5 h-5 ${
                  currentPath === "/profile"
                    ? "text-[#123B5D]"
                    : "text-[#7B8794]"
                }`}
              />
              <span className="text-[10px] tracking-tight">Akun</span>
              {currentPath === "/profile" && (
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
