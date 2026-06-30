"use client";

/**
 * =========================================
 * Skripizee — PPT Skripsi Generator
 * -----------------------------------------
 * AI-powered presentation slide generator
 * with visual preview and PPTX export.
 * =========================================
 */

import { useState } from "react";
import {
  MonitorPlay,
  Sparkles,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Copy,
  Check,
  Maximize2,
} from "lucide-react";
import { aiApi, PresentationSlide } from "@/lib/api/ai";
import { toast } from "sonner";

export default function PresentasiPage() {
  const [slideCount, setSlideCount] = useState("15");
  const [thesisTitle, setThesisTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [slides, setSlides] = useState<PresentationSlide[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!thesisTitle.trim()) {
      toast.error("Masukkan judul skripsi terlebih dahulu");
      return;
    }
    setIsGenerating(true);
    setSlides([]);
    try {
      const res = await aiApi.generatePresentation({
        thesisTitle,
        slideCount: parseInt(slideCount),
        department: department || undefined,
      });
      if (res.success && res.data) {
        const s = res.data.slides || [];
        setSlides(s);
        setActiveSlide(0);
        toast.success(`${s.length} slide berhasil di-generate!`);
      } else {
        toast.error("Gagal generate presentasi", { description: res.error });
      }
    } catch (error: any) {
      toast.error("Gagal generate presentasi", { description: error.response?.data?.error || error.message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopySlide = async () => {
    const slide = slides[activeSlide];
    if (!slide) return;
    const text = `${slide.title}\n${slide.subtitle || ""}\n\n${slide.bullets.map((b, i) => `${i + 1}. ${b}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Konten slide disalin");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin");
    }
  };

  const handleExportPptx = async () => {
    toast.info("Menyiapkan file PPTX...");
    try {
      const PptxGenJS = (await import("pptxgenjs")).default;
      const pptx = new PptxGenJS();
      pptx.title = thesisTitle;
      pptx.author = "Skripizee";

      slides.forEach((slide) => {
        const s = pptx.addSlide();

        // Title
        s.addText(slide.title, {
          x: 0.5, y: 0.3, w: 9, h: 0.8,
          fontSize: 28, bold: true, color: "1a1a2e",
          fontFace: "Arial",
        });

        // Subtitle
        if (slide.subtitle) {
          s.addText(slide.subtitle, {
            x: 0.5, y: 1.0, w: 9, h: 0.5,
            fontSize: 16, color: "6366f1",
            fontFace: "Arial",
          });
        }

        // Bullets
        if (slide.bullets.length > 0) {
          s.addText(
            slide.bullets.map((b) => ({
              text: b,
              options: { bullet: true, fontSize: 16, color: "333333", breakLine: true },
            })),
            {
              x: 0.5, y: 1.8, w: 9, h: 4,
              fontFace: "Arial",
              lineSpacingMultiple: 1.5,
            }
          );
        }

        // Notes
        if (slide.notes) {
          s.addNotes(slide.notes);
        }
      });

      await pptx.writeFile({ fileName: `Presentasi-Sidang-${Date.now()}.pptx` });
      toast.success("File PPTX berhasil diunduh!");
    } catch (error) {
      toast.error("Gagal export PPTX. Coba lagi.");
      console.error("PPTX export error:", error);
    }
  };

  const currentSlide = slides[activeSlide];

  // Gradient backgrounds for slide preview
  const slideGradients = [
    "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
    "linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)",
    "linear-gradient(135deg, #1e1e2f 0%, #2d2b55 100%)",
    "linear-gradient(135deg, #0d1117 0%, #161b22 100%)",
    "linear-gradient(135deg, #1a1a2e 0%, #2d2b55 100%)",
  ];

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <MonitorPlay size={20} style={{ color: "#06B6D4" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Presentasi</p>
        </div>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>PPT Skripsi Generator</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
          Generate slide presentasi sidang secara otomatis dan export ke PPTX
        </p>
      </div>

      {/* Form */}
      {slides.length === 0 && (
        <div className="card animate-fadeInUp" style={{ maxWidth: "640px" }}>
          <div style={{ marginBottom: "1.25rem" }}>
            <label className="label">Judul Skripsi *</label>
            <input
              className="input"
              placeholder="Masukkan judul skripsi..."
              value={thesisTitle}
              onChange={(e) => setThesisTitle(e.target.value)}
            />
          </div>
          <div style={{ marginBottom: "1.25rem" }}>
            <label className="label">Jurusan (opsional)</label>
            <input
              className="input"
              placeholder="Contoh: Sistem Informasi"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label className="label">Jumlah Slide</label>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              {["10", "15", "20"].map((s) => (
                <button
                  key={s}
                  onClick={() => setSlideCount(s)}
                  className={`btn ${slideCount === s ? "btn-primary" : "btn-secondary"}`}
                  style={{ flex: 1 }}
                >
                  {s} Slide
                </button>
              ))}
            </div>
          </div>
          <button
            className="btn btn-primary btn-lg"
            onClick={handleGenerate}
            disabled={isGenerating || !thesisTitle.trim()}
            style={{ opacity: isGenerating || !thesisTitle.trim() ? 0.6 : 1 }}
          >
            {isGenerating ? (
              <><RefreshCw size={18} style={{ animation: "spin-slow 1s linear infinite" }} /> Generating...</>
            ) : (
              <><Sparkles size={18} /> Generate Presentasi</>
            )}
          </button>
        </div>
      )}

      {/* Loading */}
      {isGenerating && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", maxWidth: "640px" }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: "60px", borderRadius: "var(--radius-lg)" }} />
          ))}
        </div>
      )}

      {/* Slide Preview */}
      {slides.length > 0 && !isGenerating && (
        <div className="animate-fadeInUp">
          {/* Toolbar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <p style={{ fontWeight: 500 }}>
              <span style={{ color: "var(--primary)", fontWeight: 600 }}>{slides.length}</span> slide presentasi
            </p>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="btn btn-ghost btn-sm" onClick={handleCopySlide}>
                {copied ? <><Check size={14} /> Tersalin</> : <><Copy size={14} /> Salin Slide</>}
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleExportPptx}>
                <Download size={14} /> Export PPTX
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => { setSlides([]); setActiveSlide(0); }}>
                <RefreshCw size={14} /> Reset
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: "1.5rem" }}>
            {/* Slide list */}
            <div className="card" style={{ padding: "0.75rem", maxHeight: "560px", overflowY: "auto" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
                {slides.map((slide, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveSlide(i)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      padding: "0.5rem 0.625rem",
                      borderRadius: "var(--radius-sm)",
                      border: "none",
                      cursor: "pointer",
                      background: activeSlide === i ? "var(--primary-light)" : "transparent",
                      color: activeSlide === i ? "var(--primary-dark)" : "var(--text-muted)",
                      textAlign: "left",
                      width: "100%",
                      fontSize: "0.75rem",
                      transition: "all var(--transition-fast)",
                    }}
                  >
                    <span style={{ fontSize: "0.6875rem", fontWeight: 600, minWidth: "20px", color: "var(--text-light)" }}>
                      {slide.slideNumber || i + 1}
                    </span>
                    <span style={{ fontWeight: activeSlide === i ? 500 : 400, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {slide.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Slide preview */}
            <div>
              {currentSlide && (
                <div>
                  {/* Slide visual */}
                  <div
                    style={{
                      background: slideGradients[activeSlide % slideGradients.length],
                      borderRadius: "var(--radius-lg)",
                      padding: "2.5rem 3rem",
                      minHeight: "360px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      position: "relative",
                      marginBottom: "1rem",
                      boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                    }}
                  >
                    {/* Slide number */}
                    <div style={{ position: "absolute", top: "1rem", right: "1.5rem", fontSize: "0.75rem", color: "rgba(255,255,255,0.3)", fontWeight: 500 }}>
                      {activeSlide + 1} / {slides.length}
                    </div>

                    {/* Accent bar */}
                    <div style={{ width: "50px", height: "4px", borderRadius: "2px", background: "linear-gradient(90deg, #6366F1, #8B5CF6)", marginBottom: "1.25rem" }} />

                    <h2 style={{ fontSize: "1.75rem", fontWeight: 700, color: "white", marginBottom: "0.5rem", lineHeight: 1.3 }}>
                      {currentSlide.title}
                    </h2>
                    {currentSlide.subtitle && (
                      <p style={{ fontSize: "0.9375rem", color: "rgba(165, 180, 252, 0.8)", marginBottom: "1.5rem", fontWeight: 500 }}>
                        {currentSlide.subtitle}
                      </p>
                    )}
                    <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                      {currentSlide.bullets.map((bullet, i) => (
                        <li
                          key={i}
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.75rem",
                            marginBottom: "0.625rem",
                            fontSize: "0.9375rem",
                            color: "rgba(255,255,255,0.85)",
                            lineHeight: 1.6,
                          }}
                        >
                          <span style={{ color: "#818CF8", fontWeight: 600, flexShrink: 0, marginTop: "2px" }}>●</span>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Navigation */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setActiveSlide(Math.max(0, activeSlide - 1))}
                      disabled={activeSlide === 0}
                      style={{ opacity: activeSlide === 0 ? 0.4 : 1 }}
                    >
                      <ChevronLeft size={16} /> Sebelumnya
                    </button>
                    <span style={{ fontSize: "0.8125rem", color: "var(--text-light)" }}>
                      Slide {activeSlide + 1} dari {slides.length}
                    </span>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setActiveSlide(Math.min(slides.length - 1, activeSlide + 1))}
                      disabled={activeSlide >= slides.length - 1}
                      style={{ opacity: activeSlide >= slides.length - 1 ? 0.4 : 1 }}
                    >
                      Selanjutnya <ChevronRight size={16} />
                    </button>
                  </div>

                  {/* Notes */}
                  {currentSlide.notes && (
                    <div className="card" style={{ marginTop: "1rem", padding: "0.75rem 1rem", background: "var(--bg-soft)" }}>
                      <p style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-light)", marginBottom: "0.25rem" }}>📝 Catatan Presenter</p>
                      <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{currentSlide.notes}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
