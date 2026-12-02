import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
});
export type LoginSchemaType = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  username: z
    .string()
    .trim()
    .min(6, "Username minimal 6 karakter")
    .max(75, "Username maksimal 75 karakter"),
  phoneNumber: z
    .string()
    .trim()
    .min(10, "Nomor telepon minimal 10 digit")
    .max(20, "Nomor telepon maksimal 20 digit"),
  password: z.string().min(8, "Kata sandi minimal 8 karakter"),
  displayName: z
    .string()
    .trim()
    .min(3, "Nama tampilan minimal 3 karakter")
    .max(100, "Nama tampilan maksimal 100 karakter"),
  dateOfBirth: z
    .string()
    .refine((date) => {
      if (!date) return true;
      const parsedDate = Date.parse(date);
      return !Number.isNaN(parsedDate);
    }, "Format tanggal lahir tidak valid")
    .optional(),
  userRole: z
    .enum(["user", "travel_agent_manager", "travel_agent_member", "admin"])
    .optional()
    .default("user"),
  gender: z.enum(["MALE", "FEMALE"]).optional(),
});
export type RegisterSchemaType = z.infer<typeof registerSchema>;

export const profileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(3, "Nama tampilan minimal 3 karakter")
    .max(100, "Nama tampilan maksimal 100 karakter")
    .optional(),
  avatarUrl: z
    .string()
    .trim()
    .url("Format URL avatar tidak valid")
    .optional()
    .or(z.literal("")),
  dateOfBirth: z
    .string()
    .refine((date) => !date || !Number.isNaN(Date.parse(date)), "Format tanggal lahir tidak valid")
    .optional(),
  gender: z.enum(["MALE", "FEMALE"]).optional(),
  bio: z.string().trim().max(500, "Bio maksimal 500 karakter").optional(),
  currentLocation: z
    .string()
    .trim()
    .max(100, "Lokasi saat ini maksimal 100 karakter")
    .optional(),
});
export type ProfileFormSchemaType = z.infer<typeof profileFormSchema>;

export const changePasswordFormSchema = z
  .object({
    currentPassword: z
      .string()
      .min(8, "Kata sandi saat ini minimal 8 karakter"),
    newPassword: z.string().min(8, "Kata sandi baru minimal 8 karakter"),
    confirmNewPassword: z
      .string()
      .min(8, "Konfirmasi kata sandi baru minimal 8 karakter"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Konfirmasi kata sandi baru tidak cocok",
    path: ["confirmNewPassword"],
  });
export type ChangePasswordFormSchemaType = z.infer<
  typeof changePasswordFormSchema
>;
