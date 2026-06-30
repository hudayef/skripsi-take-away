"use client";

/**
 * =========================================
 * Skripizee — Landing Page
 * -----------------------------------------
 * Marketing landing page with hero section,
 * features grid, how-it-works, pricing,
 * and call-to-action sections.
 * =========================================
 */

import Link from "next/link";
import {
  Sparkles,
  Lightbulb,
  FileText,
  BookOpen,
  GraduationCap,
  Presentation,
  BarChart3,
  Search,
  Quote,
  ClipboardList,
  MonitorPlay,
  Library,
  ArrowRight,
  Check,
  Star,
  Users,
  Zap,
  Shield,
  ChevronRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: Lightbulb,
    title: "Generator Judul",
    description: "AI menghasilkan 50 ide judul berdasarkan jurusan, minat, dan metode penelitian Anda.",
    color: "#F59E0B",
  },
  {
    icon: FileText,
    title: "Proposal Generator",
    description: "Buat proposal lengkap — latar belakang, rumusan masalah, tujuan, hingga hipotesis.",
    color: "#3B82F6",
  },
  {
    icon: BookOpen,
    title: "Skripsi Generator",
    description: "Generate Bab 1 sampai Bab 5 secara otomatis dengan struktur akademik standar.",
    color: "#22C55E",
  },
  {
    icon: Library,
    title: "Literature Review AI",
    description: "Upload jurnal PDF, AI membaca, meringkas, dan membuat sitasi otomatis.",
    color: "#8B5CF6",
  },
  {
    icon: Search,
    title: "Research Gap Detector",
    description: "AI menganalisis kekurangan penelitian terdahulu dan menemukan peluang baru.",
    color: "#EC4899",
  },
  {
    icon: GraduationCap,
    title: "AI Dosen Pembimbing",
    description: "Chatbot khusus yang mengoreksi, memberi saran, dan komentar seperti dosen.",
    color: "#6B8CAE",
  },
  {
    icon: ClipboardList,
    title: "Kuesioner Builder",
    description: "Buat kuesioner Likert, TAM, UTAUT, SERVQUAL secara otomatis.",
    color: "#F43F5E",
  },
  {
    icon: BarChart3,
    title: "Analisis Data",
    description: "Analisis statistik — regresi, ANOVA, SEM, PLS dengan interpretasi otomatis.",
    color: "#14B8A6",
  },
  {
    icon: Presentation,
    title: "Simulasi Sidang",
    description: "100+ pertanyaan penguji dengan jawaban, dan simulasi sidang interaktif.",
    color: "#F97316",
  },
  {
    icon: MonitorPlay,
    title: "PPT Generator",
    description: "Generate slide presentasi sidang 10-20 slide secara otomatis.",
    color: "#06B6D4",
  },
  {
    icon: Quote,
    title: "Citation Generator",
    description: "Buat sitasi APA 7, IEEE, Harvard, Chicago dari DOI atau URL jurnal.",
    color: "#84CC16",
  },
  {
    icon: Shield,
    title: "Plagiarisme Checker",
    description: "Periksa keaslian tulisan dan pastikan skripsi Anda bebas plagiarisme.",
    color: "#EF4444",
  },
];

const PRICING = [
  {
    name: "Starter",
    price: "Gratis",
    period: "",
    description: "Untuk mencoba fitur dasar",
    features: [
      "Generator 5 judul skripsi",
      "1 proposal generator",
      "AI Dosen — 10 chat/hari",
      "Citation generator dasar",
    ],
    cta: "Mulai Gratis",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "Rp 99K",
    period: "/bulan",
    description: "Untuk mahasiswa aktif mengerjakan skripsi",
    features: [
      "Generator 50 judul skripsi",
      "Unlimited proposal generator",
      "Generate Bab 1-5 lengkap",
      "AI Dosen — Unlimited chat",
      "Literature Review AI",
      "Research Gap Detector",
      "Citation generator semua format",
      "Kuesioner Builder",
      "Analisis Data dasar",
    ],
    cta: "Pilih Pro",
    highlighted: true,
  },
  {
    name: "Premium",
    price: "Rp 199K",
    period: "/bulan",
    description: "Untuk persiapan sidang lengkap",
    features: [
      "Semua fitur Pro",
      "Simulasi Sidang AI — 100 pertanyaan",
      "PPT Generator",
      "Analisis Data lengkap (SEM, PLS)",
      "Plagiarisme Checker",
      "Export Word & Excel",
      "Priority support",
      "Revisi unlimited",
    ],
    cta: "Pilih Premium",
    highlighted: false,
  },
];

