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
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, var(--bg-soft) 0%, var(--bg-white) 50%, var(--primary-light) 100%)",
        padding: "2rem 1rem",
      }}
    >
      <div
        className="animate-scaleIn"
        style={{ width: "100%", maxWidth: "440px", position: "relative" }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              textDecoration: "none",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "var(--radius-md)",
                background: "linear-gradient(135deg, var(--primary), var(--primary-dark))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
              }}
            >
              <Sparkles size={22} />
            </div>
            <span
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                fontFamily: "'Poppins', sans-serif",
                color: "var(--primary-dark)",
              }}
            >
              Skripizee
            </span>
          </Link>
        </div>

        {/* Card */}
        <div
          className="card"
          style={{
            padding: "2.5rem 2rem",
            boxShadow: "var(--shadow-xl)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>
              Buat Akun Baru
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
              Mulai perjalanan skripsi Anda dengan AI
            </p>
          </div>

          {/* Google Register */}
          <button
            className="btn btn-secondary"
            style={{
              width: "100%",
              marginBottom: "1.5rem",
              padding: "0.75rem",
              justifyContent: "center",
              gap: "0.75rem",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Daftar dengan Google
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
            <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
            <span style={{ fontSize: "0.75rem", color: "var(--text-light)", textTransform: "uppercase", letterSpacing: "0.05em" }}>atau</span>
            <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: "1rem" }}>
              <label className="label">Nama Lengkap</label>
              <div style={{ position: "relative" }}>
                <User size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                <input type="text" className="input" placeholder="Ahmad Fauzi" {...register("name")} style={{ paddingLeft: "40px", borderColor: errors.name ? "var(--error)" : "" }} />
              </div>
              {errors.name && <p style={{ color: "var(--error)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.name.message}</p>}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label className="label">Email</label>
              <div style={{ position: "relative" }}>
                <Mail size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                <input type="email" className="input" placeholder="nama@university.ac.id" {...register("email")} style={{ paddingLeft: "40px", borderColor: errors.email ? "var(--error)" : "" }} />
              </div>
              {errors.email && <p style={{ color: "var(--error)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.email.message}</p>}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label className="label">Universitas</label>
              <div style={{ position: "relative" }}>
                <GraduationCap size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                <input type="text" className="input" placeholder="Universitas Indonesia" {...register("university")} style={{ paddingLeft: "40px", borderColor: errors.university ? "var(--error)" : "" }} />
              </div>
              {errors.university && <p style={{ color: "var(--error)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.university.message}</p>}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label className="label">Jurusan</label>
              <select className="input" {...register("department")} style={{ cursor: "pointer", borderColor: errors.department ? "var(--error)" : "" }}>
                <option value="">Pilih jurusan...</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              {errors.department && <p style={{ color: "var(--error)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.department.message}</p>}
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label className="label">Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                <input type={showPassword ? "text" : "password"} className="input" placeholder="Minimal 6 karakter" {...register("password")} style={{ paddingLeft: "40px", paddingRight: "40px", borderColor: errors.password ? "var(--error)" : "" }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-light)", padding: 0, display: "flex" }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p style={{ color: "var(--error)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.password.message}</p>}
            </div>

            <div style={{ marginBottom: "1.5rem" }}>
              <label className="label">Konfirmasi Password</label>
              <div style={{ position: "relative" }}>
                <Lock size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
                <input type={showPassword ? "text" : "password"} className="input" placeholder="Ulangi password" {...register("confirmPassword")} style={{ paddingLeft: "40px", paddingRight: "40px", borderColor: errors.confirmPassword ? "var(--error)" : "" }} />
              </div>
              {errors.confirmPassword && <p style={{ color: "var(--error)", fontSize: "0.75rem", marginTop: "0.25rem" }}>{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={isLoading} style={{ width: "100%", justifyContent: "center", opacity: isLoading ? 0.7 : 1 }}>
              {isLoading ? (
                <>
                  <div style={{ width: "18px", height: "18px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin-slow 0.8s linear infinite" }} />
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

        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.875rem", color: "var(--text-muted)" }}>
          Sudah punya akun?{" "}
          <Link href="/login" style={{ color: "var(--primary)", fontWeight: 500 }}>Masuk</Link>
        </p>
      </div>
    </div>
  );
}
