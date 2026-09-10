"use client";

/**
 * =========================================
 * Skripizee — Data Analysis Assistant
 * -----------------------------------------
 * AI-powered statistical analysis with
 * manual data input, method selection,
 * and interpretation results.
 * =========================================
 */

import { useState, useEffect, useRef } from "react";
import { BarChart3, Sparkles, RefreshCw, FileText, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { aiApi, DataAnalysisResponse } from "@/lib/api/ai";
import { apiClient } from "@/lib/axios";
import { useActiveThesis } from "@/lib/use-active-thesis";
import { toast } from "sonner";
import * as XLSX from "xlsx";

const METHODS = [
  { value: "Statistik Deskriptif", desc: "Mean, median, modus, std. deviasi" },
  { value: "Uji Validitas", desc: "Korelasi Pearson per item" },
  { value: "Uji Reliabilitas", desc: "Cronbach's Alpha" },
  { value: "Regresi Linear", desc: "Pengaruh X terhadap Y" },
  { value: "Korelasi", desc: "Hubungan antar variabel" },
  { value: "ANOVA", desc: "Beda mean antar kelompok" },
  { value: "SEM", desc: "Structural Equation Modeling" },
  { value: "PLS", desc: "Partial Least Square" },
];

export default function AnalysisPage() {
  const { thesis } = useActiveThesis();
  const [method, setMethod] = useState("");
  const [data, setData] = useState("");
  const [context, setContext] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DataAnalysisResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isCsv = file.type === "text/csv" || file.name.toLowerCase().endsWith(".csv");
    const isExcel = /\.(xlsx|xls)$/i.test(file.name);

    if (isCsv) {
      const reader = new FileReader();
      reader.onload = () => {
        setData(String(reader.result ?? ""));
        toast.info("CSV dimuat — klik Analisis Data untuk menghitung");
      };
      reader.readAsText(file);
    } else if (isExcel) {
      const reader = new FileReader();
      reader.onload = (e2) => {
        try {
          const workbook = XLSX.read(e2.target?.result as ArrayBuffer, { type: "array" });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const csv = XLSX.utils.sheet_to_csv(sheet);
          if (!csv.trim()) {
            toast.error("Sheet pertama kosong");
            return;
          }
          setData(csv.trim());
          toast.info("Excel dimuat (sheet pertama) — klik Analisis Data untuk menghitung");
        } catch {
          toast.error("Gagal membaca file Excel");
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      toast.error("Format file belum didukung. Gunakan CSV, XLSX, atau XLS.");
    }
    e.target.value = "";
  };

  // Restore the most recent saved analysis on revisit
  useEffect(() => {
    if (!thesis) return;
    const loadSaved = async () => {
      try {
        const res = await apiClient.get(`/thesis/${thesis.id}/data-analyses`);
        const latest = res.data?.data?.[0];
        if (latest?.result) {
          setResult(latest.result);
          setMethod(latest.method);
          setData(latest.data);
          setContext(latest.context || "");
          toast.info("Menampilkan analisis data tersimpan terakhir");
        }
      } catch (e) {
        console.warn("Gagal memuat analisis data", e);
      }
    };

    loadSaved();
  }, [thesis]);

  const handleAnalyze = async () => {
    if (!method) {
      toast.error("Pilih metode analisis");
      return;
    }
    if (!data.trim()) {
      toast.error("Masukkan data untuk dianalisis");
      return;
    }
    setIsAnalyzing(true);
    setResult(null);
    try {
      const res = await aiApi.computeData({
        method,
        data: data.trim(),
        context: context.trim() || undefined,
      });
      if (res.success && res.data) {
        setResult(res.data);
        toast.success("Analisis statistik selesai (dihitung langsung dari data)!");
        if (thesis) {
          apiClient
            .post(`/thesis/${thesis.id}/data-analyses`, {
              method,
              data: data.trim(),
              context: context.trim() || undefined,
              result: res.data,
            })
            .catch(() => undefined);
        }
      } else {
        toast.error("Gagal menganalisis", { description: res.error });
      }
    } catch (error: any) {
      toast.error("Gagal menganalisis", { description: error.response?.data?.error || error.message });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <BarChart3 size={20} style={{ color: "#14B8A6" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Analisis Data</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Data Analysis Assistant</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          Input data statistik dan dapatkan analisis lengkap dengan interpretasi AI
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: result ? "1fr 1fr" : "1fr", gap: "1.5rem" }}>
        {/* Input panel */}
        <div>
          {/* Method selection */}
          <div className="card animate-fadeInUp" style={{ marginBottom: "1rem" }}>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "1rem" }}>Metode Analisis</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem" }}>
              {METHODS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMethod(m.value)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    padding: "0.75rem",
                    borderRadius: "var(--radius-md)",
                    border: method === m.value ? "2px solid var(--primary)" : "1px solid var(--border)",
                    background: method === m.value ? "var(--primary-light)" : "transparent",
                    cursor: "pointer",
                    transition: "all var(--transition-fast)",
                  }}
                >
                  <span style={{ fontSize: "0.8125rem", fontWeight: method === m.value ? 600 : 400, color: method === m.value ? "var(--primary-dark)" : "var(--text-dark)" }}>
                    {m.value}
                  </span>
                  <span style={{ fontSize: "0.6875rem", color: "var(--text-light)", marginTop: "2px" }}>{m.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Data input */}
          <div className="card animate-fadeInUp" style={{ animationDelay: "100ms" }}>
            <div style={{ marginBottom: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <label className="label" style={{ marginBottom: 0 }}>Data Statistik *</label>
                <button className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
                  Upload CSV
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv,.xlsx,.xls"
                  style={{ display: "none" }}
                  onChange={handleFileUpload}
                />
              </div>
              <textarea
                className="input textarea"
                rows={6}
                placeholder={"Contoh format:\nN = 100\nMean X1 = 3.85, SD = 0.72\nMean X2 = 4.12, SD = 0.65\nMean Y = 3.95, SD = 0.81\nKorelasi X1-Y = 0.654\nKorelasi X2-Y = 0.721\nSig. = 0.000"}
                value={data}
                onChange={(e) => setData(e.target.value)}
                style={{ fontFamily: "monospace", fontSize: "0.8125rem" }}
              />
            </div>
            <div style={{ marginBottom: "1.5rem" }}>
              <label className="label">Konteks Penelitian (opsional)</label>
              <input className="input" placeholder="Contoh: Skripsi tentang pengaruh kualitas layanan terhadap kepuasan pelanggan" value={context} onChange={(e) => setContext(e.target.value)} />
            </div>
            <button className="btn btn-primary btn-lg" onClick={handleAnalyze} disabled={isAnalyzing || !method || !data.trim()} style={{ width: "100%" }}>
              {isAnalyzing ? <><RefreshCw size={18} style={{ animation: "spin-slow 1s linear infinite" }} /> Menganalisis...</> : <><Sparkles size={18} /> Analisis Data</>}
            </button>
          </div>
        </div>

        {/* Results panel */}
        {result && !isAnalyzing && (
          <div className="animate-fadeInUp">
            {/* Interpretation */}
            <div className="card" style={{ marginBottom: "1rem", borderLeft: "3px solid #14B8A6" }}>
              <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <FileText size={16} style={{ color: "#14B8A6" }} /> Interpretasi
              </h3>
              <p style={{ fontSize: "0.8125rem", lineHeight: 1.7, color: "var(--text-dark)" }}>{result.interpretation}</p>
            </div>

            {/* Results table */}
            <div className="card" style={{ marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem" }}>📊 Hasil Analisis</h3>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--border)" }}>
                      <th style={{ textAlign: "left", padding: "0.5rem 0.75rem", color: "var(--text-light)", fontWeight: 500 }}>Metrik</th>
                      <th style={{ textAlign: "center", padding: "0.5rem 0.75rem", color: "var(--text-light)", fontWeight: 500, width: "100px" }}>Nilai</th>
                      <th style={{ textAlign: "left", padding: "0.5rem 0.75rem", color: "var(--text-light)", fontWeight: 500 }}>Interpretasi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.results.map((r, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid var(--border-light, #f0f0f0)" }}>
                        <td style={{ padding: "0.625rem 0.75rem", fontWeight: 500, color: "var(--text-dark)" }}>{r.metric}</td>
                        <td style={{ padding: "0.625rem 0.75rem", textAlign: "center", fontWeight: 600, color: "var(--primary)", fontFamily: "monospace" }}>{r.value}</td>
                        <td style={{ padding: "0.625rem 0.75rem", color: "var(--text-muted)", lineHeight: 1.5 }}>{r.interpretation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Conclusion */}
            <div className="card" style={{ marginBottom: "1rem", background: "var(--bg-soft)" }}>
              <h3 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <CheckCircle2 size={14} style={{ color: "#15803D" }} /> Kesimpulan
              </h3>
              <p style={{ fontSize: "0.8125rem", lineHeight: 1.7, color: "var(--text-dark)" }}>{result.conclusion}</p>
            </div>

            {/* Recommendations */}
            <div className="card" style={{ borderLeft: "3px solid #F59E0B" }}>
              <h3 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <AlertCircle size={14} style={{ color: "#F59E0B" }} /> Rekomendasi
              </h3>
              {result.recommendations.map((rec, i) => (
                <div key={i} style={{ display: "flex", gap: "0.5rem", fontSize: "0.8125rem", marginBottom: "0.5rem", color: "var(--text-dark)", lineHeight: 1.5, alignItems: "flex-start" }}>
                  <ArrowRight size={12} style={{ flexShrink: 0, marginTop: "4px", color: "#F59E0B" }} /> {rec}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
