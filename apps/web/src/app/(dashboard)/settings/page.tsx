"use client";

/**
 * =========================================
 * Skripizee — Settings Page
 * -----------------------------------------
 * Account settings with profile, notifications,
 * security, and subscription management.
 * =========================================
 */

import { Settings, User, Bell, Shield, CreditCard, Save, RefreshCw, Check, Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { apiClient } from "@/lib/axios";
import { toast } from "sonner";

const TABS = [
  { key: "profile", label: "Profil", icon: User },
  { key: "notifications", label: "Notifikasi", icon: Bell },
  { key: "security", label: "Keamanan", icon: Shield },
  { key: "subscription", label: "Langganan", icon: CreditCard },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const { user } = useAuthStore();

  // Profile state
  const [name, setName] = useState("");
  const [university, setUniversity] = useState("");
  const [department, setDepartment] = useState("");
  const [faculty, setFaculty] = useState("");
  const [studentId, setStudentId] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Security state
  const [showPassword, setShowPassword] = useState(false);

  // Notification prefs
  const [notifPrefs, setNotifPrefs] = useState({
    emailReminder: true,
    deadlineAlert: true,
    weeklyProgress: false,
    aiSuggestions: true,
  });

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setUniversity(user.university || "");
      setDepartment(user.department || "");
      setFaculty(user.faculty || "");
      setStudentId(user.studentId || "");
    }
  }, [user]);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      await apiClient.put("/users/me", {
        name, university, department, faculty, studentId,
      });
      toast.success("Profil berhasil disimpan");
    } catch (error: any) {
      toast.error("Gagal menyimpan", { description: error.response?.data?.error || error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <Settings size={20} style={{ color: "var(--text-muted)" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Pengaturan</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Pengaturan Akun</h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "1.5rem" }}>
        {/* Sidebar */}
        <div className="card" style={{ padding: "0.75rem", height: "fit-content" }}>
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setActiveTab(key)} style={{
              display: "flex", alignItems: "center", gap: "0.75rem",
              padding: "0.625rem 0.875rem", borderRadius: "var(--radius-md)", border: "none",
              cursor: "pointer", width: "100%", textAlign: "left", fontSize: "0.8125rem",
              fontWeight: activeTab === key ? 500 : 400,
              background: activeTab === key ? "var(--primary-light)" : "transparent",
              color: activeTab === key ? "var(--primary-dark)" : "var(--text-muted)",
              transition: "all var(--transition-fast)",
            }}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="card animate-fadeIn">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <div>
              <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, marginBottom: "1.5rem" }}>Informasi Profil</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label className="label">Nama Lengkap</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input" defaultValue={user?.email || ""} disabled style={{ opacity: 0.6 }} />
                </div>
                <div>
                  <label className="label">Universitas</label>
                  <input className="input" value={university} onChange={(e) => setUniversity(e.target.value)} placeholder="Universitas Indonesia" />
                </div>
                <div>
                  <label className="label">Jurusan</label>
                  <input className="input" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Sistem Informasi" />
                </div>
                <div>
                  <label className="label">NIM</label>
                  <input className="input" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="2021234001" />
                </div>
                <div>
                  <label className="label">Fakultas</label>
                  <input className="input" value={faculty} onChange={(e) => setFaculty(e.target.value)} placeholder="Ilmu Komputer" />
                </div>
              </div>
              <button className="btn btn-primary" style={{ marginTop: "1.5rem" }} onClick={handleSaveProfile} disabled={isSaving}>
                {isSaving ? <><RefreshCw size={16} style={{ animation: "spin-slow 1s linear infinite" }} /> Menyimpan...</> : <><Save size={16} /> Simpan Perubahan</>}
              </button>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <div>
              <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, marginBottom: "1.5rem" }}>Preferensi Notifikasi</h3>
              {[
                { key: "emailReminder" as const, label: "Pengingat Email Bimbingan", desc: "Notifikasi email saat jadwal bimbingan mendekat" },
                { key: "deadlineAlert" as const, label: "Alert Deadline", desc: "Peringatan sebelum deadline submission" },
                { key: "weeklyProgress" as const, label: "Laporan Mingguan", desc: "Ringkasan progress skripsi setiap minggu" },
                { key: "aiSuggestions" as const, label: "Saran AI", desc: "Rekomendasi AI untuk meningkatkan kualitas skripsi" },
              ].map(({ key, label, desc }) => (
                <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 0", borderBottom: "1px solid var(--border)" }}>
                  <div>
                    <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>{label}</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{desc}</p>
                  </div>
                  <button
                    onClick={() => setNotifPrefs((p) => ({ ...p, [key]: !p[key] }))}
                    style={{
                      width: "44px", height: "24px", borderRadius: "12px",
                      border: "none", cursor: "pointer", position: "relative",
                      background: notifPrefs[key] ? "var(--primary)" : "var(--border)",
                      transition: "background 0.2s ease",
                    }}
                  >
                    <div style={{
                      width: "18px", height: "18px", borderRadius: "50%",
                      background: "white", position: "absolute", top: "3px",
                      left: notifPrefs[key] ? "23px" : "3px",
                      transition: "left 0.2s ease",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }} />
                  </button>
                </div>
              ))}
              <p style={{ fontSize: "0.75rem", color: "var(--text-light)", marginTop: "1rem" }}>
                Pengaturan notifikasi disimpan secara lokal di browser Anda.
              </p>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <div>
              <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, marginBottom: "1.5rem" }}>Keamanan Akun</h3>
              <div style={{ marginBottom: "1.5rem" }}>
                <label className="label">Password Saat Ini</label>
                <div style={{ position: "relative" }}>
                  <input className="input" type={showPassword ? "text" : "password"} placeholder="Masukkan password saat ini" style={{ paddingRight: "40px" }} />
                  <button onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-light)" }}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                <div>
                  <label className="label">Password Baru</label>
                  <input className="input" type="password" placeholder="Minimal 8 karakter" />
                </div>
                <div>
                  <label className="label">Konfirmasi Password</label>
                  <input className="input" type="password" placeholder="Ulangi password baru" />
                </div>
              </div>
              <button className="btn btn-primary"><Shield size={16} /> Ubah Password</button>

              <div style={{ marginTop: "2rem", padding: "1rem", background: "var(--bg-soft)", borderRadius: "var(--radius-md)" }}>
                <h4 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.5rem" }}>Sesi Aktif</h4>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <p style={{ fontSize: "0.8125rem", fontWeight: 500 }}>Browser ini</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-light)" }}>Login terakhir: Hari ini</p>
                  </div>
                  <span className="badge" style={{ background: "var(--success-light)", color: "#15803D" }}>Aktif</span>
                </div>
              </div>
            </div>
          )}

          {/* Subscription Tab */}
          {activeTab === "subscription" && (
            <div>
              <h3 style={{ fontSize: "1.0625rem", fontWeight: 600, marginBottom: "1.5rem" }}>Paket Langganan</h3>

              {/* Current plan */}
              <div style={{ padding: "1rem 1.25rem", background: "var(--primary-light)", borderRadius: "var(--radius-md)", marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: "0.75rem", color: "var(--primary)" }}>Paket Saat Ini</p>
                  <p style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary-dark)" }}>Free Plan</p>
                </div>
                <Check size={20} style={{ color: "var(--primary)" }} />
              </div>

              {/* Plans comparison */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                {[
                  { name: "Free", price: "Rp 0", features: ["5 generate/hari", "Export DOCX", "AI Dosen Chat"], current: true },
                  { name: "Pro", price: "Rp 49.000/bln", features: ["Unlimited generate", "Export DOCX + PPTX", "Semua AI fitur", "Priority support"], current: false },
                  { name: "Premium", price: "Rp 99.000/bln", features: ["Semua fitur Pro", "API access", "Team collaboration", "Plagiarism checker"], current: false },
                ].map((plan) => (
                  <div key={plan.name} style={{
                    padding: "1.25rem",
                    borderRadius: "var(--radius-md)",
                    border: plan.current ? "2px solid var(--primary)" : "1px solid var(--border)",
                    background: plan.current ? "var(--primary-light)" : "transparent",
                  }}>
                    <p style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.25rem" }}>{plan.name}</p>
                    <p style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)", marginBottom: "1rem" }}>{plan.price}</p>
                    {plan.features.map((f, i) => (
                      <div key={i} style={{ display: "flex", gap: "0.375rem", alignItems: "center", fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.375rem" }}>
                        <Check size={12} style={{ color: "var(--primary)", flexShrink: 0 }} /> {f}
                      </div>
                    ))}
                    <button
                      className={`btn btn-sm ${plan.current ? "btn-secondary" : "btn-primary"}`}
                      style={{ width: "100%", marginTop: "1rem" }}
                      disabled={plan.current}
                    >
                      {plan.current ? "Paket Aktif" : "Upgrade"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
