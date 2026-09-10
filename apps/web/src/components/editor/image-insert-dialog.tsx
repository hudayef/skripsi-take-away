"use client";

/**
 * ===================================================
 * MODULE : Image Insert Dialog
 * PURPOSE :
 * Komponen modal untuk menyisipkan gambar ke dalam
 * konten skripsi editor. Mendukung upload file dan
 * drag & drop.
 *
 * RESPONSIBILITY :
 * - Upload gambar (PNG, JPG, JPEG)
 * - Preview gambar sebelum insert
 * - Input caption gambar
 * - Mengembalikan data gambar ke parent component
 * ===================================================
 */

import { useState, useRef, useCallback } from "react";
import { ImagePlus, X, Upload, FileImage } from "lucide-react";

export interface ImageData {
  id: string;
  file?: File;
  dataUrl: string;
  previewUrl: string;
  caption: string;
  width: number;
  height: number;
}

interface ImageInsertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (image: ImageData) => void;
}

export default function ImageInsertDialog({
  isOpen,
  onClose,
  onInsert,
}: ImageInsertDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [dataUrl, setDataUrl] = useState<string>("");
  const [caption, setCaption] = useState("");
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // Encode as base64 data URL so images can be persisted and restored later
    const reader = new FileReader();
    reader.onload = () => {
      setDataUrl(String(reader.result ?? ""));
    };
    reader.readAsDataURL(file);

    // Get image dimensions
    const img = new Image();
    img.onload = () => {
      setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleInsert = () => {
    if (!selectedFile) return;

    const imageData: ImageData = {
      id: `img-${Date.now()}`,
      file: selectedFile,
      dataUrl,
      previewUrl,
      caption,
      width: imageDimensions.width,
      height: imageDimensions.height,
    };

    onInsert(imageData);
    resetState();
    onClose();
  };

  const resetState = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setDataUrl("");
    setCaption("");
    setImageDimensions({ width: 0, height: 0 });
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(4px)",
        animation: "fadeIn 0.2s ease",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          resetState();
          onClose();
        }
      }}
    >
      <div
        className="card animate-scaleIn"
        style={{
          width: "100%",
          maxWidth: "560px",
          padding: "2rem",
          boxShadow: "var(--shadow-xl)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <ImagePlus size={20} style={{ color: "var(--primary)" }} />
            <h3 style={{ fontSize: "1.125rem", fontWeight: 600 }}>Sisipkan Gambar</h3>
          </div>
          <button
            onClick={() => { resetState(); onClose(); }}
            className="btn btn-ghost btn-icon"
            style={{ borderRadius: "var(--radius-full)" }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Upload zone */}
        {!selectedFile ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: `2px dashed ${isDragging ? "var(--primary)" : "var(--border)"}`,
              borderRadius: "var(--radius-lg)",
              padding: "3rem 2rem",
              textAlign: "center",
              cursor: "pointer",
              background: isDragging ? "var(--primary-light)" : "var(--bg-soft)",
              transition: "all var(--transition-fast)",
            }}
          >
            <Upload size={40} style={{ color: "var(--text-light)", marginBottom: "1rem" }} />
            <p style={{ fontSize: "0.9375rem", fontWeight: 500, color: "var(--text-dark)", marginBottom: "0.25rem" }}>
              Drag & drop gambar di sini
            </p>
            <p style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
              atau klik untuk memilih file (PNG, JPG, JPEG)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
              style={{ display: "none" }}
            />
          </div>
        ) : (
          <div>
            {/* Preview */}
            <div
              style={{
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
                border: "1px solid var(--border)",
                marginBottom: "1rem",
                position: "relative",
              }}
            >
              <img
                src={previewUrl}
                alt="Preview"
                style={{
                  width: "100%",
                  maxHeight: "300px",
                  objectFit: "contain",
                  background: "var(--bg-muted)",
                  display: "block",
                }}
              />
              <button
                onClick={() => { resetState(); }}
                className="btn btn-ghost btn-icon"
                style={{
                  position: "absolute",
                  top: "8px",
                  right: "8px",
                  background: "rgba(0,0,0,0.5)",
                  color: "white",
                  borderRadius: "var(--radius-full)",
                }}
              >
                <X size={14} />
              </button>
            </div>

            {/* File info */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem", padding: "0.5rem 0.75rem", background: "var(--bg-soft)", borderRadius: "var(--radius-sm)", fontSize: "0.75rem", color: "var(--text-muted)" }}>
              <FileImage size={14} />
              <span>{selectedFile.name}</span>
              <span>•</span>
              <span>{(selectedFile.size / 1024).toFixed(1)} KB</span>
              <span>•</span>
              <span>{imageDimensions.width} × {imageDimensions.height} px</span>
            </div>

            {/* Caption */}
            <div style={{ marginBottom: "1.5rem" }}>
              <label className="label">Keterangan Gambar (Caption)</label>
              <input
                type="text"
                className="input"
                placeholder='Contoh: "Gambar 4.1 Diagram alur sistem"'
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
              <button className="btn btn-secondary" onClick={() => { resetState(); onClose(); }}>
                Batal
              </button>
              <button className="btn btn-primary" onClick={handleInsert}>
                <ImagePlus size={16} />
                Sisipkan Gambar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
