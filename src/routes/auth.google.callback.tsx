import { useEffect, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useGoogleExchange } from "@/features/auth/hooks/auth.hook";
import { BRAND_NAME } from "@/utils/config";

export const Route = createFileRoute("/auth/google/callback")({
  validateSearch: (search: Record<string, unknown>): { code?: string } => ({
    code: typeof search.code === "string" ? search.code : undefined,
  }),
  component: GoogleCallbackPage,
});

function GoogleCallbackPage() {
  const { code } = Route.useSearch();
  const navigate = useNavigate();
  const exchangeMutation = useGoogleExchange();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    if (!code) {
      navigate({
        to: "/login",
        search: {
          oauth_error: "Kode autentikasi Google tidak ditemukan.",
        },
        replace: true,
      });
      return;
    }

    exchangeMutation.mutate(code);
  }, [code, exchangeMutation, navigate]);

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-[#F7F9FC]">
      <Card className="w-full max-w-sm bg-white border-[#E7ECF0] rounded-3xl shadow-sm">
        <CardContent className="p-7 flex flex-col items-center text-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-[#EBF3F8] flex items-center justify-center text-[#123B5D]">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <div className="space-y-1">
            <h1 className="text-base font-extrabold text-[#172B3A]">
              Menyelesaikan Login Google...
            </h1>
            <p className="text-xs text-[#7B8794] leading-relaxed">
              Mohon tunggu sebentar, kami sedang memverifikasi sesi akun{" "}
              {BRAND_NAME} Anda.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2E9D70] pt-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Koneksi Terenkripsi
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