const STATS = [
  { value: "50.000+", label: "Mahasiswa" },
  { value: "120.000+", label: "Skripsi Dibuat" },
  { value: "500+", label: "Universitas" },
  { value: "98%", label: "Tingkat Kepuasan" },
];

export default function LandingPage() {
  return (
    <div style={{ background: "var(--bg-white)", minHeight: "100vh" }}>
      {/* ======= Navbar ======= */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: "72px",
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 2rem",
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "var(--radius-md)",
              background: "linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
            }}
          >
            <Sparkles size={20} />
          </div>
          <span
            style={{
              fontSize: "1.375rem",
              fontWeight: 700,
              fontFamily: "'Poppins', sans-serif",
              color: "var(--primary-dark)",
            }}
          >
            Skripizee
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <Link
            href="/login"
            className="btn btn-ghost"
            style={{ color: "var(--text-dark)" }}
          >
            Masuk
          </Link>
          <Link href="/register" className="btn btn-primary">
            Daftar Gratis
            <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      {/* ======= Hero Section ======= */}
      <section
        style={{
          paddingTop: "160px",
          paddingBottom: "100px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background gradient orbs */}
        <div
          style={{
            position: "absolute",
            top: "-200px",
            left: "50%",
            transform: "translateX(-50%)",
            width: "800px",
            height: "800px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(107,140,174,0.12) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "100px",
            right: "-200px",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(47,79,111,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            maxWidth: "800px",
            margin: "0 auto",
            padding: "0 2rem",
            position: "relative",
          }}
        >
          <div
            className="badge badge-primary animate-fadeIn"
            style={{
              marginBottom: "1.5rem",
              padding: "0.375rem 1rem",
              fontSize: "0.8125rem",
              gap: "0.375rem",
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <Sparkles size={14} />
            Powered by AI — GPT-4o
          </div>

          <h1
            className="animate-fadeInUp"
            style={{
              fontSize: "clamp(2.25rem, 5vw, 3.5rem)",
              fontWeight: 800,
              lineHeight: 1.15,
              marginBottom: "1.5rem",
              letterSpacing: "-0.03em",
            }}
          >
            Selesaikan Skripsi Anda{" "}
            <span className="gradient-text">10x Lebih Cepat</span> dengan
            Bantuan AI
          </h1>

          <p
            className="animate-fadeInUp delay-100"
            style={{
              fontSize: "1.125rem",
              color: "var(--text-muted)",
              lineHeight: 1.7,
              marginBottom: "2.5rem",
              maxWidth: "640px",
              margin: "0 auto 2.5rem",
            }}
          >
            Platform AI pertama di Indonesia yang membantu mahasiswa menyusun
            skripsi dari judul hingga sidang. Generator otomatis, dosen AI, dan
            simulasi sidang — semua dalam satu platform.
          </p>

          <div
            className="animate-fadeInUp delay-200"
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link href="/register" className="btn btn-primary btn-lg">
              Mulai Gratis Sekarang
              <ArrowRight size={18} />
            </Link>
            <Link href="#features" className="btn btn-secondary btn-lg">
              Lihat Fitur
            </Link>
          </div>

          {/* Stats */}
          <div
            className="animate-fadeInUp delay-300"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "2rem",
              marginTop: "4rem",
              padding: "2rem",
              background: "var(--bg-soft)",
              borderRadius: "var(--radius-xl)",
              border: "1px solid var(--border)",
            }}
          >
            {STATS.map((stat) => (
              <div key={stat.label} style={{ textAlign: "center" }}>
                <p
                  style={{
                    fontSize: "1.75rem",
                    fontWeight: 700,
                    color: "var(--primary-dark)",
                    fontFamily: "'Poppins', sans-serif",
                  }}
                >
                  {stat.value}
                </p>
                <p
                  style={{
                    fontSize: "0.8125rem",
                    color: "var(--text-muted)",
                    marginTop: "0.25rem",
                  }}
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======= Features Section ======= */}
      <section
        id="features"
        style={{
          padding: "80px 2rem",
          background: "var(--bg-soft)",
        }}
      >
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <div
              className="badge badge-primary"
              style={{
                marginBottom: "1rem",
                display: "inline-flex",
                padding: "0.375rem 1rem",
              }}
            >
              <Zap size={14} style={{ marginRight: "0.375rem" }} />
              14 Fitur AI
            </div>
            <h2
              style={{
                fontSize: "2.25rem",
                fontWeight: 700,
                marginBottom: "1rem",
              }}
            >
              Semua yang Anda Butuhkan untuk Skripsi
            </h2>
            <p
              style={{
                color: "var(--text-muted)",
                maxWidth: "600px",
                margin: "0 auto",
                fontSize: "1.0625rem",
              }}
            >
              Dari menentukan judul hingga simulasi sidang, Skripizee
              menyediakan tools AI lengkap untuk mahasiswa.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "1.25rem",
            }}
          >
            {FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="card card-interactive animate-fadeInUp"
                  style={{
                    animationDelay: `${index * 50}ms`,
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "var(--radius-md)",
                      background: `${feature.color}15`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: feature.color,
                    }}
                  >
                    <Icon size={24} />
                  </div>
                  <div>
                    <h3
                      style={{
                        fontSize: "1.0625rem",
                        fontWeight: 600,
                        marginBottom: "0.375rem",
                      }}
                    >
                      {feature.title}
                    </h3>
                    <p
                      style={{
                        fontSize: "0.875rem",
                        color: "var(--text-muted)",
                        lineHeight: 1.6,
                      }}
                    >
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======= How It Works ======= */}
      <section style={{ padding: "80px 2rem", background: "var(--bg-white)" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <h2
              style={{
                fontSize: "2.25rem",
                fontWeight: 700,
                marginBottom: "1rem",
              }}
            >
              Cara Kerja Skripizee
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "1.0625rem" }}>
              3 langkah mudah untuk memulai skripsi Anda
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "2rem",
            }}
          >
            {[
              {
                step: "01",
                title: "Input Data",
                description:
                  "Masukkan jurusan, minat penelitian, dan metode yang ingin digunakan.",
              },
              {
                step: "02",
                title: "AI Generate",
                description:
                  "AI akan menghasilkan judul, proposal, dan bab-bab skripsi secara otomatis.",
              },
              {
                step: "03",
                title: "Review & Edit",
                description:
                  "Review hasil AI, edit sesuai kebutuhan, dan konsultasikan dengan AI Dosen.",
              },
            ].map((item, index) => (
              <div
                key={item.step}
                style={{
                  textAlign: "center",
                  padding: "2rem 1.5rem",
                }}
              >
                <div
                  style={{
                    width: "64px",
                    height: "64px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, var(--primary), var(--primary-dark))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1.5rem",
                    color: "white",
                    fontSize: "1.25rem",
                    fontWeight: 700,
                    fontFamily: "'Poppins', sans-serif",
                  }}
                >
                  {item.step}
                </div>
                <h3
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    marginBottom: "0.75rem",
                  }}
                >
                  {item.title}
                </h3>
                <p
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.9375rem",
                    lineHeight: 1.6,
                  }}
                >
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======= Pricing Section ======= */}
      <section
        id="pricing"
        style={{
          padding: "80px 2rem",
          background: "var(--bg-soft)",
        }}
      >
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
            <h2
              style={{
                fontSize: "2.25rem",
                fontWeight: 700,
                marginBottom: "1rem",
              }}
            >
              Pilih Paket yang Tepat
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "1.0625rem" }}>
              Mulai gratis, upgrade kapan saja
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "1.5rem",
              alignItems: "start",
            }}
          >
            {PRICING.map((plan) => (
              <div
                key={plan.name}
                className="card"
                style={{
                  padding: "2rem",
                  position: "relative",
                  border: plan.highlighted
                    ? "2px solid var(--primary)"
                    : "1px solid var(--border)",
                  boxShadow: plan.highlighted ? "var(--shadow-glow)" : undefined,
                  transform: plan.highlighted ? "scale(1.03)" : undefined,
                }}
              >
                {plan.highlighted && (
                  <div
                    style={{
                      position: "absolute",
                      top: "-12px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "linear-gradient(135deg, var(--primary), var(--primary-dark))",
                      color: "white",
                      padding: "0.25rem 1rem",
                      borderRadius: "var(--radius-full)",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    <Star size={12} style={{ display: "inline", marginRight: "4px", verticalAlign: "middle" }} />
                    Paling Populer
                  </div>
                )}
                <h3
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    marginBottom: "0.25rem",
                  }}
                >
                  {plan.name}
                </h3>
                <p
                  style={{
                    fontSize: "0.8125rem",
                    color: "var(--text-muted)",
                    marginBottom: "1.25rem",
                  }}
                >
                  {plan.description}
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "0.25rem",
                    marginBottom: "1.5rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "2.5rem",
                      fontWeight: 700,
                      fontFamily: "'Poppins', sans-serif",
                      color: "var(--text-dark)",
                    }}
                  >
                    {plan.price}
                  </span>
                  <span
                    style={{
                      fontSize: "0.875rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    {plan.period}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                    marginBottom: "1.75rem",
                  }}
                >
                  {plan.features.map((feat) => (
                    <div
                      key={feat}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "0.5rem",
                        fontSize: "0.875rem",
                        color: "var(--text-dark)",
                      }}
                    >
                      <Check
                        size={16}
                        style={{
                          color: "var(--success)",
                          marginTop: "2px",
                          flexShrink: 0,
                        }}
                      />
                      {feat}
                    </div>
                  ))}
                </div>
                <Link
                  href="/register"
                  className={`btn ${plan.highlighted ? "btn-primary" : "btn-secondary"}`}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  {plan.cta}
                  <ChevronRight size={16} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======= CTA Section ======= */}
      <section
        style={{
          padding: "80px 2rem",
          background: "linear-gradient(135deg, var(--primary-darker) 0%, var(--primary-dark) 100%)",
          color: "white",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <h2
            style={{
              fontSize: "2.25rem",
              fontWeight: 700,
              marginBottom: "1rem",
              color: "white",
            }}
          >
            Siap Menyelesaikan Skripsi?
          </h2>
          <p
            style={{
              fontSize: "1.0625rem",
              opacity: 0.85,
              marginBottom: "2rem",
              lineHeight: 1.7,
              color: "rgba(255,255,255,0.85)",
            }}
          >
            Bergabung dengan ribuan mahasiswa yang sudah menggunakan Skripizee
            untuk mempercepat penyelesaian skripsi mereka.
          </p>
          <Link
            href="/register"
            className="btn btn-lg"
            style={{
              background: "white",
              color: "var(--primary-dark)",
              fontWeight: 600,
            }}
          >
            Daftar Gratis Sekarang
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ======= Footer ======= */}
      <footer
        style={{
          padding: "3rem 2rem 2rem",
          background: "var(--bg-dark)",
          color: "rgba(255,255,255,0.7)",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "2rem",
          }}
        >
          <div style={{ maxWidth: "300px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                marginBottom: "1rem",
              }}
            >
              <Sparkles size={20} style={{ color: "var(--primary)" }} />
              <span
                style={{
                  fontWeight: 700,
                  fontSize: "1.25rem",
                  color: "white",
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Skripizee
              </span>
            </div>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.7 }}>
              Platform AI untuk membantu mahasiswa Indonesia menyelesaikan
              skripsi dengan lebih cepat dan berkualitas.
            </p>
          </div>
          <div>
            <h4 style={{ color: "white", fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem" }}>
              Platform
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.875rem" }}>
              <a href="#features" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>Fitur</a>
              <a href="#pricing" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>Harga</a>
              <a href="#" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>FAQ</a>
            </div>
          </div>
          <div>
            <h4 style={{ color: "white", fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem" }}>
              Legal
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.875rem" }}>
              <a href="#" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>Privacy Policy</a>
              <a href="#" style={{ color: "rgba(255,255,255,0.6)", textDecoration: "none" }}>Terms of Service</a>
            </div>
          </div>
        </div>
        <div
          style={{
            maxWidth: "1200px",
            margin: "2rem auto 0",
            paddingTop: "1.5rem",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            fontSize: "0.8125rem",
            textAlign: "center",
            color: "rgba(255,255,255,0.4)",
          }}
        >
          © 2026 Skripizee. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
