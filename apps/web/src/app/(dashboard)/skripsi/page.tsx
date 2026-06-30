"use client";

/**
 * ===================================================
 * MODULE : Skripsi Editor Page
 * PURPOSE :
 * Halaman editor skripsi utama dengan fitur AI
 * generation per bab, insert gambar, dan export
 * ke format .docx (Microsoft Word).
 *
 * RESPONSIBILITY :
 * - Menampilkan sidebar navigasi bab & sub-bab
 * - Editing konten per section
 * - Menyisipkan gambar ke dalam konten
 * - Export seluruh skripsi ke file .docx
 * - AI generation per section
 * ===================================================
 */

import { useState, useCallback } from "react";
import {
  BookOpen,
  Sparkles,
  RefreshCw,
  Copy,
  Download,
  Edit3,
  CheckCircle2,
  Circle,
  Save,
  ImagePlus,
  FileDown,
  X,
  FileImage,
  Trash2,
} from "lucide-react";
import { CHAPTER_TITLES } from "@/lib/constants";
import { exportToDocx, ChapterContent, InsertedImage } from "@/lib/export-docx";
import ImageInsertDialog, { ImageData } from "@/components/editor/image-insert-dialog";
import { useAuthStore } from "@/store/auth.store";
import { aiApi } from "@/lib/api/ai";
import { toast } from "sonner";

const CHAPTER_SECTIONS: Record<number, string[]> = {
  1: ["Latar Belakang", "Rumusan Masalah", "Tujuan Penelitian", "Manfaat Penelitian"],
  2: ["Kajian Pustaka", "Penelitian Terdahulu", "Kerangka Berpikir", "Hipotesis"],
  3: ["Desain Penelitian", "Populasi dan Sampel", "Teknik Pengumpulan Data", "Teknik Analisis Data"],
  4: ["Hasil Penelitian", "Pembahasan"],
  5: ["Kesimpulan", "Saran"],
};

const MOCK_CONTENT = `## 1.1 Latar Belakang

Perkembangan teknologi informasi dan komunikasi telah membawa perubahan signifikan dalam berbagai aspek kehidupan, termasuk dalam bidang pendidikan dan perdagangan elektronik (e-commerce). Di era digital saat ini, e-commerce telah menjadi salah satu sektor yang berkembang paling pesat di Indonesia.

Menurut data dari Bank Indonesia (2024), nilai transaksi e-commerce di Indonesia mencapai Rp 533 triliun pada tahun 2023, meningkat 18,7% dari tahun sebelumnya. Pertumbuhan ini didorong oleh peningkatan penetrasi internet, perubahan perilaku konsumen, dan kemudahan akses terhadap platform digital.

Kualitas layanan (service quality) merupakan faktor kunci yang menentukan kepuasan pelanggan dan keberlanjutan bisnis e-commerce. Parasuraman et al. (1988) mengembangkan model SERVQUAL yang terdiri dari lima dimensi utama: tangibility, reliability, responsiveness, assurance, dan empathy. Model ini telah banyak digunakan dalam berbagai penelitian untuk mengukur persepsi kualitas layanan.

Dalam konteks e-commerce, kualitas layanan memiliki karakteristik yang berbeda dibandingkan layanan konvensional. Beberapa peneliti telah memodifikasi dimensi SERVQUAL untuk menyesuaikan dengan karakteristik layanan digital. Zeithaml et al. (2002) mengembangkan E-S-QUAL yang lebih relevan untuk konteks online, namun model SERVQUAL tetap menjadi landasan utama dalam pengukuran kualitas layanan.`;

// Type for storing section content & images across all chapters
type SectionKey = `${number}-${number}`;

interface SectionData {
  content: string;
  images: ImageData[];
}

