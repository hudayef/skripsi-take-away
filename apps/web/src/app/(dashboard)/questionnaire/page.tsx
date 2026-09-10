"use client";

/**
 * =========================================
 * Skripizee — AI Questionnaire Builder
 * -----------------------------------------
 * AI-powered research questionnaire generator
 * with preview table and copy/export features.
 * =========================================
 */

import { useState, useEffect } from "react";
import {
  ClipboardList,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  X,
  Plus,
  Download,
  Table,
} from "lucide-react";
import { aiApi, QuestionnaireVariable } from "@/lib/api/ai";
import { apiClient } from "@/lib/axios";
import { useActiveThesis } from "@/lib/use-active-thesis";
import { toast } from "sonner";

const TYPES = ["Likert", "TAM", "UTAUT", "SERVQUAL"] as const;
type QuestionnaireType = typeof TYPES[number];

export default function QuestionnairePage() {
  const { thesis } = useActiveThesis();
  const [type, setType] = useState<QuestionnaireType>("Likert");
  const [variables, setVariables] = useState<string[]>([]);
  const [variableInput, setVariableInput] = useState("");
  const [itemsPerVariable, setItemsPerVariable] = useState(5);
  const [scale, setScale] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<QuestionnaireVariable[]>([]);
  const [copied, setCopied] = useState(false);

  // Restore the most recent saved questionnaire on revisit
  useEffect(() => {
    if (!thesis) return;
    const loadSaved = async () => {
      try {
        const res = await apiClient.get(`/thesis/${thesis.id}/questionnaires`);
        const latest = res.data?.data?.[0];
        if (latest && Array.isArray(latest.items) && latest.items.length > 0) {
          setResult(latest.items);
          toast.info("Menampilkan kuesioner tersimpan terakhir", {
            description: `${latest.items.length} variabel • ${latest.title ?? ""}`,
          });
        }
      } catch (e) {
        console.warn("Gagal memuat kuesioner tersimpan", e);
      }
    };

    loadSaved();
  }, [thesis]);

  const addVariable = () => {
    const trimmed = variableInput.trim();
    if (trimmed && !variables.includes(trimmed)) {
      setVariables((prev) => [...prev, trimmed]);
      setVariableInput("");
    }
  };

  const removeVariable = (v: string) => {
    setVariables((prev) => prev.filter((x) => x !== v));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addVariable();
    }
  };

  const handleGenerate = async () => {
    if (variables.length === 0) {
      toast.error("Tambahkan minimal 1 variabel penelitian");
      return;
    }
    if (!thesis) {
      toast.error("Skripsi belum dimuat");
      return;
    }
    setIsGenerating(true);
    setResult([]);
    try {
      const res = await aiApi.generateQuestionnaire({
        type,
        variables,
        itemsPerVariable,
        scale,
      });
      if (res.success && res.data) {
        const q = res.data.questionnaire || [];
        setResult(q);
        const totalItems = q.reduce((sum, v) => sum + v.indicators.reduce((s, ind) => s + ind.items.length, 0), 0);
        try {
          await apiClient.post(`/thesis/${thesis.id}/questionnaires`, {
            type,
            title: `Kuesioner ${type}`,
            items: q,
          });
          toast.success("Kuesioner berhasil di-generate & tersimpan!", {
            description: `${totalItems} item pertanyaan`,
          });
        } catch (saveError: any) {
          toast.success("Kuesioner berhasil di-generate!", {
            description: `${totalItems} item pertanyaan`,
          });
          toast.error("Gagal menyimpan kuesioner", {
            description: saveError.response?.data?.error || saveError.message || "Server tidak tersedia",
          });
        }
      } else {
        toast.error("Gagal generate kuesioner", { description: res.error });
      }
    } catch (error: any) {
      toast.error("Gagal generate kuesioner", { description: error.response?.data?.error || error.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyAll = async () => {
    const lines: string[] = ["No\tVariabel\tIndikator\tKode\tPertanyaan\tTipe"];
    let no = 1;
    result.forEach((v) => {
      v.indicators.forEach((ind) => {
        ind.items.forEach((item) => {
          lines.push(`${no}\t${v.variable}\t${ind.name}\t${item.code}\t${item.question}\t${item.type}`);
          no++;
        });
      });
    });
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      toast.success("Kuesioner disalin ke clipboard (format tabel)");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin");
    }
  };

  const totalItems = result.reduce((sum, v) => sum + v.indicators.reduce((s, ind) => s + ind.items.length, 0), 0);

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <ClipboardList size={20} style={{ color: "#F43F5E" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Kuesioner</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>AI Questionnaire Builder</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          Buat kuesioner penelitian otomatis — Likert, TAM, UTAUT, SERVQUAL
        </p>
      </div>

      {/* Form */}
      <div className="card animate-fadeInUp" style={{ marginBottom: "1.5rem" }}>
        <div style={{ marginBottom: "1.25rem" }}>
          <label className="label">Tipe Kuesioner</label>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {TYPES.map((t) => (
              <button key={t} onClick={() => setType(t)} className={`btn btn-sm ${type === t ? "btn-primary" : "btn-secondary"}`} style={{ borderRadius: "var(--radius-full)" }}>{t}</button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: "1.25rem" }}>
          <label className="label">Variabel Penelitian *</label>
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
            <input
              className="input"
              placeholder="Ketik nama variabel lalu tekan Enter..."
              value={variableInput}
              onChange={(e) => setVariableInput(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{ flex: 1 }}
            />
            <button className="btn btn-secondary" onClick={addVariable} disabled={!variableInput.trim()}>
              <Plus size={16} /> Tambah
            </button>
          </div>
          {variables.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
              {variables.map((v) => (
                <span
                  key={v}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    padding: "0.25rem 0.625rem",
                    borderRadius: "var(--radius-full)",
                    background: "var(--primary-light)",
                    color: "var(--primary-dark)",
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                  }}
                >
                  {v}
                  <button onClick={() => removeVariable(v)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "var(--primary-dark)", display: "flex" }}>
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
          <div>
            <label className="label">Item per Variabel</label>
            <input className="input" type="number" value={itemsPerVariable} onChange={(e) => setItemsPerVariable(Number(e.target.value))} min={3} max={20} />
          </div>
          <div>
            <label className="label">Skala Likert</label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {[5, 7].map((s) => (
                <button key={s} onClick={() => setScale(s)} className={`btn btn-sm ${scale === s ? "btn-primary" : "btn-secondary"}`} style={{ flex: 1 }}>
                  1 - {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          className="btn btn-primary btn-lg"
          onClick={handleGenerate}
          disabled={isGenerating || variables.length === 0}
          style={{ opacity: isGenerating || variables.length === 0 ? 0.6 : 1 }}
        >
          {isGenerating ? (
            <><RefreshCw size={18} style={{ animation: "spin-slow 1s linear infinite" }} /> Generating...</>
          ) : (
            <><Sparkles size={18} /> Generate Kuesioner</>
          )}
        </button>
      </div>

      {/* Loading */}
      {isGenerating && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: "100px", borderRadius: "var(--radius-lg)" }} />
          ))}
        </div>
      )}

      {/* Results */}
      {result.length > 0 && !isGenerating && (
        <div className="animate-fadeInUp">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Table size={16} style={{ color: "var(--primary)" }} />
              <span style={{ fontWeight: 500 }}>{totalItems} item pertanyaan</span>
              <span className="badge badge-primary">{type}</span>
              <span className="badge" style={{ background: "var(--bg-muted)" }}>Skala 1-{scale}</span>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleCopyAll}>
              {copied ? <><Check size={14} /> Tersalin</> : <><Copy size={14} /> Salin Semua</>}
            </button>
          </div>

          {result.map((variable, vi) => (
            <div key={vi} className="card" style={{ marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem", color: "var(--primary)" }}>
                {variable.variable}
              </h3>
              {variable.indicators.map((indicator, ii) => (
                <div key={ii} style={{ marginBottom: ii < variable.indicators.length - 1 ? "1.25rem" : 0 }}>
                  <p style={{ fontSize: "0.8125rem", fontWeight: 500, color: "var(--text-muted)", marginBottom: "0.5rem" }}>
                    {indicator.name}
                  </p>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8125rem" }}>
                      <thead>
                        <tr style={{ borderBottom: "1px solid var(--border)" }}>
                          <th style={{ textAlign: "left", padding: "0.5rem 0.75rem", color: "var(--text-light)", fontWeight: 500, width: "60px" }}>Kode</th>
                          <th style={{ textAlign: "left", padding: "0.5rem 0.75rem", color: "var(--text-light)", fontWeight: 500 }}>Pertanyaan</th>
                          <th style={{ textAlign: "center", padding: "0.5rem 0.75rem", color: "var(--text-light)", fontWeight: 500, width: "70px" }}>Tipe</th>
                          {Array.from({ length: scale }, (_, i) => (
                            <th key={i} style={{ textAlign: "center", padding: "0.5rem 0.25rem", color: "var(--text-light)", fontWeight: 500, width: "36px" }}>{i + 1}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {indicator.items.map((item, idx) => (
                          <tr key={idx} style={{ borderBottom: "1px solid var(--border-light, #f0f0f0)" }}>
                            <td style={{ padding: "0.625rem 0.75rem", fontWeight: 500, color: "var(--primary)", fontFamily: "monospace" }}>{item.code}</td>
                            <td style={{ padding: "0.625rem 0.75rem", lineHeight: 1.5, color: "var(--text-dark)" }}>{item.question}</td>
                            <td style={{ textAlign: "center", padding: "0.625rem 0.25rem" }}>
                              <span className="badge" style={{ background: item.type === "positive" ? "var(--success-light)" : "var(--error-light)", color: item.type === "positive" ? "#15803D" : "#B91C1C", fontSize: "0.6875rem" }}>
                                {item.type === "positive" ? "+" : "−"}
                              </span>
                            </td>
                            {Array.from({ length: scale }, (_, i) => (
                              <td key={i} style={{ textAlign: "center", padding: "0.625rem 0.25rem" }}>
                                <div style={{ width: "18px", height: "18px", borderRadius: "50%", border: "2px solid var(--border)", margin: "0 auto" }} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
