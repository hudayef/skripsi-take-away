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

import { useState, useCallback, useEffect, useRef } from "react";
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
import { apiClient } from "@/lib/axios";
import { toast } from "sonner";

const CHAPTER_SECTIONS: Record<number, string[]> = {
  1: ["Latar Belakang", "Rumusan Masalah", "Tujuan Penelitian", "Manfaat Penelitian"],
  2: ["Kajian Pustaka", "Penelitian Terdahulu", "Kerangka Berpikir", "Hipotesis"],
  3: ["Desain Penelitian", "Populasi dan Sampel", "Teknik Pengumpulan Data", "Teknik Analisis Data"],
  4: ["Hasil Penelitian", "Pembahasan"],
  5: ["Kesimpulan", "Saran"],
};

const dataUrlToUint8Array = (dataUrl: string): Uint8Array => {
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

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
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [thesisId, setThesisId] = useState<string | null>(null);
  const [thesisTitle, setThesisTitle] = useState("");
  const [chapterIdMap, setChapterIdMap] = useState<Record<number, string>>({});
  const [dirty, setDirty] = useState(false);
  const [isAutosaving, setIsAutosaving] = useState(false);
  const dirtyChaptersRef = useRef<Set<number>>(new Set());

  // Store content and images per section
  const [sectionDataMap, setSectionDataMap] = useState<Record<SectionKey, SectionData>>({});
  const [theses, setTheses] = useState<{ id: string; title: string }[]>([]);

  const loadThesisById = useCallback(async (thesisIdToLoad: string) => {
    setIsLoading(true);
    try {
      const detailRes = await apiClient.get(`/thesis/${thesisIdToLoad}`);
      const detail = detailRes.data?.data;
      if (!detail) {
        throw new Error("Failed to load thesis");
      }

      setThesisId(detail.id);
      setThesisTitle(detail.title);

      const ids: Record<number, string> = {};
      const map: Record<SectionKey, SectionData> = {};
      for (const chapter of detail.chapters ?? []) {
        ids[chapter.number] = chapter.id;
        const titles = CHAPTER_SECTIONS[chapter.number] ?? [];
        for (const section of chapter.sections ?? []) {
          const idx = titles.indexOf(section.title);
          if (idx >= 0) {
            const storedImages = Array.isArray(section.images) ? section.images : [];
            map[`${chapter.number}-${idx}`] = {
              content: section.content ?? "",
              images: storedImages.map((img: any) => ({
                id: img.id,
                dataUrl: img.dataUrl,
                previewUrl: img.dataUrl,
                width: img.width,
                height: img.height,
                caption: img.caption ?? "",
              })),
            };
          }
        }
      }
      setChapterIdMap(ids);
      setSectionDataMap(map);
      setActiveChapter(1);
      setActiveSection(0);
      setDirty(false);
      dirtyChaptersRef.current.clear();
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || "Server tidak tersedia";
      toast.error("Gagal memuat skripsi", { description: message });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load the user's theses (auto-create a default one on first visit)
  useEffect(() => {
    const init = async () => {
      try {
        const listRes = await apiClient.get("/thesis");
        let list = listRes.data?.data ?? [];

        if (list.length === 0) {
          const created = await apiClient.post("/thesis", {
            title: "Analisis Kualitas Layanan E-Commerce",
            department: "Sistem Informasi",
          });
          list = [created.data?.data];
        }

        if (!list[0]) {
          throw new Error("Failed to load thesis");
        }

        setTheses(list.map((t: any) => ({ id: t.id, title: t.title })));
        await loadThesisById(list[0].id);
      } catch (error: any) {
        const message = error.response?.data?.error || error.message || "Server tidak tersedia";
        toast.error("Gagal memuat skripsi", { description: message });
        setIsLoading(false);
      }
    };

    init();
  }, [loadThesisById]);

  const handleSwitchThesis = async (newId: string) => {
    if (newId === thesisId) return;

    // Flush pending edits of the current thesis before switching
    if (dirty && thesisId && dirtyChaptersRef.current.size > 0) {
      setIsAutosaving(true);
      try {
        for (const num of Array.from(dirtyChaptersRef.current)) {
          await saveChapter(num);
        }
        setDirty(false);
        dirtyChaptersRef.current.clear();
      } catch {
        toast.error("Gagal menyimpan sebelum berpindah skripsi");
        setIsAutosaving(false);
        return;
      } finally {
        setIsAutosaving(false);
      }
    }

    await loadThesisById(newId);
  };

  const handleCreateThesis = async () => {
    const title = window.prompt("Judul skripsi baru:");
    if (!title?.trim()) return;
    try {
      const created = await apiClient.post("/thesis", {
        title: title.trim(),
        department: "Sistem Informasi",
      });
      const t = created.data?.data;
      if (!t) {
        throw new Error("Failed to create thesis");
      }
      setTheses((prev) => [...prev, { id: t.id, title: t.title }]);
      await loadThesisById(t.id);
      toast.success("Skripsi baru dibuat");
    } catch (error: any) {
      toast.error("Gagal membuat skripsi", {
        description: error.response?.data?.error || error.message || "Server tidak tersedia",
      });
    }
  };

  const currentKey: SectionKey = `${activeChapter}-${activeSection}`;
  const currentData = sectionDataMap[currentKey] || { content: "", images: [] };

  const updateCurrentSection = (updates: Partial<SectionData>) => {
    setSectionDataMap((prev) => ({
      ...prev,
      [currentKey]: { ...currentData, ...updates },
    }));
    dirtyChaptersRef.current.add(activeChapter);
    setDirty(true);
  };

  const chapterStatuses = [
    { chapter: 1, status: "completed" },
    { chapter: 2, status: "in_progress" },
    { chapter: 3, status: "draft" },
    { chapter: 4, status: "draft" },
    { chapter: 5, status: "draft" },
  ];

  const handleGenerate = async () => {
    if (!thesisTitle.trim()) {
      toast.error("Judul skripsi belum tersedia");
      return;
    }

    setIsGenerating(true);
    try {
      const sectionName = CHAPTER_SECTIONS[activeChapter]?.[activeSection] || "";
      const response = await aiApi.generateChapter({
        thesisTitle,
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

  const saveChapter = async (chapterNumber: number): Promise<boolean> => {
    if (!thesisId || !chapterIdMap[chapterNumber]) return false;

    const sectionTitles = CHAPTER_SECTIONS[chapterNumber] ?? [];
    const sections = sectionTitles.map((title, idx) => {
      const key: SectionKey = `${chapterNumber}-${idx}`;
      const data = sectionDataMap[key] || { content: "", images: [] };
      return {
        title,
        order: idx + 1,
        content: data.content,
        images: data.images.map((img) => ({
          id: img.id,
          dataUrl: img.dataUrl,
          width: img.width,
          height: img.height,
          caption: img.caption,
        })),
      };
    });

    const totalWords = sections.reduce(
      (sum, sec) => sum + sec.content.split(/\s+/).filter(Boolean).length,
      0
    );
    const filled = sections.filter((sec) => sec.content.trim().length > 0).length;
    const status = filled === 0 ? "DRAFT" : filled === sections.length ? "COMPLETED" : "IN_PROGRESS";

    await apiClient.put(`/thesis/${thesisId}/chapters/${chapterIdMap[chapterNumber]}`, {
      title: CHAPTER_TITLES[chapterNumber] || "",
      status,
      wordCount: totalWords,
      sections,
    });
    return true;
  };

  // Debounced autosave for every chapter that was edited
  useEffect(() => {
    if (!dirty || !thesisId || dirtyChaptersRef.current.size === 0) return;

    const timer = setTimeout(async () => {
      const chapters = Array.from(dirtyChaptersRef.current);
      dirtyChaptersRef.current.clear();
      setIsAutosaving(true);
      try {
        for (const num of chapters) {
          await saveChapter(num);
        }
        setDirty(false);
      } catch {
        chapters.forEach((num) => dirtyChaptersRef.current.add(num));
      } finally {
        setIsAutosaving(false);
      }
    }, 2000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dirty, sectionDataMap, thesisId, chapterIdMap]);

  const handleSave = async () => {
    if (!thesisId || !chapterIdMap[activeChapter]) {
      toast.error("Skripsi belum dimuat");
      return;
    }

    setIsSaving(true);
    try {
      await saveChapter(activeChapter);
      dirtyChaptersRef.current.delete(activeChapter);
      setDirty(false);
      toast.success("Konten berhasil disimpan", {
        description: `Bab ${activeChapter} — ${CHAPTER_SECTIONS[activeChapter]?.[activeSection]}`,
      });
    } catch (error: any) {
      toast.error("Gagal menyimpan konten", {
        description: error.response?.data?.error || error.message || "Server tidak tersedia",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Image insertion
  const handleImageInsert = useCallback((image: ImageData) => {
    const updatedImages = [...currentData.images, image];
    const placeholder = `\n\n[IMAGE:${image.id}]\n\n`;
    const updatedContent = currentData.content + placeholder;
    updateCurrentSection({ content: updatedContent, images: updatedImages });
    toast.success("Gambar berhasil disisipkan", {
      description: image.caption || image.file?.name || "Gambar",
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
            const bytes = img.dataUrl
              ? dataUrlToUint8Array(img.dataUrl)
              : new Uint8Array(await img.file!.arrayBuffer());
            insertedImages.push({
              id: img.id,
              data: bytes,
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
        thesisTitle || "Skripsi",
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
          {/* Thesis selector + actions */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <select
              className="input"
              value={thesisId ?? ""}
              onChange={(e) => handleSwitchThesis(e.target.value)}
              disabled={isLoading || theses.length === 0}
              style={{ maxWidth: "280px", cursor: "pointer" }}
            >
              {theses.map((t) => (
                <option key={t.id} value={t.id}>{t.title}</option>
              ))}
            </select>
            <button className="btn btn-secondary" onClick={handleCreateThesis} disabled={isLoading}>
              + Baru
            </button>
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
      </div>

      {isLoading && (
        <div className="card" style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
          <RefreshCw size={20} style={{ animation: "spin-slow 1s linear infinite", marginBottom: "0.5rem" }} />
          <p>Memuat skripsi Anda...</p>
        </div>
      )}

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
                {dirty || isSaving || isAutosaving ? (
                  <span style={{ color: isSaving || isAutosaving ? "var(--primary)" : "var(--warning)", marginLeft: "0.5rem" }}>
                    {isSaving || isAutosaving ? "Menyimpan..." : "Belum tersimpan"}
                  </span>
                ) : (
                  <span style={{ color: "var(--success)", marginLeft: "0.5rem" }}>Tersimpan</span>
                )}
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
              <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={isSaving}>
                {isSaving ? <RefreshCw size={14} style={{ animation: "spin-slow 1s linear infinite" }} /> : <Save size={14} />}
                {isSaving ? "Menyimpan..." : "Simpan"}
              </button>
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
                  <span>{img.caption || img.file?.name || "Gambar"}</span>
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
