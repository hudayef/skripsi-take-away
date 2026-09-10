"use client";

/**
 * ===================================================
 * Skripizee — Admin Dashboard
 * -----------------------------------------
 * Admin-only: overview, user list with AI usage/cost,
 * and payment order verification (approve/reject).
 * ===================================================
 */

import { useState, useEffect } from "react";
import { Shield, Users, Wallet, Coins, Check, X, RefreshCw, Download } from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useAuthStore } from "@/store/auth.store";
import { apiClient } from "@/lib/axios";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";

const rupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);

export default function AdminPage() {
  const { user } = useAuthStore();
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [dailyUsage, setDailyUsage] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try {
      const [ov, us, or, du] = await Promise.all([
        apiClient.get("/admin/overview"),
        apiClient.get("/admin/users"),
        apiClient.get("/admin/orders"),
        apiClient.get("/admin/usage/daily?days=14"),
      ]);
      setOverview(ov.data?.data);
      setUsers(us.data?.data ?? []);
      setOrders(or.data?.data ?? []);
      setDailyUsage(du.data?.data ?? []);
    } catch (error: any) {
      toast.error("Gagal memuat data admin", {
        description: error.response?.data?.error || error.message || "Server tidak tersedia",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verify = async (id: string, action: "approve" | "reject") => {
    try {
      await apiClient.put(`/admin/orders/${id}/verify`, { action });
      toast.success(action === "approve" ? "Pesanan disetujui — plan user diperbarui" : "Pesanan ditolak");
      await load();
    } catch (error: any) {
      toast.error("Gagal memverifikasi pesanan", {
        description: error.response?.data?.error || error.message || "Server tidak tersedia",
      });
    }
  };

  const downloadCsv = (filename: string, rows: string[][]) => {
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportUsersCsv = () => {
    downloadCsv("skripizee-users.csv", [
      ["Nama", "Email", "Universitas", "Jurusan", "Plan", "Skripsi", "Total Token", "Biaya AI (USD)"],
      ...users.map((u) => [
        u.name, u.email, u.university ?? "", u.department ?? "", u.plan,
        String(u._count?.theses ?? 0), String(u.totalTokens ?? 0), String(u.totalAiCost ?? 0),
      ]),
    ]);
  };

  const exportOrdersCsv = () => {
    downloadCsv("skripizee-orders.csv", [
      ["ID", "User", "Email", "Plan", "Amount (IDR)", "Metode", "Status", "Tanggal"],
      ...orders.map((o) => [
        o.id, o.user?.name ?? "", o.user?.email ?? "", o.plan, String(o.amount), o.method, o.status, o.createdAt,
      ]),
    ]);
  };

  if (user?.role !== "ADMIN") {
    return (
      <div className="card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
        <Shield size={40} style={{ margin: "0 auto 1rem", opacity: 0.5 }} />
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>Akses Ditolak</h2>
        <p>Halaman ini khusus untuk administrator.</p>
      </div>
    );
  }

  const statusBadge = (status: string) => {
    const map: Record<string, { label: string; bg: string; color: string }> = {
      PAID: { label: "Lunas", bg: "var(--success-light)", color: "#15803D" },
      REJECTED: { label: "Ditolak", bg: "var(--error-light)", color: "#B91C1C" },
      PENDING: { label: "Menunggu", bg: "var(--warning-light)", color: "#92400E" },
    };
    const s = map[status] ?? { label: status, bg: "var(--bg-muted)", color: "var(--text-muted)" };
    return <span className="badge" style={{ background: s.bg, color: s.color }}>{s.label}</span>;
  };

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
              <Shield size={20} style={{ color: "var(--primary)" }} />
              <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Admin</p>
            </div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Dashboard Admin</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
              Pantau pengguna, biaya AI, dan verifikasi pembayaran
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button className="btn btn-secondary btn-sm" onClick={exportUsersCsv}>
              <Download size={14} /> Users CSV
            </button>
            <button className="btn btn-secondary btn-sm" onClick={exportOrdersCsv}>
              <Download size={14} /> Orders CSV
            </button>
          </div>
        </div>
      </div>

      {isLoading && !overview ? (
        <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
          <RefreshCw size={20} style={{ animation: "spin-slow 1s linear infinite", marginBottom: "0.5rem" }} />
          <p>Memuat data...</p>
        </div>
      ) : (
        <>
          {/* Overview cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
            {[
              { label: "Total Pengguna", value: overview?.users ?? 0, icon: Users, color: "var(--primary)" },
              { label: "Pesanan (Pending)", value: overview?.pendingOrders ?? 0, icon: Wallet, color: "var(--warning)" },
              { label: "Pesanan Lunas", value: overview?.paidOrders ?? 0, icon: Check, color: "var(--success)" },
              { label: "Total Biaya AI", value: rupiah(overview?.totalAiCost ?? 0), icon: Coins, color: "#8B5CF6" },
              { label: "Total Pendapatan", value: rupiah(overview?.totalRevenue ?? 0), icon: Wallet, color: "#059669" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card" style={{ padding: "1.25rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem", color }}>
                  <Icon size={18} />
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{label}</p>
                </div>
                <p style={{ fontSize: "1.5rem", fontWeight: 700 }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Daily AI usage chart */}
          <div className="card" style={{ padding: "1.25rem", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "1rem" }}>
              Pemakaian AI Harian (14 hari)
            </h3>
            <div style={{ width: "100%", height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dailyUsage}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="calls" name="Panggilan" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" dataKey="cost" name="Biaya (USD)" stroke="#8B5CF6" strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Orders */}
          <div className="card" style={{ marginBottom: "1.5rem", overflow: "hidden" }}>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
              Pesanan Pembayaran ({orders.length})
            </h3>
            {orders.length === 0 ? (
              <p style={{ padding: "1.25rem", fontSize: "0.8125rem", color: "var(--text-muted)" }}>Belum ada pesanan.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--border)" }}>
                      <th style={{ textAlign: "left", padding: "0.625rem 1.25rem", color: "var(--text-light)", fontWeight: 500 }}>User</th>
                      <th style={{ textAlign: "left", padding: "0.625rem", color: "var(--text-light)", fontWeight: 500 }}>Plan</th>
                      <th style={{ textAlign: "left", padding: "0.625rem", color: "var(--text-light)", fontWeight: 500 }}>Metode</th>
                      <th style={{ textAlign: "left", padding: "0.625rem", color: "var(--text-light)", fontWeight: 500 }}>Status</th>
                      <th style={{ textAlign: "left", padding: "0.625rem", color: "var(--text-light)", fontWeight: 500 }}>Bukti</th>
                      <th style={{ textAlign: "left", padding: "0.625rem", color: "var(--text-light)", fontWeight: 500 }}>Tanggal</th>
                      <th style={{ textAlign: "right", padding: "0.625rem 1.25rem", color: "var(--text-light)", fontWeight: 500 }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} style={{ borderBottom: "1px solid var(--border-light, #f0f0f0)" }}>
                        <td style={{ padding: "0.625rem 1.25rem" }}>
                          <p style={{ fontWeight: 500 }}>{order.user?.name ?? "-"}</p>
                          <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>{order.user?.email ?? ""}</p>
                        </td>
                        <td style={{ padding: "0.625rem" }}>{order.plan} • {rupiah(order.amount)}</td>
                        <td style={{ padding: "0.625rem" }}>{order.method === "qris" ? "QRIS" : "Transfer"}</td>
                        <td style={{ padding: "0.625rem" }}>{statusBadge(order.status)}</td>
                        <td style={{ padding: "0.625rem" }}>
                          {order.proofUrl ? (
                            <a href={order.proofUrl} target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontSize: "0.75rem" }}>
                              Lihat
                            </a>
                          ) : (
                            <span style={{ color: "var(--text-light)" }}>-</span>
                          )}
                        </td>
                        <td style={{ padding: "0.625rem", color: "var(--text-muted)" }}>{formatDate(order.createdAt)}</td>
                        <td style={{ padding: "0.625rem 1.25rem", textAlign: "right" }}>
                          {order.status === "PENDING" && (
                            <div style={{ display: "inline-flex", gap: "0.375rem" }}>
                              <button className="btn btn-primary btn-sm" onClick={() => verify(order.id, "approve")} title="Setujui">
                                <Check size={14} /> Setujui
                              </button>
                              <button className="btn btn-ghost btn-sm" onClick={() => verify(order.id, "reject")} title="Tolak">
                                <X size={14} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Users */}
          <div className="card" style={{ overflow: "hidden" }}>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, padding: "1rem 1.25rem", borderBottom: "1px solid var(--border)" }}>
              Pengguna ({users.length})
            </h3>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    <th style={{ textAlign: "left", padding: "0.625rem 1.25rem", color: "var(--text-light)", fontWeight: 500 }}>Nama</th>
                    <th style={{ textAlign: "left", padding: "0.625rem", color: "var(--text-light)", fontWeight: 500 }}>Plan</th>
                    <th style={{ textAlign: "left", padding: "0.625rem", color: "var(--text-light)", fontWeight: 500 }}>Skripsi</th>
                    <th style={{ textAlign: "left", padding: "0.625rem", color: "var(--text-light)", fontWeight: 500 }}>Total Token</th>
                    <th style={{ textAlign: "right", padding: "0.625rem 1.25rem", color: "var(--text-light)", fontWeight: 500 }}>Biaya AI</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} style={{ borderBottom: "1px solid var(--border-light, #f0f0f0)" }}>
                      <td style={{ padding: "0.625rem 1.25rem" }}>
                        <p style={{ fontWeight: 500 }}>{u.name}</p>
                        <p style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>{u.email}</p>
                      </td>
                      <td style={{ padding: "0.625rem" }}>
                        <span className={`badge ${u.plan === "PREMIUM" ? "badge-primary" : ""}`}>{u.plan}</span>
                      </td>
                      <td style={{ padding: "0.625rem" }}>{u._count?.theses ?? 0}</td>
                      <td style={{ padding: "0.625rem" }}>{(u.totalTokens ?? 0).toLocaleString()}</td>
                      <td style={{ padding: "0.625rem 1.25rem", textAlign: "right", fontWeight: 600 }}>{rupiah(u.totalAiCost ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
