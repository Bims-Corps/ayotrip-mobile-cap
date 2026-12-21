import { api, refreshApi } from "@/lib/axios";
import type { SuccessApiResponse } from "@/features/core/interface/core.type";
import type {
  CheckTokenResponse,
  GoogleExchangeResponse,
  LoginResponse,
  ProfileResponse,
  RefreshTokenPayload,
  RefreshTokenResponse,
} from "@/features/auth/interface/auth.type";
import type {
  LoginSchemaType,
  ProfileFormSchemaType,
  RegisterSchemaType,
} from "@/features/auth/interface/auth.schema";

export const authApi = {
  signIn: async (payload: LoginSchemaType) => {
    const response = await api.post<SuccessApiResponse<LoginResponse>>(
      "/auth/login",
      payload,
    );
    return response.data;
  },
  signUp: async (payload: RegisterSchemaType) => {
    const response = await api.post<SuccessApiResponse<unknown>>(
      "/auth/register",
      payload,
    );
    return response.data;
  },
  signOut: async () => {
    try {
      const response = await api.post<SuccessApiResponse<unknown>>(
        "/auth/logout",
      );
      return response.data;
    } catch {
      return null;
    }
  },
  profile: async () => {
    const { data } =
      await api.get<SuccessApiResponse<ProfileResponse>>("/auth/profile");
    return data;
  },
  updateProfile: async (payload: ProfileFormSchemaType) => {
    const { data } = await api.patch<SuccessApiResponse<ProfileResponse>>(
      "/auth/profile",
      payload,
    );
    return data;
  },
  changePassword: async (payload: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const { data } = await api.patch<SuccessApiResponse<unknown>>(
      "/auth/change-password",
      payload,
    );
    return data;
  },
  refreshToken: async (payload: RefreshTokenPayload) => {
    const response = await refreshApi.post<
      SuccessApiResponse<RefreshTokenResponse>
    >("/auth/refresh", {
      refreshToken: payload.refreshToken,
      rotate: payload.rotate ?? true,
    });
    return response.data;
  },
  exchangeGoogleCode: async (code: string) => {
    const response = await refreshApi.post<
      SuccessApiResponse<GoogleExchangeResponse>
    >("/auth/google/exchange", { code });
    return response.data;
  },
  checkToken: async () => {
    const { data } =
      await api.get<SuccessApiResponse<CheckTokenResponse>>("/auth/check-token");
    return data;
  },
};

export default authApi;
