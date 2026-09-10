"use client";

/**
 * =========================================
 * Skripizee — Research Gap Detector
 * -----------------------------------------
 * AI-powered research gap analysis with
 * visual matrix, novelty score, and suggestions.
 * =========================================
 */

import { useState, useEffect } from "react";
import { Search, Sparkles, RefreshCw, AlertTriangle, CheckCircle2, XCircle, Lightbulb, Target } from "lucide-react";
import { aiApi, ResearchGapResponse } from "@/lib/api/ai";
import { apiClient } from "@/lib/axios";
import { useActiveThesis } from "@/lib/use-active-thesis";
import { toast } from "sonner";

export default function ResearchGapPage() {
  const { thesis } = useActiveThesis();
  const [topic, setTopic] = useState("");
  const [previousResearch, setPreviousResearch] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<ResearchGapResponse | null>(null);

  // Restore the most recent saved analysis on revisit
  useEffect(() => {
    if (!thesis) return;
    const loadSaved = async () => {
      try {
        const res = await apiClient.get(`/thesis/${thesis.id}/research-gaps`);
        const latest = res.data?.data?.[0];
        if (latest?.result) {
          setResult(latest.result);
          setTopic(latest.topic);
          setPreviousResearch(latest.previousResearch || "");
          toast.info("Menampilkan analisis research gap tersimpan terakhir");
        }
      } catch (e) {
        console.warn("Gagal memuat analisis research gap", e);
      }
    };

    loadSaved();
  }, [thesis]);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error("Masukkan topik penelitian");
      return;
    }
    setIsGenerating(true);
    setResult(null);
    try {
      const res = await aiApi.detectResearchGap({
        topic: topic.trim(),
        previousResearch: previousResearch.trim() || undefined,
      });
      if (res.success && res.data) {
        setResult(res.data);
        if (thesis) {
          try {
            await apiClient.post(`/thesis/${thesis.id}/research-gaps`, {
              topic: topic.trim(),
              previousResearch: previousResearch.trim() || undefined,
              result: res.data,
            });
            toast.success("Research gap berhasil dideteksi & tersimpan!");
          } catch (saveError: any) {
            toast.success("Research gap berhasil dideteksi!");
            toast.error("Gagal menyimpan analisis", {
              description: saveError.response?.data?.error || saveError.message || "Server tidak tersedia",
            });
          }
        } else {
          toast.success("Research gap berhasil dideteksi!");
        }
      } else {
        toast.error("Gagal mendeteksi", { description: res.error });
      }
    } catch (error: any) {
      toast.error("Gagal mendeteksi", { description: error.response?.data?.error || error.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const priorityColors = {
    HIGH: { bg: "#FEE2E2", text: "#B91C1C", label: "Tinggi" },
    MEDIUM: { bg: "var(--warning-light)", text: "#92400E", label: "Sedang" },
    LOW: { bg: "var(--bg-muted)", text: "var(--text-muted)", label: "Rendah" },
  };

  const getNoveltyColor = (score: number) => {
    if (score >= 80) return "#15803D";
    if (score >= 60) return "#2563EB";
    if (score >= 40) return "#D97706";
    return "#DC2626";
  };

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <Search size={20} style={{ color: "#EC4899" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Research Gap</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Research Gap Detector</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          AI menganalisis penelitian terdahulu untuk menemukan celah, novelty, dan peluang penelitian baru
        </p>
      </div>

      {/* Input */}
      {!result && (
        <div className="card animate-fadeInUp" style={{ maxWidth: "640px" }}>
          <div style={{ marginBottom: "1rem" }}>
            <label className="label">Topik Penelitian *</label>
            <input className="input" placeholder="Masukkan topik penelitian Anda..." value={topic} onChange={(e) => setTopic(e.target.value)} />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label className="label">Penelitian Terdahulu (opsional)</label>
            <textarea className="input textarea" placeholder="Daftar penelitian terdahulu yang sudah Anda kumpulkan (judul, penulis, tahun)..." rows={4} value={previousResearch} onChange={(e) => setPreviousResearch(e.target.value)} />
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={isGenerating || !topic.trim()}>
            {isGenerating ? <><RefreshCw size={18} style={{ animation: "spin-slow 1s linear infinite" }} /> Menganalisis...</> : <><Sparkles size={18} /> Analisis Research Gap</>}
          </button>
        </div>
      )}

      {isGenerating && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: "640px" }}>
          {[1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: "80px", borderRadius: "var(--radius-lg)" }} />)}
        </div>
      )}

      {/* Results */}
      {result && !isGenerating && (
        <div className="animate-fadeInUp">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 600 }}>Research Gap: &quot;{topic}&quot;</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => setResult(null)}>
              <RefreshCw size={14} /> Analisis Baru
            </button>
          </div>

          {/* Novelty Score */}
          <div className="card" style={{ marginBottom: "1rem", textAlign: "center", padding: "2rem" }}>
            <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>Novelty Score</p>
            <div style={{ position: "relative", width: "120px", height: "120px", margin: "0 auto 0.75rem" }}>
              <svg viewBox="0 0 36 36" style={{ width: "120px", height: "120px", transform: "rotate(-90deg)" }}>
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--border)" strokeWidth="3" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none" stroke={getNoveltyColor(result.noveltyScore)} strokeWidth="3"
                  strokeDasharray={`${result.noveltyScore}, 100`} strokeLinecap="round" />
              </svg>
              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
                <span style={{ fontSize: "1.75rem", fontWeight: 700, color: getNoveltyColor(result.noveltyScore) }}>{result.noveltyScore}</span>
              </div>
            </div>
            <p style={{ fontSize: "0.875rem", fontWeight: 500, color: getNoveltyColor(result.noveltyScore) }}>
              {result.noveltyScore >= 80 ? "Sangat Tinggi" : result.noveltyScore >= 60 ? "Baik" : result.noveltyScore >= 40 ? "Cukup" : "Rendah"}
            </p>
          </div>

          {/* Gaps */}
          <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Target size={16} style={{ color: "#EC4899" }} /> Celah Penelitian ({result.gaps.length})
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
            {result.gaps.map((gap, i) => {
              const pc = priorityColors[gap.priority] || priorityColors.MEDIUM;
              return (
                <div key={i} className="card" style={{ borderLeft: `3px solid ${pc.text}`, animation: `fadeInUp 0.3s ease ${i * 100}ms both` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <span className="badge" style={{ background: pc.bg, color: pc.text }}>{pc.label}</span>
                    <h4 style={{ fontSize: "0.9375rem", fontWeight: 600 }}>{gap.area}</h4>
                  </div>
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", lineHeight: 1.6, marginBottom: "0.5rem" }}>{gap.description}</p>
                  <div style={{ padding: "0.625rem 0.75rem", background: "var(--bg-soft)", borderRadius: "var(--radius-sm)", display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
                    <Lightbulb size={14} style={{ color: "#F59E0B", flexShrink: 0, marginTop: "2px" }} />
                    <p style={{ fontSize: "0.8125rem", color: "var(--text-dark)", lineHeight: 1.5 }}>{gap.opportunity}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Strengths & Weaknesses + Suggestions */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            <div className="card">
              <h3 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem", color: "#15803D" }}>
                <CheckCircle2 size={14} /> Kekuatan
              </h3>
              {result.existingStrengths.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: "0.5rem", fontSize: "0.8125rem", marginBottom: "0.375rem", color: "var(--text-dark)" }}>
                  <span style={{ color: "#15803D" }}>✓</span> {s}
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem", color: "#DC2626" }}>
                <XCircle size={14} /> Kelemahan
              </h3>
              {result.existingWeaknesses.map((w, i) => (
                <div key={i} style={{ display: "flex", gap: "0.5rem", fontSize: "0.8125rem", marginBottom: "0.375rem", color: "var(--text-dark)" }}>
                  <span style={{ color: "#DC2626" }}>✗</span> {w}
                </div>
              ))}
            </div>
          </div>

          {/* Suggestions */}
          <div className="card" style={{ borderLeft: "3px solid #F59E0B" }}>
            <h3 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Lightbulb size={14} style={{ color: "#F59E0B" }} /> Saran Arah Penelitian
            </h3>
            {result.suggestions.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: "0.5rem", fontSize: "0.8125rem", marginBottom: "0.5rem", color: "var(--text-dark)", lineHeight: 1.5 }}>
                <span style={{ fontWeight: 600, color: "var(--primary)", flexShrink: 0 }}>{i + 1}.</span> {s}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
