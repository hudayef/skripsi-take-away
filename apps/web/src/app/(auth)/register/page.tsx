"use client";

/**
 * =========================================
 * Skripizee — Register Page
 * -----------------------------------------
 * Registration page with personal info,
 * university details, and Google OAuth.
 * =========================================
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { Sparkles, Mail, Lock, User, GraduationCap, Eye, EyeOff, ArrowRight } from "lucide-react";
import { DEPARTMENTS } from "@/lib/constants";
import { registerSchema, RegisterFormValues } from "@/lib/validations/auth.schema";
import { authApi } from "@/lib/api/auth";
import { useAuthStore } from "@/store/auth.store";
import { toast } from "sonner";
import Cookies from "js-cookie";

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    try {
      const response = await authApi.register({
        name: data.name,
        email: data.email,
        password: data.password,
        university: data.university,
        department: data.department,
      });

      if (response.success) {
        Cookies.set("accessToken", response.data.accessToken, { expires: 1 });
        Cookies.set("refreshToken", response.data.refreshToken, { expires: 7 });

        setUser(response.data.user);

        toast.success("Registrasi berhasil", {
          description: "Selamat datang di Skripizee!",
        });

        router.push("/dashboard");
      }
    } catch (error: any) {
      toast.error("Registrasi gagal", {
        description: error.response?.data?.error || "Terjadi kesalahan",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,var(--bg-soft)_0%,var(--bg-white)_50%,var(--primary-light)_100%)] p-4">
      <div className="animate-scaleIn relative w-full max-w-[440px]">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="mb-2 inline-flex items-center gap-2 no-underline">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[linear-gradient(135deg,var(--primary),var(--primary-dark))] text-white">
              <Sparkles size={22} />
            </div>
            <span className="font-['Poppins'] text-2xl font-bold text-[color:var(--primary-dark)]">
              Skripizee
            </span>
          </Link>
        </div>

        {/* Card */}
        <div className="card card-lg">
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-2xl font-bold">Buat Akun Baru</h1>
            <p className="text-sm text-[color:var(--text-muted)]">
              Mulai perjalanan skripsi Anda dengan AI
            </p>
          </div>

          {/* Google Register */}
          <button type="button" className="btn btn-secondary mb-6 w-full">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Daftar dengan Google
          </button>

          <div className="mb-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs tracking-wider text-[color:var(--text-light)] uppercase">
              atau
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} aria-busy={isLoading} noValidate>
            <div className="mb-4">
              <label htmlFor="name" className="label">
                Nama Lengkap
              </label>
              <div className="relative">
                <User
                  size={16}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[color:var(--text-light)]"
                />
                <input
                  id="name"
                  type="text"
                  className={clsx("input input-icon-left", errors.name && "input-error")}
                  placeholder="Ahmad Fauzi"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  {...register("name")}
                />
              </div>
              {errors.name && (
                <p id="name-error" className="mt-1 text-xs text-[color:var(--error)]">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="email" className="label">
                Email
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[color:var(--text-light)]"
                />
                <input
                  id="email"
                  type="email"
                  className={clsx("input input-icon-left", errors.email && "input-error")}
                  placeholder="nama@university.ac.id"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p id="email-error" className="mt-1 text-xs text-[color:var(--error)]">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="university" className="label">
                Universitas
              </label>
              <div className="relative">
                <GraduationCap
                  size={16}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[color:var(--text-light)]"
                />
                <input
                  id="university"
                  type="text"
                  className={clsx("input input-icon-left", errors.university && "input-error")}
                  placeholder="Universitas Indonesia"
                  aria-invalid={!!errors.university}
                  aria-describedby={errors.university ? "university-error" : undefined}
                  {...register("university")}
                />
              </div>
              {errors.university && (
                <p id="university-error" className="mt-1 text-xs text-[color:var(--error)]">
                  {errors.university.message}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="department" className="label">
                Jurusan
              </label>
              <select
                id="department"
                className={clsx("input cursor-pointer", errors.department && "input-error")}
                aria-invalid={!!errors.department}
                aria-describedby={errors.department ? "department-error" : undefined}
                {...register("department")}
              >
                <option value="">Pilih jurusan...</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {errors.department && (
                <p id="department-error" className="mt-1 text-xs text-[color:var(--error)]">
                  {errors.department.message}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[color:var(--text-light)]"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className={clsx(
                    "input input-icon-left input-icon-right",
                    errors.password && "input-error"
                  )}
                  placeholder="Minimal 6 karakter"
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute top-1/2 right-[14px] flex -translate-y-1/2 cursor-pointer p-0 text-[color:var(--text-light)]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="mt-1 text-xs text-[color:var(--error)]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="mb-6">
              <label htmlFor="confirmPassword" className="label">
                Konfirmasi Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2 text-[color:var(--text-light)]"
                />
                <input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  className={clsx(
                    "input input-icon-left",
                    errors.confirmPassword && "input-error"
                  )}
                  placeholder="Ulangi password"
                  aria-invalid={!!errors.confirmPassword}
                  aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
                  {...register("confirmPassword")}
                />
              </div>
              {errors.confirmPassword && (
                <p id="confirmPassword-error" className="mt-1 text-xs text-[color:var(--error)]">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span
                    aria-hidden
                    className="h-[18px] w-[18px] animate-[spin_0.8s_linear_infinite] rounded-full border-2 border-white/30 border-t-white"
                  />
                  Membuat akun...
                </>
              ) : (
                <>
                  Daftar Sekarang
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-[color:var(--text-muted)]">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-medium text-[color:var(--primary)]">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  );
}
