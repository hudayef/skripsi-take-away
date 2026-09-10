"use client";

/**
 * =========================================
 * Skripizee — Generator Judul Page
 * -----------------------------------------
 * AI-powered thesis title generator.
 * Calls POST /api/ai/titles/generate via
 * aiApi service for real AI responses.
 * =========================================
 */

import { useState, useEffect } from "react";
import {
  Lightbulb,
  Sparkles,
  RefreshCw,
  Star,
  BookOpen,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";
import { DEPARTMENTS, RESEARCH_METHODS } from "@/lib/constants";
import { aiApi } from "@/lib/api/ai";
import { apiClient } from "@/lib/axios";
import { toast } from "sonner";
import type { TitleSuggestion } from "@/types";

export default function GeneratorJudulPage() {
  const [department, setDepartment] = useState("");
  const [interest, setInterest] = useState("");
  const [method, setMethod] = useState("");
  const [keywords, setKeywords] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<TitleSuggestion[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [filterDifficulty, setFilterDifficulty] = useState("all");

  // Restore the most recent saved title suggestions on revisit
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await apiClient.get("/users/title-suggestions");
        const latest = res.data?.data?.[0];
        if (latest && Array.isArray(latest.suggestions) && latest.suggestions.length > 0) {
          setResults(latest.suggestions);
          toast.info("Menampilkan riwayat judul terakhir", {
            description: `${latest.suggestions.length} judul dari generate sebelumnya`,
          });
        }
      } catch (e) {
        console.warn("Gagal memuat riwayat judul", e);
      }
    };

    loadHistory();
  }, []);

  const handleGenerate = async () => {
    if (!department || !interest) return;

    setIsGenerating(true);
    setResults([]);

    try {
      const response = await aiApi.generateTitles({
        department,
        interests: interest,
        method: method || undefined,
        keywords: keywords || undefined,
      });

      if (response.success && response.data) {
        const titles = response.data.titles || response.data;
        const list = Array.isArray(titles) ? titles : [];
        setResults(list);
        try {
          await apiClient.post("/users/title-suggestions", {
            department,
            interests: interest,
            method: method || undefined,
            keywords: keywords || undefined,
            suggestions: list,
          });
          toast.success("Judul berhasil di-generate & tersimpan ke riwayat!", {
            description: `${list.length} judul ditemukan`,
          });
        } catch (saveError: any) {
          toast.success("Judul berhasil di-generate!", {
            description: `${list.length} judul ditemukan`,
          });
          toast.error("Gagal menyimpan ke riwayat", {
            description: saveError.response?.data?.error || saveError.message || "Server tidak tersedia",
          });
        }
      } else {
        toast.error("Gagal generate judul", {
          description: response.error || "Terjadi kesalahan",
        });
      }
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || "Server tidak tersedia";
      toast.error("Gagal generate judul", { description: message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(index);
    toast.success("Judul disalin ke clipboard");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Mudah": return { bg: "var(--success-light)", text: "#15803D" };
      case "Sedang": return { bg: "var(--warning-light)", text: "#92400E" };
      case "Sulit": return { bg: "var(--error-light)", text: "#B91C1C" };
      default: return { bg: "var(--bg-muted)", text: "var(--text-muted)" };
    }
  };

  const getNoveltyColor = (novelty: string) => {
    switch (novelty) {
      case "Tinggi": return { bg: "#DBEAFE", text: "#1E40AF" };
      case "Sedang": return { bg: "var(--warning-light)", text: "#92400E" };
      case "Rendah": return { bg: "var(--bg-muted)", text: "var(--text-muted)" };
      default: return { bg: "var(--bg-muted)", text: "var(--text-muted)" };
    }
  };

  const filteredResults = filterDifficulty === "all"
    ? results
    : results.filter((r) => r.difficulty === filterDifficulty);

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <Lightbulb size={20} style={{ color: "#F59E0B" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Generator Judul</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Generator Judul Skripsi AI</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          Dapatkan ide judul skripsi yang unik berdasarkan minat dan jurusan Anda
        </p>
      </div>

      {/* Input form */}
      <div className="card animate-fadeInUp" style={{ marginBottom: "1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
          <div>
            <label className="label">Jurusan *</label>
            <select className="input" value={department} onChange={(e) => setDepartment(e.target.value)} required style={{ cursor: "pointer" }}>
              <option value="">Pilih jurusan...</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Metode Penelitian</label>
            <select className="input" value={method} onChange={(e) => setMethod(e.target.value)} style={{ cursor: "pointer" }}>
              <option value="">Pilih metode...</option>
              {RESEARCH_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
          <div>
            <label className="label">Minat Penelitian *</label>
            <input
              type="text"
              className="input"
              placeholder="Contoh: E-Commerce, Machine Learning, Pendidikan..."
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Kata Kunci</label>
            <input
              type="text"
              className="input"
              placeholder="Pisahkan dengan koma. Contoh: AI, NLP, chatbot"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
            />
          </div>
        </div>
        <button
          className="btn btn-primary btn-lg"
          onClick={handleGenerate}
          disabled={isGenerating || !department || !interest}
          style={{ opacity: isGenerating || !department || !interest ? 0.6 : 1 }}
        >
          {isGenerating ? (
            <>
              <RefreshCw size={18} style={{ animation: "spin-slow 1s linear infinite" }} />
              Generating judul...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Generate Judul Skripsi
            </>
          )}
        </button>
      </div>

      {/* Loading state */}
      {isGenerating && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: "120px", borderRadius: "var(--radius-lg)" }} />
          ))}
        </div>
      )}

      {/* Results */}
      {results.length > 0 && !isGenerating && (
        <div className="animate-fadeInUp">
          {/* Results header */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <p style={{ fontSize: "0.9375rem", fontWeight: 500 }}>
              <span style={{ color: "var(--primary)", fontWeight: 600 }}>{filteredResults.length}</span> judul ditemukan
            </p>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {["all", "Mudah", "Sedang", "Sulit"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterDifficulty(f)}
                  className={`btn btn-sm ${filterDifficulty === f ? "btn-primary" : "btn-ghost"}`}
                  style={{ borderRadius: "var(--radius-full)", fontSize: "0.75rem" }}
                >
                  {f === "all" ? "Semua" : f}
                </button>
              ))}
            </div>
          </div>

          {/* Title cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {filteredResults.map((title, index) => {
              const diffColor = getDifficultyColor(title.difficulty);
              const novColor = getNoveltyColor(title.novelty);
              return (
                <div
                  key={index}
                  className="card"
                  style={{
                    animation: `fadeInUp 0.4s ease ${index * 80}ms both`,
                    position: "relative",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                        <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-light)" }}>#{index + 1}</span>
                        <span className="badge" style={{ background: diffColor.bg, color: diffColor.text }}>
                          {title.difficulty}
                        </span>
                        <span className="badge" style={{ background: novColor.bg, color: novColor.text }}>
                          <Star size={10} style={{ marginRight: "3px" }} />
                          Novelty: {title.novelty}
                        </span>
                      </div>
                      <h4 style={{ fontSize: "1rem", fontWeight: 600, lineHeight: 1.5, marginBottom: "0.5rem", color: "var(--text-dark)" }}>
                        {title.title}
                      </h4>
                      <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", lineHeight: 1.6, marginBottom: "0.75rem" }}>
                        {title.description}
                      </p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginBottom: "0.5rem" }}>
                        {title.keywords.map((kw) => (
                          <span
                            key={kw}
                            style={{
                              padding: "0.125rem 0.5rem",
                              fontSize: "0.6875rem",
                              borderRadius: "var(--radius-full)",
                              background: "var(--bg-muted)",
                              color: "var(--text-muted)",
                            }}
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.75rem", color: "var(--text-light)" }}>
                        <BookOpen size={12} />
                        {title.references.join(" • ")}
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleCopy(title.title, index)}
                        title="Salin judul"
                      >
                        {copiedId === index ? <Check size={14} style={{ color: "var(--success)" }} /> : <Copy size={14} />}
                      </button>
                      <button className="btn btn-primary btn-sm" title="Gunakan judul ini">
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
