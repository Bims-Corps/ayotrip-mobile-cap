import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  AtSign,
  Calendar,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerSchema } from "@/features/auth/interface/auth.schema";
import { useSignUp } from "@/features/auth/hooks/auth.hook";
import { extractApiErrorMessage } from "@/features/core/interface/core.type";
import { BRAND_NAME } from "@/utils/config";

export function RegisterFormView() {
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE">("MALE");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const signUpMutation = useSignUp();

  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (password !== confirmPassword) {
      setValidationError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    const parsed = registerSchema.safeParse({
      displayName,
      username: username.trim().toLowerCase(),
      email,
      phoneNumber,
      dateOfBirth: dateOfBirth || undefined,
      gender,
      password,
      userRole: "user",
    });

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ||
          "Periksa kembali data pendaftaran Anda.",
      );
      return;
    }

    try {
      await signUpMutation.mutateAsync(parsed.data);
    } catch {
      // Handled in mutation onError
    }
  };

  const serverError = signUpMutation.isError
    ? extractApiErrorMessage(
        signUpMutation.error,
        "Pendaftaran akun gagal. Silakan periksa kembali data Anda.",
      )
    : null;
  const activeError = validationError || serverError;

  return (
    <div className="p-4 space-y-5 pb-16 bg-[#F7F9FC] min-h-screen">
      <div className="flex items-center justify-between">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#123B5D] text-xs font-bold border border-[#E7ECF0] shadow-xs hover:bg-[#EBF3F8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Login
        </Link>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2E9D70]">
          <ShieldCheck className="w-3.5 h-3.5" />
          Akun Traveler
        </span>
      </div>

      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-gradient-to-tr from-[#123B5D] to-[#2878A5] text-white shadow-md">
          <Sparkles className="w-6 h-6 text-[#F4A340]" />
        </div>
        <h1 className="text-xl font-black text-[#172B3A]">
          Daftar Akun {BRAND_NAME}
        </h1>
        <p className="text-xs text-[#7B8794] max-w-xs mx-auto">
          Buat akun untuk mulai memesan paket perjalanan wisata dan menyimpan
          E-Ticket Anda.
        </p>
      </div>

      <Card className="bg-white border-[#E7ECF0] text-[#172B3A] rounded-3xl shadow-sm">
        <CardContent className="p-5 space-y-4">
          {activeError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-[#D9534F] text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">Pendaftaran Gagal</p>
                <p className="text-[11px] leading-relaxed">{activeError}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-[#172B3A] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#2878A5]" />
                Nama Lengkap <span className="text-[#D9534F]">*</span>
              </label>
              <Input
                placeholder="Contoh: Budi Pratama"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  setValidationError(null);
                }}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#172B3A] flex items-center gap-1.5">
                <AtSign className="w-3.5 h-3.5 text-[#2878A5]" />
                Username (min. 6 karakter){" "}
                <span className="text-[#D9534F]">*</span>
              </label>
              <Input
                placeholder="budipratama"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value.replace(/\s+/g, "").toLowerCase());
                  setValidationError(null);
                }}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#172B3A] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#2878A5]" />
                Alamat Email <span className="text-[#D9534F]">*</span>
              </label>
              <Input
                type="email"
                placeholder="budi@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setValidationError(null);
                }}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
              />
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#172B3A] flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#2878A5]" />
                Nomor Telepon / WhatsApp{" "}
                <span className="text-[#D9534F]">*</span>
              </label>
              <Input
                type="tel"
                placeholder="081234567890"
                value={phoneNumber}
                onChange={(e) => {
                  setPhoneNumber(e.target.value);
                  setValidationError(null);
                }}
                className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="font-bold text-[#172B3A] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#2878A5]" />
                  Tanggal Lahir
                </label>
                <Input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#172B3A] block">
                  Jenis Kelamin
                </label>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as "MALE" | "FEMALE")
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#F7F9FC] border border-[#E7ECF0] text-xs font-medium text-[#172B3A]"
                >
                  <option value="MALE">Laki-laki</option>
                  <option value="FEMALE">Perempuan</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#172B3A] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#2878A5]" />
                Kata Sandi (min. 8 karakter){" "}
                <span className="text-[#D9534F]">*</span>
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimal 8 karakter"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setValidationError(null);
                  }}
                  className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B8794]"
                  aria-label="Toggle sandi"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[#172B3A] flex items-center justify-between">
                <span>
                  Konfirmasi Kata Sandi{" "}
                  <span className="text-[#D9534F]">*</span>
                </span>
                {passwordsMatch && (
                  <span className="text-[10px] text-[#2E9D70] flex items-center gap-0.5 font-bold">
                    <Check className="w-3 h-3" /> Cocok
                  </span>
                )}
                {passwordsMismatch && (
                  <span className="text-[10px] text-[#D9534F] font-bold">
                    Tidak cocok
                  </span>
                )}
              </label>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Ulangi kata sandi"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setValidationError(null);
                  }}
                  className="bg-[#F7F9FC] border-[#E7ECF0] text-xs h-10 rounded-xl pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7B8794]"
                  aria-label="Toggle konfirmasi sandi"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={signUpMutation.isPending}
              className="w-full bg-[#123B5D] hover:bg-[#0e2f4a] text-white font-bold text-xs h-11 rounded-xl shadow-md gap-2 mt-1"
            >
              {signUpMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Mendaftarkan Akun...
                </>
              ) : (
                "Daftar Sekarang"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-[#7B8794]">
        Sudah punya akun?{" "}
        <Link to="/login" className="text-[#123B5D] font-bold hover:underline">
          Masuk di sini
        </Link>
      </p>
    </div>
  );
}
