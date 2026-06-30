/**
 * ===================================================
 * MODULE : Auth Validations
 * PURPOSE :
 * Zod schemas for validating authentication forms.
 *
 * RESPONSIBILITY :
 * - Login validation schema
 * - Register validation schema
 * ===================================================
 */

import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(3, "Nama lengkap minimal 3 karakter"),
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  university: z.string().min(3, "Nama universitas wajib diisi"),
  department: z.string().min(3, "Nama jurusan wajib diisi"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  confirmPassword: z.string().min(6, "Konfirmasi password wajib diisi"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Password tidak cocok",
  path: ["confirmPassword"],
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
