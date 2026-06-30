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
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #F8FAFC 0%, #FFFFFF 50%, #DBEAFE 100%)",
        padding: "1rem",
      }}
    >
      {/* Background decorative elements */}
      <div
        style={{
          position: "fixed",
          top: "-300px",
          right: "-200px",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "fixed",
          bottom: "-200px",
          left: "-150px",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(30,64,175,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        className="animate-scaleIn"
        style={{
          width: "100%",
          maxWidth: "440px",
          position: "relative",
        }}
      >
        {/* Logo */}
        <div
          style={{
            textAlign: "center",
            marginBottom: "2rem",
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              textDecoration: "none",
              marginBottom: "0.5rem",
            }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "var(--radius-md)",
                background: "linear-gradient(135deg, #2563EB, #1E40AF)",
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
                fontFamily: "'DM Sans', sans-serif",
                color: "#1E40AF",
              }}
            >
              Skripizee
            </span>
          </Link>
        </div>

        {/* Card — No border, soft shadow */}
        <div
          className="card"
          style={{
            padding: "2.5rem 2rem",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.08)",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "2rem" }}>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                marginBottom: "0.5rem",
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              Selamat Datang Kembali
            </h1>
            <p
              style={{
                color: "var(--text-muted)",
                fontSize: "0.875rem",
              }}
            >
              Masuk untuk melanjutkan skripsi Anda
            </p>
          </div>

          {/* Google Login — No border */}
          <button
            className="btn btn-secondary"
            style={{
              width: "100%",
              marginBottom: "1.5rem",
              padding: "0.75rem",
              justifyContent: "center",
              gap: "0.75rem",
              fontSize: "0.875rem",
              fontWeight: 500,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            <div style={{ flex: 1, height: "1px", background: "var(--bg-muted)" }} />
            <span
              style={{
                fontSize: "0.75rem",
                color: "var(--text-light)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              atau
            </span>
            <div style={{ flex: 1, height: "1px", background: "var(--bg-muted)" }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: "1rem" }}>
              <label className="label">Email</label>
              <div style={{ position: "relative" }}>
                <Mail
                  size={16}
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-light)",
                  }}
                />
                <input
                  type="email"
                  className="input"
                  placeholder="nama@university.ac.id"
                  {...register("email")}
                  style={{
                    paddingLeft: "42px",
                    ...(errors.email ? { boxShadow: "0 0 0 4px rgba(239,68,68,0.15)" } : {}),
                  }}
                />
              </div>
              {errors.email && (
                <p style={{ color: "var(--error)", fontSize: "0.75rem", marginTop: "0.25rem" }}>
                  {errors.email.message}
                </p>
              )}
            </div>

            <div style={{ marginBottom: "0.5rem" }}>
              <label className="label">Password</label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={16}
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-light)",
                  }}
                />
                <input
                  type={showPassword ? "text" : "password"}
                  className="input"
                  placeholder="Masukkan password"
                  {...register("password")}
                  style={{
                    paddingLeft: "42px",
                    paddingRight: "42px",
                    ...(errors.password ? { boxShadow: "0 0 0 4px rgba(239,68,68,0.15)" } : {}),
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--text-light)",
                    padding: 0,
                    display: "flex",
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p style={{ color: "var(--error)", fontSize: "0.75rem", marginTop: "0.25rem" }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            <div
              style={{
                textAlign: "right",
                marginBottom: "1.5rem",
              }}
            >
              <a
                href="#"
                style={{
                  fontSize: "0.8125rem",
                  color: "var(--primary)",
                  fontWeight: 500,
                }}
              >
                Lupa password?
              </a>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={isLoading}
              style={{
                width: "100%",
                justifyContent: "center",
                opacity: isLoading ? 0.7 : 1,
              }}
            >
              {isLoading ? (
                <>
                  <div
                    style={{
                      width: "18px",
                      height: "18px",
                      border: "2px solid rgba(255,255,255,0.3)",
                      borderTopColor: "white",
                      borderRadius: "50%",
                      animation: "spin-slow 0.8s linear infinite",
                    }}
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
        <p
          style={{
            textAlign: "center",
            marginTop: "1.5rem",
            fontSize: "0.875rem",
            color: "var(--text-muted)",
          }}
        >
          Belum punya akun?{" "}
          <Link
            href="/register"
            style={{ color: "var(--primary)", fontWeight: 500 }}
          >
            Daftar Gratis
          </Link>
        </p>
      </div>
    </div>
  );
}
