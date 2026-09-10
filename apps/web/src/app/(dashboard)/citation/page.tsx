"use client";

/**
 * =========================================
 * Skripizee — Citation Generator
 * -----------------------------------------
 * AI-powered citation formatter with
 * multi-format support and bibliography list.
 * =========================================
 */

import { useState, useEffect } from "react";
import { Quote, Plus, Search, Copy, Check, Trash2, RefreshCw, BookOpen } from "lucide-react";
import { CITATION_FORMATS } from "@/lib/constants";
import { aiApi, CitationResponse } from "@/lib/api/ai";
import { apiClient } from "@/lib/axios";
import { useActiveThesis } from "@/lib/use-active-thesis";
import { toast } from "sonner";

interface SavedCitation extends CitationResponse {
  id: string;
  dbId?: string;
  format: string;
}

export default function CitationPage() {
  const { thesis } = useActiveThesis();
  const [format, setFormat] = useState("APA7");
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [citations, setCitations] = useState<SavedCitation[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [allCopied, setAllCopied] = useState(false);

  // Load saved bibliography for the active thesis on revisit
  useEffect(() => {
    if (!thesis) return;
    const loadSaved = async () => {
      try {
        const res = await apiClient.get(`/thesis/${thesis.id}/citations`);
        const rows = res.data?.data ?? [];
        if (rows.length > 0) {
          setCitations(
            rows.map((row: any) => ({
              id: row.id,
              dbId: row.id,
              format: row.format,
              formatted: row.formatted,
              title: row.title,
              authors: row.authors,
              year: String(row.year),
              journal: row.journal,
              doi: row.doi,
              url: row.url,
            }))
          );
          toast.info("Daftar pustaka tersimpan dimuat", {
            description: `${rows.length} referensi`,
          });
        }
      } catch (e) {
        console.warn("Gagal memuat daftar pustaka", e);
      }
    };

    loadSaved();
  }, [thesis]);

  const handleGenerate = async () => {
    if (!input.trim()) {
      toast.error("Masukkan DOI, URL, atau judul jurnal");
      return;
    }
    setIsGenerating(true);
    try {
      const res = await aiApi.generateCitation({
        source: input.trim(),
        format: format as "APA7" | "IEEE" | "HARVARD" | "CHICAGO",
      });
      if (res.success && res.data) {
        const newCitation: SavedCitation = {
          ...res.data,
          id: crypto.randomUUID(),
          format,
        };
        setCitations((prev) => [...prev, newCitation]);
        setInput("");

        if (thesis) {
          try {
            const saved = await apiClient.post(`/thesis/${thesis.id}/citations`, {
              title: res.data.title,
              authors: res.data.authors,
              year: Number(res.data.year) || new Date().getFullYear(),
              journal: res.data.journal || undefined,
              doi: res.data.doi || undefined,
              url: res.data.url || undefined,
              format,
              formatted: res.data.formatted,
            });
            const row = saved.data?.data;
            setCitations((prev) =>
              prev.map((c) => (c.id === newCitation.id ? { ...c, dbId: row.id, id: row.id } : c))
            );
            toast.success("Sitasi berhasil di-generate & tersimpan!");
          } catch (saveError: any) {
            toast.success("Sitasi berhasil di-generate!");
            toast.error("Gagal menyimpan sitasi", {
              description: saveError.response?.data?.error || saveError.message || "Server tidak tersedia",
            });
          }
        } else {
          toast.success("Sitasi berhasil di-generate!");
        }
      } else {
        toast.error("Gagal generate sitasi", { description: res.error });
      }
    } catch (error: any) {
      toast.error("Gagal generate sitasi", { description: error.response?.data?.error || error.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success("Sitasi disalin");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Gagal menyalin");
    }
  };

  const handleCopyAll = async () => {
    const all = citations.map((c) => c.formatted).join("\n\n");
    try {
      await navigator.clipboard.writeText(all);
      setAllCopied(true);
      toast.success(`${citations.length} sitasi disalin ke clipboard`);
      setTimeout(() => setAllCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin");
    }
  };

  const handleRemove = async (id: string) => {
    const target = citations.find((c) => c.id === id);
    setCitations((prev) => prev.filter((c) => c.id !== id));
    if (target?.dbId && thesis) {
      try {
        await apiClient.delete(`/thesis/${thesis.id}/citations/${target.dbId}`);
      } catch {
        // best-effort; the item is already removed locally
      }
    }
    toast.info("Sitasi dihapus");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleGenerate();
  };

  return (
    <div>
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <Quote size={20} style={{ color: "#84CC16" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Sitasi</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Citation Generator</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          Buat sitasi otomatis dari DOI, judul jurnal, atau URL
        </p>
      </div>

      {/* Input form */}
      <div className="card animate-fadeInUp" style={{ marginBottom: "1.5rem" }}>
        <div style={{ marginBottom: "1rem" }}>
          <label className="label">Format Sitasi</label>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {CITATION_FORMATS.map((f) => (
              <button key={f.value} onClick={() => setFormat(f.value)} className={`btn btn-sm ${format === f.value ? "btn-primary" : "btn-secondary"}`} style={{ borderRadius: "var(--radius-full)" }}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginBottom: "1rem" }}>
          <label className="label">DOI / URL / Judul Jurnal</label>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <div style={{ position: "relative", flex: 1 }}>
              <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-light)" }} />
              <input
                className="input"
                placeholder="Masukkan DOI, URL, atau judul jurnal..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{ paddingLeft: "40px" }}
              />
            </div>
            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={isGenerating || !input.trim()}
            >
              {isGenerating ? (
                <RefreshCw size={16} style={{ animation: "spin-slow 1s linear infinite" }} />
              ) : (
                <><Plus size={16} /> Generate</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Citations list */}
      {citations.length > 0 && (
        <div className="animate-fadeInUp">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <BookOpen size={16} style={{ color: "var(--primary)" }} />
              <span style={{ fontWeight: 500 }}>Daftar Pustaka ({citations.length} referensi)</span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleCopyAll}>
              {allCopied ? <><Check size={14} /> Tersalin</> : <><Copy size={14} /> Salin Semua</>}
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {citations.map((c, i) => (
              <div
                key={c.id}
                className="card"
                style={{ padding: "1rem 1.25rem", animation: `fadeInUp 0.3s ease ${i * 50}ms both` }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: "0.375rem", marginBottom: "0.5rem" }}>
                      <span className="badge badge-primary" style={{ fontSize: "0.6875rem" }}>{c.format}</span>
                      <span className="badge" style={{ background: "var(--bg-muted)", fontSize: "0.6875rem" }}>{c.year}</span>
                    </div>
                    <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "var(--text-dark)", fontFamily: "'Times New Roman', serif" }}>
                      {c.formatted}
                    </p>
                    {c.doi && (
                      <p style={{ fontSize: "0.75rem", color: "var(--text-light)", marginTop: "0.375rem" }}>
                        DOI: {c.doi}
                      </p>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "0.25rem", flexShrink: 0 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleCopy(c.formatted, c.id)}>
                      {copiedId === c.id ? <Check size={14} style={{ color: "var(--success)" }} /> : <Copy size={14} />}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleRemove(c.id)}>
                      <Trash2 size={14} style={{ color: "var(--error)" }} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
