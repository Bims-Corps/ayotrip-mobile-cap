import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import authApi from "@/features/auth/apis/auth.api";
import { BRAND_NAME, STALE_TIME } from "@/utils/config";
import {
  hasValidAuthSession,
  removeAllAuthTokens,
  saveAuthUser,
  saveAuthUserFromProfile,
  setAllAuthTokens,
} from "@/utils/token";
import { sanitizeRedirectTarget } from "@/utils/authGuard";
import {
  extractApiErrorMessage,
  type QueryConfig,
} from "@/features/core/interface/core.type";
import type {
  LoginSchemaType,
  ProfileFormSchemaType,
  RegisterSchemaType,
} from "@/features/auth/interface/auth.schema";

export const authKeys = {
  all: ["auth"] as const,
  profile: ["profile"] as const,
  checkToken: ["auth-check-token"] as const,
};

export function useProfile(config?: QueryConfig) {
  const isLoggedIn = hasValidAuthSession();
  return useQuery({
    queryKey: authKeys.profile,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? isLoggedIn,
    queryFn: authApi.profile,
  });
}

export function useCheckToken(config?: QueryConfig) {
  return useQuery({
    queryKey: authKeys.checkToken,
    queryFn: authApi.checkToken,
    retry: config?.retry ?? false,
    staleTime: config?.staleTime ?? STALE_TIME,
    enabled: config?.enabled ?? hasValidAuthSession(),
  });
}

export function useSignIn(redirectTarget?: string) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const TOAST_ID = "login-toast";

  return useMutation({
    mutationFn: (payload: LoginSchemaType) => authApi.signIn(payload),
    onMutate: () => {
      toast.loading("Menghubungi server autentikasi...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      const msg = extractApiErrorMessage(
        error,
        "Email atau kata sandi tidak valid.",
      );
      toast.error("Login Gagal", {
        id: TOAST_ID,
        description: msg,
      });
    },
    onSuccess: (response) => {
      const loginData = response?.body?.data;
      if (!loginData?.accessToken) {
        toast.error("Login Gagal", {
          id: TOAST_ID,
          description: "Data autentikasi dari server tidak valid.",
        });
        return;
      }

      setAllAuthTokens(loginData.accessToken, loginData.refreshToken);
      saveAuthUser(loginData);

      queryClient.invalidateQueries({ queryKey: authKeys.profile });
      queryClient.invalidateQueries({ queryKey: ["orders"] });

      const displayName =
        loginData.profile?.displayName ||
        loginData.username ||
        loginData.email;
      toast.success("Login Berhasil", {
        id: TOAST_ID,
        description: `Selamat datang kembali, ${displayName}.`,
      });

      const safeRedirect = sanitizeRedirectTarget(redirectTarget);
      if (safeRedirect) {
        navigate({ href: safeRedirect, replace: true });
      } else {
        navigate({ to: "/", replace: true });
      }
    },
  });
}

export function useSignUp() {
  const navigate = useNavigate();
  const TOAST_ID = "signup-toast";

  return useMutation({
    mutationFn: (payload: RegisterSchemaType) => {
      let isoDateOfBirth: string | undefined;
      if (payload.dateOfBirth) {
        const d = new Date(payload.dateOfBirth);
        if (!Number.isNaN(d.getTime())) {
          isoDateOfBirth = d.toISOString();
        }
      }
      return authApi.signUp({
        ...payload,
        username: payload.username.trim().toLowerCase(),
        email: payload.email.trim(),
        phoneNumber: payload.phoneNumber.trim(),
        displayName: payload.displayName.trim(),
        dateOfBirth: isoDateOfBirth,
        userRole: "user",
      });
    },
    onMutate: () => {
      toast.loading("Mendaftarkan akun Anda...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      const msg = extractApiErrorMessage(
        error,
        "Pendaftaran gagal. Periksa kembali data Anda.",
      );
      toast.error("Pendaftaran Gagal", {
        id: TOAST_ID,
        description: msg,
      });
    },
    onSuccess: (_data, variables) => {
      toast.success("Pendaftaran Berhasil", {
        id: TOAST_ID,
        description: `Akun ${variables.username} berhasil dibuat. Silakan login.`,
      });
      navigate({
        to: "/login",
        search: { registeredEmail: variables.email.trim() },
        replace: true,
      });
    },
  });
}