export default function SkripsiPage() {
  const { user } = useAuthStore();
  const [activeChapter, setActiveChapter] = useState(1);
  const [activeSection, setActiveSection] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);

  // Store content and images per section
  const [sectionDataMap, setSectionDataMap] = useState<Record<SectionKey, SectionData>>(() => {
    const initial: Record<SectionKey, SectionData> = {};
    initial["1-0"] = { content: MOCK_CONTENT, images: [] };
    return initial;
  });

  const currentKey: SectionKey = `${activeChapter}-${activeSection}`;
  const currentData = sectionDataMap[currentKey] || { content: "", images: [] };

  const updateCurrentSection = (updates: Partial<SectionData>) => {
    setSectionDataMap((prev) => ({
      ...prev,
      [currentKey]: { ...currentData, ...updates },
    }));
  };

  const chapterStatuses = [
    { chapter: 1, status: "completed" },
    { chapter: 2, status: "in_progress" },
    { chapter: 3, status: "draft" },
    { chapter: 4, status: "draft" },
    { chapter: 5, status: "draft" },
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const sectionName = CHAPTER_SECTIONS[activeChapter]?.[activeSection] || "";
      const response = await aiApi.generateChapter({
        thesisTitle: "Analisis Kualitas Layanan E-Commerce",
        chapterNumber: activeChapter,
        section: sectionName,
        context: currentData.content ? `Konten sebelumnya: ${currentData.content.substring(0, 500)}` : undefined,
      });

      if (response.success && response.data) {
        updateCurrentSection({ content: response.data.content });
        toast.success("Konten berhasil di-generate", {
          description: `Bab ${activeChapter} — ${sectionName}`,
        });
      } else {
        toast.error("Gagal generate konten", {
          description: response.error || "Terjadi kesalahan",
        });
      }
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || "Server tidak tersedia";
      toast.error("Gagal generate konten", { description: message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentData.content);
      toast.success("Konten disalin ke clipboard");
    } catch {
      toast.error("Gagal menyalin konten");
    }
  };

  const handleSave = () => {
    toast.success("Konten berhasil disimpan", {
      description: `Bab ${activeChapter} — ${CHAPTER_SECTIONS[activeChapter]?.[activeSection]}`,
    });
  };

  // Image insertion
  const handleImageInsert = useCallback((image: ImageData) => {
    const updatedImages = [...currentData.images, image];
    const placeholder = `\n\n[IMAGE:${image.id}]\n\n`;
    const updatedContent = currentData.content + placeholder;
    updateCurrentSection({ content: updatedContent, images: updatedImages });
    toast.success("Gambar berhasil disisipkan", {
      description: image.caption || image.file.name,
    });
  }, [currentData, currentKey]);

  const handleImageRemove = (imageId: string) => {
    const updatedImages = currentData.images.filter((img) => img.id !== imageId);
    const updatedContent = currentData.content.replace(new RegExp(`\\n*\\[IMAGE:${imageId}\\]\\n*`, "g"), "\n");
    updateCurrentSection({ content: updatedContent, images: updatedImages });
    toast.info("Gambar dihapus dari konten");
  };

  // Export to DOCX
  const handleExportDocx = async () => {
    setIsExporting(true);
    try {
      const chapters: ChapterContent[] = [];

      for (let chapterNum = 1; chapterNum <= 5; chapterNum++) {
        const sections = CHAPTER_SECTIONS[chapterNum] || [];
        const chapterSections: ChapterContent["sections"] = [];

        for (let secIdx = 0; secIdx < sections.length; secIdx++) {
          const key: SectionKey = `${chapterNum}-${secIdx}`;
          const data = sectionDataMap[key] || { content: "", images: [] };

          // Convert ImageData to InsertedImage (with binary data)
          const insertedImages: InsertedImage[] = [];
          for (const img of data.images) {
            const arrayBuffer = await img.file.arrayBuffer();
            insertedImages.push({
              id: img.id,
              data: new Uint8Array(arrayBuffer),
              width: img.width,
              height: img.height,
              caption: img.caption,
            });
          }

          chapterSections.push({
            title: sections[secIdx],
            content: data.content,
            images: insertedImages,
          });
        }

        chapters.push({
          chapterNumber: chapterNum,
          title: CHAPTER_TITLES[chapterNum] || "",
          sections: chapterSections,
        });
      }

      await exportToDocx(
        "Analisis Kualitas Layanan E-Commerce",
        user?.name || "Mahasiswa",
        user?.university || "Universitas",
        chapters
      );

      toast.success("File .docx berhasil di-download!", {
        description: "Buka file menggunakan Microsoft Word",
      });
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Gagal export ke .docx");
    } finally {
      setIsExporting(false);
    }
  };

  // Render content with inline images
  const renderContent = () => {
    const parts = currentData.content.split(/(\[IMAGE:.+?\])/g);
    return parts.map((part, index) => {
      const match = part.match(/^\[IMAGE:(.+?)\]$/);
      if (match) {
        const imageId = match[1];
        const img = currentData.images.find((i) => i.id === imageId);
        if (img) {
          return (
            <div
              key={index}
              style={{
                margin: "1.5rem 0",
                textAlign: "center",
                position: "relative",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  position: "relative",
                  borderRadius: "var(--radius-md)",
                  overflow: "hidden",
                  border: "1px solid var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <img
                  src={img.previewUrl}
                  alt={img.caption}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "400px",
                    display: "block",
                  }}
                />
                {isEditing && (
                  <button
                    onClick={() => handleImageRemove(img.id)}
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      background: "rgba(239, 68, 68, 0.9)",
                      color: "white",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
              {img.caption && (
                <p
                  style={{
                    fontSize: "0.8125rem",
                    color: "var(--text-muted)",
                    fontStyle: "italic",
                    marginTop: "0.5rem",
                  }}
                >
                  {img.caption}
                </p>
              )}
            </div>
          );
        }
      }
      return part ? (
        <span key={index} style={{ whiteSpace: "pre-wrap" }}>
          {part}
        </span>
      ) : null;
    });
  };

  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
              <BookOpen size={20} style={{ color: "#22C55E" }} />
              <p style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: 500 }}>Skripsi Editor</p>
            </div>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>AI Skripsi Generator</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9375rem", marginTop: "0.25rem" }}>
              Generate dan edit Bab 1 sampai Bab 5 dengan bantuan AI
            </p>
          </div>
          {/* Export button */}
          <button
            className="btn btn-primary"
            onClick={handleExportDocx}
            disabled={isExporting}
            style={{ gap: "0.5rem" }}
          >
            {isExporting ? (
              <>
                <RefreshCw size={16} style={{ animation: "spin-slow 1s linear infinite" }} />
                Mengexport...
              </>
            ) : (
              <>
                <FileDown size={16} />
                Export .docx
              </>
            )}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "1.5rem" }}>
        {/* Chapter sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {chapterStatuses.map(({ chapter, status }) => (
            <div key={chapter}>
              <button
                onClick={() => { setActiveChapter(chapter); setActiveSection(0); }}
                className="card"
                style={{
                  width: "100%",
                  cursor: "pointer",
                  padding: "1rem",
                  border: activeChapter === chapter ? "2px solid var(--primary)" : "1px solid var(--border)",
                  background: activeChapter === chapter ? "var(--primary-light)" : "var(--bg-white)",
                  textAlign: "left",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  {status === "completed" ? (
                    <CheckCircle2 size={16} style={{ color: "var(--success)" }} />
                  ) : status === "in_progress" ? (
                    <Edit3 size={16} style={{ color: "var(--primary)" }} />
                  ) : (
                    <Circle size={16} style={{ color: "var(--text-light)" }} />
                  )}
                  <span style={{ fontSize: "0.8125rem", fontWeight: 600, color: "var(--text-dark)" }}>
                    Bab {chapter}
                  </span>
                </div>
                <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  {CHAPTER_TITLES[chapter]}
                </p>
              </button>

              {activeChapter === chapter && (
                <div style={{ marginTop: "0.5rem", paddingLeft: "0.5rem", display: "flex", flexDirection: "column", gap: "2px" }}>
                  {CHAPTER_SECTIONS[chapter]?.map((section, idx) => (
                    <button
                      key={section}
                      onClick={() => setActiveSection(idx)}
                      style={{
                        padding: "0.375rem 0.75rem",
                        fontSize: "0.75rem",
                        borderRadius: "var(--radius-sm)",
                        border: "none",
                        cursor: "pointer",
                        textAlign: "left",
                        background: activeSection === idx ? "var(--primary)" : "transparent",
                        color: activeSection === idx ? "white" : "var(--text-muted)",
                        fontWeight: activeSection === idx ? 500 : 400,
                        transition: "all var(--transition-fast)",
                      }}
                    >
                      {section}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Editor area */}
        <div className="card animate-fadeIn">
          {/* Toolbar */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem", paddingBottom: "1rem", borderBottom: "1px solid var(--border)" }}>
            <div>
              <h3 style={{ fontSize: "1.0625rem", fontWeight: 600 }}>
                Bab {activeChapter} — {CHAPTER_SECTIONS[activeChapter]?.[activeSection]}
              </h3>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.125rem" }}>
                {currentData.content.split(/\s+/).filter(Boolean).length} kata • {currentData.images.length} gambar
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setIsEditing(!isEditing)}>
                <Edit3 size={14} /> {isEditing ? "Preview" : "Edit"}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowImageDialog(true)}>
                <ImagePlus size={14} /> Gambar
              </button>
              <button className="btn btn-ghost btn-sm" onClick={handleGenerate} disabled={isGenerating}>
                {isGenerating ? <RefreshCw size={14} style={{ animation: "spin-slow 1s linear infinite" }} /> : <Sparkles size={14} />}
                {isGenerating ? "Generating..." : "AI Generate"}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={handleCopy}><Copy size={14} /> Salin</button>
              <button className="btn btn-primary btn-sm" onClick={handleSave}><Save size={14} /> Simpan</button>
            </div>
          </div>

          {/* Inserted images strip */}
          {currentData.images.length > 0 && (
            <div style={{ marginBottom: "1rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {currentData.images.map((img) => (
                <div
                  key={img.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.375rem",
                    padding: "0.25rem 0.5rem 0.25rem 0.25rem",
                    background: "var(--bg-soft)",
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--border)",
                    fontSize: "0.6875rem",
                    color: "var(--text-muted)",
                  }}
                >
                  <img
                    src={img.previewUrl}
                    alt={img.caption}
                    style={{ width: "24px", height: "24px", objectFit: "cover", borderRadius: "4px" }}
                  />
                  <span>{img.caption || img.file.name}</span>
                  <button
                    onClick={() => handleImageRemove(img.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--error)", padding: 0, display: "flex" }}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Content */}
          {isGenerating ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", padding: "2rem" }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="skeleton" style={{ height: "16px", width: `${100 - i * 10}%` }} />
              ))}
            </div>
          ) : isEditing ? (
            <textarea
              value={currentData.content}
              onChange={(e) => updateCurrentSection({ content: e.target.value })}
              style={{
                width: "100%",
                minHeight: "500px",
                padding: "1.25rem",
                fontSize: "0.9375rem",
                lineHeight: 1.8,
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-md)",
                background: "var(--bg-soft)",
                color: "var(--text-dark)",
                fontFamily: "'Inter', sans-serif",
                resize: "vertical",
                outline: "none",
              }}
            />
          ) : (
            <div
              style={{
                padding: "1.25rem",
                background: "var(--bg-soft)",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border)",
                fontSize: "0.9375rem",
                lineHeight: 1.8,
                color: "var(--text-dark)",
                minHeight: "500px",
              }}
            >
              {renderContent()}
            </div>
          )}
        </div>
      </div>

      {/* Image Insert Dialog */}
      <ImageInsertDialog
        isOpen={showImageDialog}
        onClose={() => setShowImageDialog(false)}
        onInsert={handleImageInsert}
      />
    </div>
  );
}
