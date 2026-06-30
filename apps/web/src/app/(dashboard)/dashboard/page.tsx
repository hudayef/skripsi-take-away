"use client";

/**
 * =========================================
 * Skripizee — Dashboard Page
 * -----------------------------------------
 * Main dashboard showing thesis progress,
 * chapter status, recent activity, quick
 * actions, and notifications.
 * Blue & White Minimal Enterprise Design.
 * =========================================
 */

import Link from "next/link";
import {
  BookOpen,
  FileText,
  Lightbulb,
  GraduationCap,
  Clock,
  TrendingUp,
  ChevronRight,
  CheckCircle2,
  Circle,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Presentation,
  BarChart3,
  Edit3,
  MessageSquare,
} from "lucide-react";
import { CHAPTER_TITLES } from "@/lib/constants";
import { useAuthStore } from "@/store/auth.store";

/* Mock dashboard data */
const MOCK_STATS = {
  overallProgress: 35,
  chaptersCompleted: 1,
  totalChapters: 5,
  wordsWritten: 4250,
  daysActive: 14,
};

const MOCK_CHAPTERS = [
  { number: 1, title: "Pendahuluan", status: "COMPLETED" as const, progress: 100, wordCount: 2100 },
  { number: 2, title: "Tinjauan Pustaka", status: "IN_PROGRESS" as const, progress: 45, wordCount: 1350 },
  { number: 3, title: "Metodologi Penelitian", status: "DRAFT" as const, progress: 0, wordCount: 0 },
  { number: 4, title: "Hasil dan Pembahasan", status: "DRAFT" as const, progress: 0, wordCount: 0 },
  { number: 5, title: "Kesimpulan dan Saran", status: "DRAFT" as const, progress: 0, wordCount: 0 },
];

const MOCK_ACTIVITIES = [
  { id: "1", action: "Bab 1 — Latar belakang di-generate", time: "2 jam lalu", type: "success" as const },
  { id: "2", action: "Revisi Bab 1 dari AI Dosen", time: "5 jam lalu", type: "info" as const },
  { id: "3", action: "3 referensi jurnal ditambahkan", time: "1 hari lalu", type: "info" as const },
  { id: "4", action: "Deadline bimbingan dalam 3 hari", time: "Reminder", type: "warning" as const },
];

const QUICK_ACTIONS = [
  { label: "Generator Judul", href: "/judul", icon: Lightbulb, color: "#F59E0B", desc: "Cari ide judul baru" },
  { label: "Buat Proposal", href: "/proposal", icon: FileText, color: "#3B82F6", desc: "Generate proposal" },
  { label: "Tulis Skripsi", href: "/skripsi", icon: BookOpen, color: "#22C55E", desc: "Lanjut menulis bab" },
  { label: "Chat AI Dosen", href: "/dosen-ai", icon: MessageSquare, color: "#2563EB", desc: "Konsultasi skripsi" },
  { label: "Analisis Data", href: "/analysis", icon: BarChart3, color: "#14B8A6", desc: "Upload & analisis" },
  { label: "Simulasi Sidang", href: "/sidang", icon: Presentation, color: "#F97316", desc: "Latihan sidang" },
];