export function useGoogleExchange() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const TOAST_ID = "google-exchange-toast";

  return useMutation({
    mutationFn: (code: string) => authApi.exchangeGoogleCode(code),
    onMutate: () => {
      toast.loading("Menyelesaikan login Google...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      const msg = extractApiErrorMessage(
        error,
        "Sesi autentikasi Google tidak valid atau kedaluwarsa.",
      );
      toast.error("Login Google Gagal", {
        id: TOAST_ID,
        description: msg,
      });
      navigate({
        to: "/login",
        search: { oauth_error: msg },
        replace: true,
      });
    },
    onSuccess: async (response) => {
      const data = response?.body?.data;
      if (!data?.accessToken || !data?.refreshToken) {
        toast.error("Login Google Gagal", {
          id: TOAST_ID,
          description: "Token sesi dari server tidak lengkap.",
        });
        navigate({
          to: "/login",
          search: { oauth_error: "Token sesi tidak valid." },
          replace: true,
        });
        return;
      }

      setAllAuthTokens(data.accessToken, data.refreshToken);

      try {
        const profileRes = await authApi.profile();
        if (profileRes?.body?.data) {
          saveAuthUserFromProfile(profileRes.body.data);
        }
      } catch {
        // Profile query below will retry in background if needed
      }

      queryClient.invalidateQueries({ queryKey: authKeys.profile });
      queryClient.invalidateQueries({ queryKey: ["orders"] });

      toast.success("Login Google Berhasil", {
        id: TOAST_ID,
        description: `Selamat datang di ${BRAND_NAME}.`,
      });

      const safeRedirect = sanitizeRedirectTarget(data.redirect);
      if (safeRedirect) {
        navigate({ href: safeRedirect, replace: true });
      } else {
        navigate({ to: "/", replace: true });
      }
    },
  });
}

export function useSignOut() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const TOAST_ID = "logout-toast";

  return useMutation({
    mutationFn: authApi.signOut,
    onMutate: () => {
      toast.loading("Keluar dari akun...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      removeAllAuthTokens();
      queryClient.clear();
      toast.error("Keluar dengan catatan", {
        id: TOAST_ID,
        description: extractApiErrorMessage(error, "Sesi lokal dibersihkan."),
      });
      navigate({ to: "/", replace: true });
    },
    onSuccess: () => {
      removeAllAuthTokens();
      queryClient.clear();
      toast.success("Berhasil Keluar", {
        id: TOAST_ID,
        description: `Anda telah keluar dari akun ${BRAND_NAME}.`,
      });
      navigate({ to: "/", replace: true });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const TOAST_ID = "update-profile-toast";

  return useMutation({
    mutationFn: (payload: ProfileFormSchemaType) => {
      const sanitized: ProfileFormSchemaType = {
        displayName: payload.displayName?.trim() || undefined,
        bio: payload.bio?.trim() || undefined,
        currentLocation: payload.currentLocation?.trim() || undefined,
        gender: payload.gender,
      };
      if (payload.avatarUrl?.trim()) {
        sanitized.avatarUrl = payload.avatarUrl.trim();
      }
      if (payload.dateOfBirth) {
        const d = new Date(payload.dateOfBirth);
        if (!Number.isNaN(d.getTime())) {
          sanitized.dateOfBirth = d.toISOString();
        }
      }
      return authApi.updateProfile(sanitized);
    },
    onMutate: () => {
      toast.loading("Menyimpan perubahan profil...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      toast.error("Gagal Memperbarui Profil", {
        id: TOAST_ID,
        description: extractApiErrorMessage(
          error,
          "Periksa kembali data profil Anda.",
        ),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.profile });
      toast.success("Profil Diperbarui", {
        id: TOAST_ID,
        description: "Data profil Anda berhasil disimpan ke server.",
      });
    },
  });
}

export function useChangePassword() {
  const TOAST_ID = "change-password-toast";

  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) =>
      authApi.changePassword(payload),
    onMutate: () => {
      toast.loading("Memperbarui kata sandi...", { id: TOAST_ID });
    },
    onError: (error: unknown) => {
      toast.error("Gagal Mengubah Kata Sandi", {
        id: TOAST_ID,
        description: extractApiErrorMessage(
          error,
          "Pastikan kata sandi saat ini benar.",
        ),
      });
    },
    onSuccess: () => {
      toast.success("Kata Sandi Diperbarui", {
        id: TOAST_ID,
        description: "Kata sandi akun Anda berhasil diubah.",
      });
    },
  });
}
