"use client";

/**
 * =========================================
 * Skripizee — Login Page
 * -----------------------------------------
 * Authentication page with email/password
 * login and Google OAuth integration.
 * Blue & White Minimal Enterprise Design.
 * =========================================
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import clsx from "clsx";
import { Sparkles, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { loginSchema, LoginFormValues } from "@/lib/validations/auth.schema";
import { authApi } from "@/lib/api/auth";
import { useAuthStore } from "@/store/auth.store";
import { toast } from "sonner";
import Cookies from "js-cookie";

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(data);
      if (response.success) {
        // Set tokens
        Cookies.set("accessToken", response.data.accessToken, { expires: 1 });
        Cookies.set("refreshToken", response.data.refreshToken, { expires: 7 });

        // Update global state
        setUser(response.data.user);

        toast.success("Login berhasil", {
          description: "Selamat datang kembali di Skripizee!",
        });

        router.push("/dashboard");
      }
    } catch (error: any) {
      toast.error("Gagal masuk", {
        description: error.response?.data?.error || "Email atau password salah",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#F8FAFC_0%,#FFFFFF_50%,#DBEAFE_100%)] p-4">
      {/* Background decorative elements */}
      <div
        aria-hidden
        className="pointer-events-none fixed -top-[300px] -right-[200px] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.08)_0%,transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -bottom-[200px] -left-[150px] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(30,64,175,0.06)_0%,transparent_70%)]"
      />

      <div className="animate-scaleIn relative w-full max-w-[440px]">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link href="/" className="mb-2 inline-flex items-center gap-2 no-underline">
            <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[linear-gradient(135deg,#2563EB,#1E40AF)] text-white">
              <Sparkles size={22} />
            </div>
            <span className="font-['DM_Sans'] text-2xl font-bold text-[#1E40AF]">
              Skripizee
            </span>
          </Link>
        </div>

        {/* Card — no border, soft shadow */}
        <div className="card card-lg">
          <div className="mb-8 text-center">
            <h1 className="mb-2 text-2xl font-bold">Selamat Datang Kembali</h1>
            <p className="text-sm text-[color:var(--text-muted)]">
              Masuk untuk melanjutkan skripsi Anda
            </p>
          </div>

          {/* Google Login */}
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
            Masuk dengan Google
          </button>

          {/* Divider — subtle, minimal */}
          <div className="mb-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs tracking-wider text-[color:var(--text-light)] uppercase">
              atau
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} aria-busy={isLoading} noValidate>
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

            <div className="mb-2">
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
                  placeholder="Masukkan password"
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

            <div className="mb-6 text-right">
              <button
                type="button"
                className="cursor-pointer text-[0.8125rem] font-medium text-[color:var(--primary)]"
              >
                Lupa password?
              </button>
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span
                    aria-hidden
                    className="h-[18px] w-[18px] animate-[spin_0.8s_linear_infinite] rounded-full border-2 border-white/30 border-t-white"
                  />
                  Memproses...
                </>
              ) : (
                <>
                  Masuk
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Sign up link */}
        <p className="mt-6 text-center text-sm text-[color:var(--text-muted)]">
          Belum punya akun?{" "}
          <Link href="/register" className="font-medium text-[color:var(--primary)]">
            Daftar Gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