function getStatusIcon(status: string) {
  switch (status) {
    case "COMPLETED":
      return <CheckCircle2 size={18} style={{ color: "var(--success)" }} />;
    case "IN_PROGRESS":
      return <Edit3 size={18} style={{ color: "var(--primary)" }} />;
    default:
      return <Circle size={18} style={{ color: "var(--text-light)" }} />;
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "COMPLETED": return { text: "Selesai", className: "badge-success" };
    case "IN_PROGRESS": return { text: "Dalam Proses", className: "badge-primary" };
    default: return { text: "Belum Mulai", className: "badge-warning" };
  }
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const firstName = user?.name?.split(" ")[0] || "Mahasiswa";

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <Sparkles size={20} style={{ color: "var(--primary)" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500, fontFamily: "'DM Sans', sans-serif" }}>Dashboard</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>
          Selamat Datang, {firstName}! 👋
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          Skripsi Anda sudah {MOCK_STATS.overallProgress}% selesai. Teruskan semangat!
        </p>
      </div>

      {/* Stats cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        {[
          { label: "Progress Keseluruhan", value: `${MOCK_STATS.overallProgress}%`, icon: TrendingUp, color: "var(--primary)" },
          { label: "Bab Selesai", value: `${MOCK_STATS.chaptersCompleted} / ${MOCK_STATS.totalChapters}`, icon: BookOpen, color: "var(--success)" },
          { label: "Kata Ditulis", value: MOCK_STATS.wordsWritten.toLocaleString(), icon: FileText, color: "#8B5CF6" },
          { label: "Hari Aktif", value: `${MOCK_STATS.daysActive} hari`, icon: Clock, color: "var(--warning)" },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card animate-fadeInUp" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "var(--radius-md)",
                  background: `${stat.color}15`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: stat.color,
                  flexShrink: 0,
                }}
              >
                <Icon size={22} />
              </div>
              <div>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.125rem" }}>{stat.label}</p>
                <p style={{ fontSize: "1.375rem", fontWeight: 700, color: "var(--text-dark)", fontFamily: "'DM Sans', sans-serif" }}>{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main content grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "1.5rem" }}>
        {/* Left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Chapter progress */}
          <div className="card animate-fadeInUp delay-100">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
              <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>Progress Bab Skripsi</h3>
              <Link href="/skripsi" style={{ fontSize: "0.8125rem", color: "var(--primary)", fontWeight: 500, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                Lihat semua <ChevronRight size={14} />
              </Link>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {MOCK_CHAPTERS.map((chapter) => {
                const statusLabel = getStatusLabel(chapter.status);
                return (
                  <div
                    key={chapter.number}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "0.875rem 1rem",
                      background: "var(--bg-soft)",
                      borderRadius: "var(--radius-md)",
                      transition: "all var(--transition-fast)",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--bg-muted)";
                      e.currentTarget.style.transform = "translateX(4px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "var(--bg-soft)";
                      e.currentTarget.style.transform = "translateX(0)";
                    }}
                  >
                    {getStatusIcon(chapter.status)}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.375rem" }}>
                        <p style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--text-dark)" }}>
                          Bab {chapter.number} — {chapter.title}
                        </p>
                        <span className={`badge ${statusLabel.className}`}>{statusLabel.text}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div className="progress-bar" style={{ flex: 1, height: "6px" }}>
                          <div className="progress-bar-fill" style={{ width: `${chapter.progress}%` }} />
                        </div>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-light)", minWidth: "60px", textAlign: "right" }}>
                          {chapter.wordCount > 0 ? `${chapter.wordCount} kata` : "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card animate-fadeInUp delay-200">
            <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, marginBottom: "1.25rem", fontFamily: "'DM Sans', sans-serif" }}>Aksi Cepat</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}>
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "0.625rem",
                      padding: "1.25rem 0.75rem",
                      borderRadius: "var(--radius-md)",
                      background: "var(--bg-soft)",
                      textDecoration: "none",
                      textAlign: "center",
                      transition: "all var(--transition-fast)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = `${action.color}08`;
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = `0 4px 16px ${action.color}15`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "var(--bg-soft)";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "var(--radius-md)",
                        background: `${action.color}15`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: action.color,
                      }}
                    >
                      <Icon size={22} />
                    </div>
                    <div>
                      <p style={{ fontSize: "0.8125rem", fontWeight: 500, color: "var(--text-dark)" }}>
                        {action.label}
                      </p>
                      <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>
                        {action.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column — Activity & Deadlines */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Overall progress ring */}
          <div className="card animate-fadeInUp delay-100" style={{ textAlign: "center" }}>
            <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, marginBottom: "1.5rem", fontFamily: "'DM Sans', sans-serif" }}>Progress Keseluruhan</h3>
            <div style={{ position: "relative", width: "140px", height: "140px", margin: "0 auto 1.25rem" }}>
              <svg width="140" height="140" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="58" fill="none" stroke="var(--bg-muted)" strokeWidth="10" />
                <circle
                  cx="70"
                  cy="70"
                  r="58"
                  fill="none"
                  stroke="url(#progressGradient)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${MOCK_STATS.overallProgress * 3.64} 364`}
                  transform="rotate(-90 70 70)"
                  style={{ transition: "stroke-dasharray 1s ease" }}
                />
                <defs>
                  <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#1E40AF" />
                  </linearGradient>
                </defs>
              </svg>
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  textAlign: "center",
                }}
              >
                <p style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-dark)", fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>
                  {MOCK_STATS.overallProgress}%
                </p>
                <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>Selesai</p>
              </div>
            </div>
            <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
              {MOCK_STATS.chaptersCompleted} dari {MOCK_STATS.totalChapters} bab telah selesai
            </p>
          </div>

          {/* Recent Activity — No separator lines */}
          <div className="card animate-fadeInUp delay-200">
            <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, marginBottom: "1rem", fontFamily: "'DM Sans', sans-serif" }}>Aktivitas Terkini</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              {MOCK_ACTIVITIES.map((activity) => (
                <div
                  key={activity.id}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.75rem",
                    padding: "0.625rem 0.5rem",
                    borderRadius: "var(--radius-sm)",
                    transition: "background var(--transition-fast)",
                    cursor: "default",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "var(--bg-soft)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      marginTop: "6px",
                      flexShrink: 0,
                      background:
                        activity.type === "success"
                          ? "var(--success)"
                          : activity.type === "warning"
                          ? "var(--warning)"
                          : "var(--primary)",
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: "0.8125rem", color: "var(--text-dark)", lineHeight: 1.4 }}>
                      {activity.action}
                    </p>
                    <p style={{ fontSize: "0.6875rem", color: "var(--text-light)", marginTop: "0.125rem" }}>
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Dosen CTA */}
          <Link
            href="/dosen-ai"
            className="card card-interactive animate-fadeInUp delay-300"
            style={{
              background: "linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)",
              color: "white",
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "var(--radius-md)",
                background: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <GraduationCap size={24} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, fontSize: "0.9375rem", color: "white", marginBottom: "0.125rem", fontFamily: "'DM Sans', sans-serif" }}>
                Konsultasi AI Dosen
              </p>
              <p style={{ fontSize: "0.75rem", opacity: 0.85, color: "rgba(255,255,255,0.85)" }}>
                Tanyakan apa saja tentang skripsi Anda
              </p>
            </div>
            <ArrowRight size={18} style={{ opacity: 0.8 }} />
          </Link>
        </div>
      </div>
    </div>
  );
}
