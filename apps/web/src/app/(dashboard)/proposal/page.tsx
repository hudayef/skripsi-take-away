"use client";

/**
 * =========================================
 * Skripizee — Proposal Generator Page
 * -----------------------------------------
 * Multi-step wizard for AI-powered thesis
 * proposal generation. Calls backend
 * POST /api/ai/proposal/generate via aiApi.
 * =========================================
 */

import { useState, useEffect } from "react";
import {
  FileText,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Check,
  RefreshCw,
  Copy,
  Download,
  Edit3,
  Save,
} from "lucide-react";
import { aiApi, ProposalResponse } from "@/lib/api/ai";
import { apiClient } from "@/lib/axios";
import { toast } from "sonner";

const STEPS = [
  { id: 1, label: "Informasi Dasar", icon: "📋" },
  { id: 2, label: "Generate Proposal", icon: "🤖" },
  { id: 3, label: "Review & Edit", icon: "✏️" },
];

export default function ProposalPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [proposal, setProposal] = useState<ProposalResponse | null>(null);
  const [activeSection, setActiveSection] = useState("background");
  const [thesisId, setThesisId] = useState<string | null>(null);

  // Load the user's thesis and any previously saved proposal
  useEffect(() => {
    const loadThesis = async () => {
      setIsLoading(true);
      try {
        const listRes = await apiClient.get("/thesis");
        let thesis = (listRes.data?.data ?? [])[0];

        if (!thesis) {
          const created = await apiClient.post("/thesis", {
            title: "Analisis Kualitas Layanan E-Commerce",
            department: "Sistem Informasi",
          });
          thesis = created.data?.data;
        }

        if (!thesis) {
          throw new Error("Failed to load thesis");
        }

        setThesisId(thesis.id);
        setTitle(thesis.title || "");
        setDepartment(thesis.department || "");

        const proposalRes = await apiClient.get(`/thesis/${thesis.id}/proposal`);
        if (proposalRes.data?.data) {
          setProposal(proposalRes.data.data);
          setCurrentStep(3);
        }
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || "Server tidak tersedia";
        toast.error("Gagal memuat proposal", { description: message });
      } finally {
        setIsLoading(false);
      }
    };

    loadThesis();
  }, []);

  const saveProposal = async (data: ProposalResponse) => {
    if (!thesisId) return null;
    const res = await apiClient.put(`/thesis/${thesisId}/proposal`, data);
    return res.data?.data ?? null;
  };

  const handleGenerate = async () => {
    if (!title) return;

    setIsGenerating(true);

    try {
      const response = await aiApi.generateProposal({
        title,
        department: department || undefined,
      });

      if (response.success && response.data) {
        setProposal(response.data);
        setCurrentStep(3);
        try {
          await saveProposal(response.data);
          toast.success("Proposal berhasil di-generate & disimpan!", {
            description: "Review dan edit proposal Anda di bawah",
          });
        } catch (saveError: any) {
          toast.error("Proposal berhasil di-generate, tetapi gagal disimpan", {
            description: saveError.response?.data?.error || saveError.message || "Server tidak tersedia",
          });
        }
      } else {
        toast.error("Gagal generate proposal", {
          description: response.error || "Terjadi kesalahan",
        });
      }
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || "Server tidak tersedia";
      toast.error("Gagal generate proposal", { description: message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopySection = async () => {
    if (!proposal) return;
    const content = proposal[activeSection as keyof ProposalResponse] || "";
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Konten disalin ke clipboard");
    } catch {
      toast.error("Gagal menyalin konten");
    }
  };

  const handleRegenerateSection = async () => {
    toast.info("Regenerasi per-section akan tersedia di versi berikutnya");
  };

  const handleSaveProposal = async () => {
    if (!proposal) return;
    setIsSaving(true);
    try {
      await saveProposal(proposal);
      toast.success("Proposal berhasil disimpan");
    } catch (error: any) {
      toast.error("Gagal menyimpan proposal", {
        description: error.response?.data?.error || error.message || "Server tidak tersedia",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const sections = [
    { key: "background", label: "Latar Belakang", wordCount: proposal ? (proposal.background || "").split(/\s+/).filter(Boolean).length : 0 },
    { key: "problemStatement", label: "Rumusan Masalah", wordCount: proposal ? (proposal.problemStatement || "").split(/\s+/).filter(Boolean).length : 0 },
    { key: "objectives", label: "Tujuan Penelitian", wordCount: proposal ? (proposal.objectives || "").split(/\s+/).filter(Boolean).length : 0 },
    { key: "benefits", label: "Manfaat Penelitian", wordCount: proposal ? (proposal.benefits || "").split(/\s+/).filter(Boolean).length : 0 },
    { key: "limitations", label: "Batasan Masalah", wordCount: proposal ? (proposal.limitations || "").split(/\s+/).filter(Boolean).length : 0 },
    { key: "hypothesis", label: "Hipotesis", wordCount: proposal ? (proposal.hypothesis || "").split(/\s+/).filter(Boolean).length : 0 },
  ];

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <FileText size={20} style={{ color: "#3B82F6" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Proposal Generator</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>AI Proposal Generator</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          Buat proposal skripsi lengkap secara otomatis dengan AI
        </p>
      </div>

      {isLoading && (
        <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
          <RefreshCw size={20} style={{ animation: "spin-slow 1s linear infinite", marginBottom: "0.5rem" }} />
          <p>Memuat proposal Anda...</p>
        </div>
      )}

      {/* Step indicator */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "2rem",
          padding: "1rem 1.5rem",
          background: "var(--bg-white)",
          borderRadius: "var(--radius-lg)",
          border: "1px solid var(--border)",
        }}
      >
        {STEPS.map((step, index) => (
          <div key={step.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: index < STEPS.length - 1 ? 1 : undefined }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.875rem",
                fontWeight: 600,
                flexShrink: 0,
                background: currentStep >= step.id
                  ? "linear-gradient(135deg, var(--primary), var(--primary-dark))"
                  : "var(--bg-muted)",
                color: currentStep >= step.id ? "white" : "var(--text-light)",
                transition: "all var(--transition-base)",
              }}
            >
              {currentStep > step.id ? <Check size={16} /> : step.icon}
            </div>
            <span
              style={{
                fontSize: "0.8125rem",
                fontWeight: currentStep === step.id ? 500 : 400,
                color: currentStep >= step.id ? "var(--text-dark)" : "var(--text-light)",
                whiteSpace: "nowrap",
              }}
            >
              {step.label}
            </span>
            {index < STEPS.length - 1 && (
              <div
                style={{
                  flex: 1,
                  height: "2px",
                  background: currentStep > step.id ? "var(--primary)" : "var(--border)",
                  marginLeft: "0.5rem",
                  transition: "background var(--transition-base)",
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Basic Info */}
      {currentStep === 1 && (
        <div className="card animate-fadeInUp" style={{ maxWidth: "640px" }}>
          <h3 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "1.5rem" }}>Informasi Dasar Skripsi</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label className="label">Judul Skripsi *</label>
              <textarea
                className="input textarea"
                placeholder="Masukkan judul skripsi yang sudah ditentukan..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label className="label">Jurusan / Program Studi</label>
              <input
                type="text"
                className="input"
                placeholder="Contoh: Sistem Informasi"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => setCurrentStep(2)}
              disabled={!title}
              style={{ marginTop: "0.5rem" }}
            >
              Selanjutnya
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Generate */}
      {currentStep === 2 && (
        <div className="card animate-fadeInUp" style={{ maxWidth: "640px", textAlign: "center", padding: "3rem 2rem" }}>
          {!isGenerating ? (
            <>
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  background: "var(--primary-light)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 1.5rem",
                }}
              >
                <Sparkles size={36} style={{ color: "var(--primary)" }} />
              </div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>Siap Generate Proposal</h3>
              <p style={{ color: "var(--text-muted)", marginBottom: "0.75rem", fontSize: "0.9375rem" }}>
                AI akan membuat proposal lengkap berdasarkan judul:
              </p>
              <p style={{ fontWeight: 500, color: "var(--text-dark)", marginBottom: "2rem", fontSize: "0.9375rem", fontStyle: "italic" }}>
                &ldquo;{title}&rdquo;
              </p>
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
                <button className="btn btn-secondary" onClick={() => setCurrentStep(1)}>
                  <ChevronLeft size={16} /> Kembali
                </button>
                <button className="btn btn-primary btn-lg" onClick={handleGenerate}>
                  <Sparkles size={18} /> Generate Proposal
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="animate-pulse-soft" style={{ marginBottom: "1.5rem" }}>
                <div
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, var(--primary), var(--primary-dark))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto",
                    color: "white",
                  }}
                >
                  <RefreshCw size={36} style={{ animation: "spin-slow 1.5s linear infinite" }} />
                </div>
              </div>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>AI Sedang Menulis Proposal...</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem" }}>
                Membuat latar belakang, rumusan masalah, tujuan, manfaat, batasan, dan hipotesis
              </p>
              <div className="progress-bar" style={{ maxWidth: "300px", margin: "1.5rem auto 0" }}>
                <div className="progress-bar-fill" style={{ width: "60%", animation: "shimmer 2s ease-in-out infinite" }} />
              </div>
            </>
          )}
        </div>
      )}

      {/* Step 3: Review & Edit */}
      {currentStep === 3 && proposal && (
        <div className="animate-fadeInUp" style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "1.5rem" }}>
          {/* Section nav */}
          <div className="card" style={{ padding: "1rem", position: "sticky", top: "calc(var(--header-height) + 1.5rem)", height: "fit-content" }}>
            <h4 style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem", padding: "0 0.5rem" }}>
              Bagian Proposal
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {sections.map((section) => (
                <button
                  key={section.key}
                  onClick={() => setActiveSection(section.key)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.5rem 0.75rem",
                    borderRadius: "var(--radius-sm)",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.8125rem",
                    fontWeight: activeSection === section.key ? 500 : 400,
                    background: activeSection === section.key ? "var(--primary-light)" : "transparent",
                    color: activeSection === section.key ? "var(--primary-dark)" : "var(--text-muted)",
                    transition: "all var(--transition-fast)",
                    textAlign: "left",
                    width: "100%",
                  }}
                >
                  <span>{section.label}</span>
                  <span style={{ fontSize: "0.6875rem", color: "var(--text-light)" }}>
                    {section.wordCount}
                  </span>
                </button>
              ))}
            </div>

            <div style={{ borderTop: "1px solid var(--border)", marginTop: "1rem", paddingTop: "1rem" }}>
              <p style={{ fontSize: "0.75rem", color: "var(--text-light)", marginBottom: "0.25rem" }}>Total kata:</p>
              <p style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-dark)", fontFamily: "'Poppins', sans-serif" }}>
                {sections.reduce((sum, s) => sum + s.wordCount, 0).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Content area */}
          <div className="card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.125rem", fontWeight: 600 }}>
                {sections.find((s) => s.key === activeSection)?.label}
              </h3>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn btn-ghost btn-sm" onClick={handleCopySection}>
                  <Copy size={14} /> Salin
                </button>
                <button className="btn btn-ghost btn-sm" onClick={handleRegenerateSection}>
                  <RefreshCw size={14} /> Regenerate
                </button>
                <button className="btn btn-primary btn-sm" onClick={handleSaveProposal} disabled={isSaving}>
                  {isSaving ? <RefreshCw size={14} style={{ animation: "spin-slow 1s linear infinite" }} /> : <Save size={14} />}
                  {isSaving ? "Menyimpan..." : "Simpan"}
                </button>
                <button className="btn btn-secondary btn-sm">
                  <Download size={14} /> Export
                </button>
              </div>
            </div>
            <div
              style={{
                fontSize: "0.9375rem",
                lineHeight: 1.8,
                color: "var(--text-dark)",
                whiteSpace: "pre-wrap",
                padding: "1rem",
                background: "var(--bg-soft)",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                minHeight: "300px",
              }}
            >
              {proposal[activeSection as keyof ProposalResponse] || "Konten belum tersedia."}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
