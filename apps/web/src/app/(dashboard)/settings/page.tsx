"use client";

/**
 * =========================================
 * Skripizee — Settings Page
 * -----------------------------------------
 * Account settings with profile, notifications,
 * security, and subscription management.
 * =========================================
 */

import { Settings, User, Bell, Shield, CreditCard, Save, RefreshCw, Check, Eye, EyeOff, QrCode } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import { apiClient } from "@/lib/axios";
import { PLANS, PAYMENT_METHODS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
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
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState("manual");
  const [orders, setOrders] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const res = await apiClient.get("/payments/orders");
        setOrders(res.data?.data ?? []);
      } catch (e) {
        console.warn("Gagal memuat riwayat pesanan", e);
      }
    };
    loadOrders();
  }, []);

  const handleCreateOrder = async () => {
    if (!selectedPlan) {
      toast.error("Pilih paket terlebih dahulu");
      return;
    }
    setIsCreating(true);
    try {
      const res = await apiClient.post("/payments/orders", { plan: selectedPlan, method: selectedMethod });
      toast.success("Pesanan dibuat", { description: `ID Pesanan: ${res.data?.data?.id}` });
      const ordersRes = await apiClient.get("/payments/orders");
      setOrders(ordersRes.data?.data ?? []);
    } catch (error: any) {
      toast.error("Gagal membuat pesanan", {
        description: error.response?.data?.error || error.message || "Server tidak tersedia",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleUploadProof = async (orderId: string, file?: File) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("proof", file);
    try {
      await apiClient.post(`/payments/orders/${orderId}/proof`, formData);
      toast.success("Bukti pembayaran diunggah");
      const ordersRes = await apiClient.get("/payments/orders");
      setOrders(ordersRes.data?.data ?? []);
    } catch (error: any) {
      toast.error("Gagal mengunggah bukti", {
        description: error.response?.data?.error || error.message || "Server tidak tersedia",
      });
    }
  };

  const orderStatusLabel = (status: string) => {
    switch (status) {
      case "PAID": return { label: "Lunas", color: "var(--success)", bg: "var(--success-light)" };
      case "REJECTED": return { label: "Ditolak", color: "var(--error)", bg: "var(--error-light)" };
      default: return { label: "Menunggu Verifikasi", color: "var(--warning)", bg: "var(--warning-light)" };
    }
  };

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
                  <p style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary-dark)" }}>
                    {PLANS.find((p) => p.key === user?.plan)?.name ?? (user?.plan === "FREE" ? "Tidak Ada" : user?.plan)}
                  </p>
                </div>
                <Check size={20} style={{ color: "var(--primary)" }} />
              </div>

              {/* Paid plans (no free tier) */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.5rem" }}>
                {PLANS.map((plan) => (
                  <div
                    key={plan.key}
                    onClick={() => setSelectedPlan(plan.key)}
                    style={{
                      padding: "1.25rem",
                      borderRadius: "var(--radius-md)",
                      border: selectedPlan === plan.key ? "2px solid var(--primary)" : "1px solid var(--border)",
                      background: selectedPlan === plan.key ? "var(--primary-light)" : "transparent",
                      cursor: "pointer",
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                      <p style={{ fontSize: "0.9375rem", fontWeight: 600 }}>{plan.name}</p>
                      {user?.plan === plan.key && <span className="badge badge-primary">Aktif</span>}
                    </div>
                    <p style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)", marginBottom: "0.5rem" }}>{plan.price}{plan.period}</p>
                    <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>{plan.quota} generate AI/hari</p>
                    {plan.features.map((f, i) => (
                      <div key={i} style={{ display: "flex", gap: "0.375rem", alignItems: "center", fontSize: "0.75rem", color: "var(--text-muted)", marginBottom: "0.375rem" }}>
                        <Check size={12} style={{ color: "var(--primary)", flexShrink: 0 }} /> {f}
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {/* Payment method */}
              {selectedPlan && (
                <div className="card" style={{ padding: "1.25rem", marginBottom: "1.5rem" }}>
                  <h4 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem" }}>Metode Pembayaran</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginBottom: "1rem" }}>
                    {PAYMENT_METHODS.map((m) => (
                      <button
                        key={m.key}
                        onClick={() => setSelectedMethod(m.key)}
                        className={`btn btn-sm ${selectedMethod === m.key ? "btn-primary" : "btn-secondary"}`}
                        style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.25rem", height: "auto", padding: "0.75rem" }}
                      >
                        <span style={{ fontWeight: 600 }}>{m.label}</span>
                        <span style={{ fontSize: "0.6875rem", opacity: 0.8 }}>{m.description}</span>
                      </button>
                    ))}
                  </div>

                  {selectedMethod === "qris" ? (
                    <div style={{ textAlign: "center", padding: "1rem" }}>
                      <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
                        Scan QRIS berikut menggunakan aplikasi m-banking atau e-wallet Anda (Midtrans), lalu klik tombol Buat Pesanan setelah pembayaran.
                      </p>
                      {!qrError ? (
                        <img
                          src="/qr-midtrans.png"
                          alt="QRIS Midtrans"
                          onError={() => setQrError(true)}
                          style={{ width: "220px", height: "220px", objectFit: "contain", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "white", padding: "0.5rem" }}
                        />
                      ) : (
                        <div style={{ padding: "2rem", border: "1px dashed var(--border)", borderRadius: "var(--radius-md)", color: "var(--text-muted)", fontSize: "0.8125rem" }}>
                          <QrCode size={32} style={{ marginBottom: "0.5rem" }} />
                          <p>Gambar QR belum tersedia. Letakkan file QR Anda di <code>apps/web/public/qr-midtrans.png</code> lalu muat ulang halaman.</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ padding: "1rem", background: "var(--bg-soft)", borderRadius: "var(--radius-md)", fontSize: "0.8125rem", lineHeight: 1.7 }}>
                      <p style={{ fontWeight: 600, marginBottom: "0.5rem" }}>Transfer ke rekening berikut:</p>
                      <p>Bank BCA — 1234567890<br />a.n. Skripizee</p>
                      <p style={{ color: "var(--text-muted)", marginTop: "0.5rem" }}>Buat pesanan di bawah, lalu admin akan memverifikasi pembayaran Anda.</p>
                    </div>
                  )}

                  <button className="btn btn-primary btn-lg" onClick={handleCreateOrder} disabled={isCreating} style={{ width: "100%", marginTop: "1rem" }}>
                    {isCreating ? (
                      <><RefreshCw size={16} style={{ animation: "spin-slow 1s linear infinite" }} /> Membuat pesanan...</>
                    ) : (
                      <>Buat Pesanan</>
                    )}
                  </button>
                </div>
              )}

              {/* Order history */}
              <div>
                <h4 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem" }}>Riwayat Pesanan</h4>
                {orders.length === 0 ? (
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>Belum ada pesanan.</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {orders.map((order) => {
                      const st = orderStatusLabel(order.status);
                      return (
                        <div key={order.id} className="card" style={{ padding: "0.875rem 1.25rem" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
                            <div>
                              <p style={{ fontSize: "0.8125rem", fontWeight: 600 }}>{order.plan} — {PLANS.find((p) => p.key === order.plan)?.price}</p>
                              <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>
                                {order.method === "qris" ? "QRIS" : "Transfer"} • {formatDate(order.createdAt)}
                              </p>
                            </div>
                            <span className="badge" style={{ background: st.bg, color: st.color }}>{st.label}</span>
                          </div>
                          {order.status === "PENDING" && (
                            <div style={{ marginTop: "0.75rem", display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
                              <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Bukti pembayaran:</label>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleUploadProof(order.id, e.target.files?.[0])}
                                style={{ fontSize: "0.75rem" }}
                              />
                            </div>
                          )}
                          {order.proofUrl && (
                            <a href={order.proofUrl} target="_blank" rel="noreferrer" style={{ fontSize: "0.75rem", color: "var(--primary)", marginTop: "0.5rem", display: "inline-block" }}>
                              Lihat bukti pembayaran
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
