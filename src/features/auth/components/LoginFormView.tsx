import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema } from "@/features/auth/interface/auth.schema";
import { useSignIn } from "@/features/auth/hooks/auth.hook";
import { extractApiErrorMessage } from "@/features/core/interface/core.type";
import { sanitizeRedirectTarget } from "@/utils/authGuard";
import { API_ENDPOINT, BRAND_NAME } from "@/utils/config";

interface LoginFormViewProps {
  redirectTarget?: string;
  registeredEmail?: string;
  oauthError?: string;
}

export function LoginFormView({
  redirectTarget,
  registeredEmail,
  oauthError,
}: LoginFormViewProps) {
  const [email, setEmail] = useState(registeredEmail || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const signInMutation = useSignIn(redirectTarget);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const base = API_ENDPOINT.replace(/\/+$/, "");
    const safeRedirect = sanitizeRedirectTarget(redirectTarget);
    const targetUrl = safeRedirect
      ? `${base}/auth/google?redirect=${encodeURIComponent(safeRedirect)}`
      : `${base}/auth/google`;

    if (Capacitor.isNativePlatform()) {
      try {
        await Browser.open({
          url: targetUrl,
          presentationStyle: "popover",
        });
      } finally {
        setIsGoogleLoading(false);
      }
      return;
    }

    window.location.href = targetUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message || "Periksa kembali email dan sandi.",
      );
      return;
    }

    try {
      await signInMutation.mutateAsync(parsed.data);
    } catch {
      // Handled in mutation onError
    }
  };

  const serverError = signInMutation.isError
    ? extractApiErrorMessage(
        signInMutation.error,
        "Email atau kata sandi tidak cocok.",
      )
    : null;
  const activeError = validationError || serverError || oauthError || null;

  return (
    <div className="p-4 space-y-5 pb-12 bg-[#F7F9FC] min-h-[92vh] flex flex-col justify-between">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#123B5D] text-xs font-bold border border-[#E7ECF0] shadow-xs hover:bg-[#EBF3F8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Jelajahi Event
          </Link>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2E9D70]">
            <ShieldCheck className="w-3.5 h-3.5" />
            {BRAND_NAME} Account
          </span>
        </div>

        <div className="text-center space-y-2 pt-2">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-tr from-[#123B5D] to-[#2878A5] text-white shadow-md shadow-[#123B5D]/20 mb-1">
            <Sparkles className="w-7 h-7 text-[#F4A340]" />
          </div>
          <h1 className="text-2xl font-black text-[#172B3A] tracking-tight">
            Masuk ke {BRAND_NAME}
          </h1>
          <p className="text-xs text-[#7B8794] max-w-xs mx-auto leading-relaxed">
            Masuk untuk memesan kursi perjalanan, melakukan pembayaran, melacak
            order, dan mengakses E-Ticket Anda.
          </p>
        </div>

        <Card className="bg-white border-[#E7ECF0] text-[#172B3A] rounded-3xl shadow-sm overflow-hidden">
          <CardContent className="p-5 space-y-4">
            {activeError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-[#D9534F] text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold">Gagal Masuk</p>
                  <p className="text-[11px] leading-relaxed">{activeError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-email"
                  className="font-bold text-[#172B3A] flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5 text-[#2878A5]" />
                  Alamat Email <span className="text-[#D9534F]">*</span>
                </label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setValidationError(null);
                  }}
                  autoComplete="email"
                  className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-11 rounded-xl text-[#172B3A] placeholder:text-[#7B8794]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="font-bold text-[#172B3A] flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-[#2878A5]" />
                  Kata Sandi <span className="text-[#D9534F]">*</span>
                </label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimal 8 karakter"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setValidationError(null);
                    }}
                    autoComplete="current-password"
                    className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-11 rounded-xl text-[#172B3A] placeholder:text-[#7B8794] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7B8794] hover:text-[#172B3A]"
                    aria-label={
                      showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={signInMutation.isPending || isGoogleLoading}
                className="w-full bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs h-12 rounded-xl shadow-md gap-2"
              >
                {signInMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Memproses Login...
                  </>
                ) : (
                  "Masuk ke Akun"
                )}
              </Button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#E7ECF0]" />
              <span className="mx-3 text-[11px] font-semibold uppercase tracking-wider text-[#7B8794]">
                atau
              </span>
              <div className="flex-grow border-t border-[#E7ECF0]" />
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={signInMutation.isPending || isGoogleLoading}
              onClick={handleGoogleSignIn}
              className="w-full h-11 rounded-xl border-[#E7ECF0] bg-white hover:bg-[#F7F9FC] text-[#172B3A] font-bold text-xs gap-2.5 shadow-xs"
            >
              {isGoogleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#123B5D]" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
              )}
              <span>Masuk dengan Google</span>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="text-center space-y-2 pt-4">
        <p className="text-xs text-[#7B8794]">
          Belum memiliki akun {BRAND_NAME}?{" "}
          <Link
            to="/register"
            className="text-[#123B5D] font-bold hover:underline"
          >
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
