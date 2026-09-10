"use client";

/**
 * =========================================
 * Skripizee — Literature Review AI
 * -----------------------------------------
 * AI-powered literature analysis with
 * themes, trends, and references.
 * =========================================
 */

import { useState, useEffect } from "react";
import { Library, Sparkles, RefreshCw, BookOpen, TrendingUp, Users, FileText } from "lucide-react";
import { aiApi, LiteratureResponse } from "@/lib/api/ai";
import { apiClient } from "@/lib/axios";
import { useActiveThesis } from "@/lib/use-active-thesis";
import { toast } from "sonner";

export default function LiteraturePage() {
  const { thesis } = useActiveThesis();
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<LiteratureResponse | null>(null);

  // Restore the most recent saved analysis on revisit
  useEffect(() => {
    if (!thesis) return;
    const loadSaved = async () => {
      try {
        const res = await apiClient.get(`/thesis/${thesis.id}/literature`);
        const latest = res.data?.data?.[0];
        if (latest?.result) {
          setResult(latest.result);
          setTopic(latest.topic);
          setDescription(latest.description || "");
          toast.info("Menampilkan analisis literature tersimpan terakhir");
        }
      } catch (e) {
        console.warn("Gagal memuat analisis literature", e);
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
      const res = await aiApi.analyzeLiterature({
        topic: topic.trim(),
        description: description.trim() || undefined,
      });
      if (res.success && res.data) {
        setResult(res.data);
        if (thesis) {
          try {
            await apiClient.post(`/thesis/${thesis.id}/literature`, {
              topic: topic.trim(),
              description: description.trim() || undefined,
              result: res.data,
            });
            toast.success("Analisis literature berhasil & tersimpan!");
          } catch (saveError: any) {
            toast.success("Analisis literature berhasil!");
            toast.error("Gagal menyimpan analisis", {
              description: saveError.response?.data?.error || saveError.message || "Server tidak tersedia",
            });
          }
        } else {
          toast.success("Analisis literature berhasil!");
        }
      } else {
        toast.error("Gagal menganalisis", { description: res.error });
      }
    } catch (error: any) {
      toast.error("Gagal menganalisis", { description: error.response?.data?.error || error.message });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <Library size={20} style={{ color: "#8B5CF6" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Literature Review</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Literature Review AI</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          AI menganalisis topik penelitian dan membuat ringkasan literature review otomatis
        </p>
      </div>

      {/* Input form */}
      {!result && (
        <div className="card animate-fadeInUp" style={{ maxWidth: "640px" }}>
          <div style={{ marginBottom: "1rem" }}>
            <label className="label">Topik Penelitian *</label>
            <input className="input" placeholder="Contoh: Pengaruh kualitas layanan e-commerce terhadap kepuasan pelanggan" value={topic} onChange={(e) => setTopic(e.target.value)} />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label className="label">Deskripsi Tambahan (opsional)</label>
            <textarea className="input textarea" placeholder="Jelaskan fokus, variabel, atau konteks penelitian Anda..." rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={isGenerating || !topic.trim()}>
            {isGenerating ? <><RefreshCw size={18} style={{ animation: "spin-slow 1s linear infinite" }} /> Menganalisis...</> : <><Sparkles size={18} /> Analisis Literature</>}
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
            <h2 style={{ fontSize: "1.125rem", fontWeight: 600 }}>Hasil Analisis: &quot;{topic}&quot;</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => { setResult(null); }}>
              <RefreshCw size={14} /> Analisis Baru
            </button>
          </div>

          {/* Summary */}
          <div className="card" style={{ marginBottom: "1rem", borderLeft: "3px solid #8B5CF6" }}>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <FileText size={16} style={{ color: "#8B5CF6" }} /> Ringkasan
            </h3>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "var(--text-dark)" }}>{result.summary}</p>
          </div>

          {/* Themes */}
          <div style={{ marginBottom: "1rem" }}>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <BookOpen size={16} style={{ color: "#3B82F6" }} /> Tema Utama
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {result.themes.map((theme, i) => (
                <div key={i} className="card" style={{ animation: `fadeInUp 0.3s ease ${i * 100}ms both` }}>
                  <h4 style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--primary)", marginBottom: "0.375rem" }}>{theme.title}</h4>
                  <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", marginBottom: "0.75rem", lineHeight: 1.6 }}>{theme.description}</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                    {theme.keyFindings.map((finding, fi) => (
                      <div key={fi} style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", fontSize: "0.8125rem" }}>
                        <span style={{ color: "#8B5CF6", flexShrink: 0, marginTop: "2px" }}>●</span>
                        <span style={{ color: "var(--text-dark)", lineHeight: 1.5 }}>{finding}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Trends & Authors side by side */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            <div className="card">
              <h3 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <TrendingUp size={14} style={{ color: "#22C55E" }} /> Tren Penelitian
              </h3>
              {result.trends.map((trend, i) => (
                <div key={i} style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", fontSize: "0.8125rem", marginBottom: "0.375rem" }}>
                  <span style={{ color: "#22C55E", flexShrink: 0 }}>→</span>
                  <span style={{ color: "var(--text-dark)", lineHeight: 1.5 }}>{trend}</span>
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Users size={14} style={{ color: "#F59E0B" }} /> Penulis Kunci
              </h3>
              {result.keyAuthors.map((author, i) => (
                <div key={i} style={{ fontSize: "0.8125rem", color: "var(--text-dark)", marginBottom: "0.25rem" }}>
                  {i + 1}. {author}
                </div>
              ))}
            </div>
          </div>

          {/* Suggested References */}
          <div className="card">
            <h3 style={{ fontSize: "0.875rem", fontWeight: 600, marginBottom: "0.75rem" }}>📚 Referensi yang Disarankan</h3>
            {result.suggestedReferences.map((ref, i) => (
              <p key={i} style={{ fontSize: "0.8125rem", lineHeight: 1.6, color: "var(--text-dark)", marginBottom: "0.5rem", paddingLeft: "1rem", textIndent: "-1rem", fontFamily: "'Times New Roman', serif" }}>
                {ref}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
