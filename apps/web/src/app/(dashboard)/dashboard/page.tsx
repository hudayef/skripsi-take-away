"use client";

/**
 * =========================================
 * Skripizee — Dashboard Page
 * -----------------------------------------
 * Main dashboard showing real thesis progress
 * (fetched from the API), chapter status,
 * recent activity from notifications, quick
 * actions, and notifications.
 * Blue & White Minimal Enterprise Design.
 * =========================================
 */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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
  ArrowRight,
  Sparkles,
  Presentation,
  BarChart3,
  Edit3,
  MessageSquare,
  PlusCircle,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { apiClient } from "@/lib/axios";
import { formatRelativeTime } from "@/lib/utils";
import { toast } from "sonner";

interface ChapterSummary {
  id: string;
  number: number;
  title: string;
  status: string;
  wordCount: number;
}

interface ThesisSummary {
  id: string;
  title: string;
  department: string;
  chapters: ChapterSummary[];
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

const QUICK_ACTIONS = [
  { label: "Generator Judul", href: "/judul", icon: Lightbulb, color: "#F59E0B", desc: "Cari ide judul baru" },
  { label: "Buat Proposal", href: "/proposal", icon: FileText, color: "#3B82F6", desc: "Generate proposal" },
  { label: "Tulis Skripsi", href: "/skripsi", icon: BookOpen, color: "#22C55E", desc: "Lanjut menulis bab" },
  { label: "Chat AI Dosen", href: "/dosen-ai", icon: MessageSquare, color: "#2563EB", desc: "Konsultasi skripsi" },
  { label: "Analisis Data", href: "/analysis", icon: BarChart3, color: "#14B8A6", desc: "Upload & analisis" },
  { label: "Simulasi Sidang", href: "/sidang", icon: Presentation, color: "#F97316", desc: "Latihan sidang" },
];

// Estimated progress per chapter status (content-based)
const CHAPTER_PROGRESS: Record<string, number> = {
  COMPLETED: 100,
  REVIEWING: 75,
  REVISED: 75,
  GENERATED: 50,
  IN_PROGRESS: 40,
  DRAFT: 0,
};

// Dot color per notification type
const ACTIVITY_COLORS: Record<string, string> = {
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
};

interface DashboardStats {
  overallProgress: number;
  chaptersCompleted: number;
  totalChapters: number;
  wordsWritten: number;
}

function computeStats(thesis: ThesisSummary | null): DashboardStats {
  if (!thesis) {
    return { overallProgress: 0, chaptersCompleted: 0, totalChapters: 0, wordsWritten: 0 };
  }
  const chapters = thesis.chapters ?? [];
  const totalChapters = chapters.length;
  const chaptersCompleted = chapters.filter((c) => c.status === "COMPLETED").length;
  const wordsWritten = chapters.reduce((sum, c) => sum + (c.wordCount || 0), 0);
  const progressSum = chapters.reduce((sum, c) => sum + (CHAPTER_PROGRESS[c.status] ?? 0), 0);
  const overallProgress = totalChapters > 0 ? Math.round(progressSum / totalChapters) : 0;
  return { overallProgress, chaptersCompleted, totalChapters, wordsWritten };
}

function getDaysActive(createdAt?: string): number {
  if (!createdAt) return 1;
  const diffMs = Date.now() - new Date(createdAt).getTime();
  return Math.max(1, Math.floor(diffMs / 86400000));
}

function getStatusIcon(status: string) {
  switch (status) {
    case "COMPLETED":
      return <CheckCircle2 size={18} style={{ color: "var(--success)" }} />;
    case "GENERATED":
    case "REVIEWING":
    case "REVISED":
    case "IN_PROGRESS":
      return <Edit3 size={18} style={{ color: "var(--primary)" }} />;
    default:
      return <Circle size={18} style={{ color: "var(--text-light)" }} />;
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "COMPLETED": return { text: "Selesai", className: "badge-success" };
    case "GENERATED":
    case "REVIEWING":
    case "REVISED":
    case "IN_PROGRESS": return { text: "Dalam Proses", className: "badge-primary" };
    default: return { text: "Belum Mulai", className: "badge-warning" };
  }
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const firstName = user?.name?.split(" ")[0] || "Mahasiswa";

  const [isLoading, setIsLoading] = useState(true);
  const [theses, setTheses] = useState<ThesisSummary[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const [thesisRes, notifRes] = await Promise.all([
          apiClient.get("/thesis"),
          apiClient.get("/users/notifications"),
        ]);
        if (cancelled) return;
        setTheses(thesisRes.data?.data ?? []);
        setNotifications(notifRes.data?.data ?? []);
      } catch (error: any) {
        if (!cancelled) {
          toast.error("Gagal memuat dashboard", {
            description: error.response?.data?.error || error.message || "Server tidak tersedia",
          });
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  // The most recently updated thesis (API returns theses ordered by updatedAt desc)
  const activeThesis = theses[0] ?? null;
  const stats = useMemo(() => computeStats(activeThesis), [activeThesis]);
  const daysActive = getDaysActive(user?.createdAt);

  const activities = notifications.map((n) => ({
    id: n.id,
    title: n.title,
    message: n.message,
    time: formatRelativeTime(n.createdAt),
    color: ACTIVITY_COLORS[n.type] ?? "var(--primary)",
  }));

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
          {isLoading
            ? "Memuat data skripsi Anda..."
            : activeThesis
            ? `Skripsi "${activeThesis.title}" sudah ${stats.overallProgress}% selesai. Teruskan semangat!`
            : "Mulai skripsi Anda dan pantau progresnya di sini."}
        </p>
      </div>

      {isLoading ? (
        /* Loading skeleton */
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="card">
                <div className="skeleton" style={{ height: "16px", width: "60%", marginBottom: "0.75rem" }} />
                <div className="skeleton" style={{ height: "24px", width: "40%" }} />
              </div>
            ))}
          </div>
          <div className="card">
            <div className="skeleton" style={{ height: "18px", width: "30%", marginBottom: "1rem" }} />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton" style={{ height: "56px", width: "100%", marginBottom: "0.5rem" }} />
            ))}
          </div>
        </div>
      ) : !activeThesis ? (
        /* Empty state — no thesis yet */
        <>
          <div
            className="card animate-fadeInUp"
            style={{ textAlign: "center", padding: "3.5rem 2rem", marginBottom: "1.5rem" }}
          >
            <div
              style={{
                width: "72px",
                height: "72px",
                borderRadius: "var(--radius-lg)",
                background: "var(--primary)12",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--primary)",
                margin: "0 auto 1.25rem",
              }}
            >
              <BookOpen size={32} />
            </div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: 600, fontFamily: "'DM Sans', sans-serif", marginBottom: "0.5rem" }}>
              Mulai Skripsi Anda
            </h3>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", maxWidth: "420px", margin: "0 auto 1.5rem" }}>
              Buat skripsi baru untuk mulai menulis bab 1–5, dan pantau progres serta kata yang sudah Anda tulis di sini.
            </p>
            <Link
              href="/skripsi"
              className="btn btn-primary"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", textDecoration: "none" }}
            >
              <PlusCircle size={18} /> Buat Skripsi Baru
            </Link>
          </div>

          {/* Quick Actions */}
          <div className="card animate-fadeInUp delay-100">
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
        </>
      ) : (
        <>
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
              { label: "Progress Keseluruhan", value: `${stats.overallProgress}%`, icon: TrendingUp, color: "var(--primary)" },
              { label: "Bab Selesai", value: `${stats.chaptersCompleted} / ${stats.totalChapters}`, icon: BookOpen, color: "var(--success)" },
              { label: "Kata Ditulis", value: stats.wordsWritten.toLocaleString(), icon: FileText, color: "#8B5CF6" },
              { label: "Hari Aktif", value: `${daysActive} hari`, icon: Clock, color: "var(--warning)" },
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
                  <div>
                    <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>Progress Bab Skripsi</h3>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>
                      {activeThesis.title} · {activeThesis.department}
                    </p>
                  </div>
                  <Link href="/skripsi" style={{ fontSize: "0.8125rem", color: "var(--primary)", fontWeight: 500, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                    Lihat semua <ChevronRight size={14} />
                  </Link>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {(activeThesis.chapters ?? [])
                    .slice()
                    .sort((a, b) => a.number - b.number)
                    .map((chapter) => {
                      const statusLabel = getStatusLabel(chapter.status);
                      const progress = CHAPTER_PROGRESS[chapter.status] ?? 0;
                      return (
                        <div
                          key={chapter.id}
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
                                <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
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
                      strokeDasharray={`${stats.overallProgress * 3.64} 364`}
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
                      {stats.overallProgress}%
                    </p>
                    <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>Selesai</p>
                  </div>
                </div>
                <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
                  {stats.chaptersCompleted} dari {stats.totalChapters} bab telah selesai
                </p>
              </div>

              {/* Recent Activity — from real notifications */}
              <div className="card animate-fadeInUp delay-200">
                <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, marginBottom: "1rem", fontFamily: "'DM Sans', sans-serif" }}>Aktivitas Terkini</h3>
                {activities.length === 0 ? (
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", padding: "0.5rem 0" }}>
                    Belum ada aktivitas. Mulai generate judul atau tulis bab pertama Anda!
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                    {activities.map((activity) => (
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
                            background: activity.color,
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: "0.8125rem", color: "var(--text-dark)", lineHeight: 1.4 }}>
                            {activity.title}
                          </p>
                          {activity.message && (
                            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", lineHeight: 1.4, marginTop: "0.125rem" }}>
                              {activity.message}
                            </p>
                          )}
                          <p style={{ fontSize: "0.6875rem", color: "var(--text-light)", marginTop: "0.125rem" }}>
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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
        </>
      )}
    </div>
  );
}