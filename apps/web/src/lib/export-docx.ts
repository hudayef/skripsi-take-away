/**
 * ===================================================
 * MODULE : DOCX Export Service
 * PURPOSE :
 * Menghasilkan file .docx dari konten skripsi yang
 * disusun pengguna, termasuk heading, paragraf, dan
 * gambar yang disisipkan (base64).
 *
 * RESPONSIBILITY :
 * - Parsing konten markdown-like ke docx elements
 * - Menyisipkan gambar (dari base64 / URL) ke dokumen
 * - Download file .docx via FileSaver
 * ===================================================
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  ImageRun,
  PageBreak,
  BorderStyle,
  convertInchesToTwip,
} from "docx";
import { saveAs } from "file-saver";

export interface ChapterContent {
  chapterNumber: number;
  title: string;
  sections: {
    title: string;
    content: string;
    images?: InsertedImage[];
  }[];
}

export interface InsertedImage {
  id: string;
  data: Uint8Array;
  width: number;
  height: number;
  caption: string;
}

/**
 * Mengonversi teks multiline menjadi elemen Paragraph untuk docx.
 * Mendukung heading markdown (##), bold (**), italic (*).
 */
function parseContentToParagraphs(text: string, images?: InsertedImage[]): Paragraph[] {
  const paragraphs: Paragraph[] = [];
  const lines = text.split("\n");
  let imageIndex = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      paragraphs.push(new Paragraph({ text: "" }));
      continue;
    }

    // Check for image placeholders like [IMAGE:id]
    const imageMatch = trimmed.match(/^\[IMAGE:(.+?)\]$/);
    if (imageMatch && images) {
      const imageId = imageMatch[1];
      const img = images.find((i) => i.id === imageId);
      if (img) {
        // Image paragraph
        paragraphs.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new ImageRun({
                data: img.data,
                transformation: {
                  width: Math.min(img.width, 500),
                  height: Math.min(img.height, 400),
                },
                type: "png",
              }),
            ],
          })
        );
        // Caption
        if (img.caption) {
          paragraphs.push(
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: img.caption,
                  italics: true,
                  size: 20,
                  color: "666666",
                }),
              ],
              spacing: { after: 200 },
            })
          );
        }
        continue;
      }
    }

    // Heading levels
    if (trimmed.startsWith("### ")) {
      paragraphs.push(
        new Paragraph({
          text: trimmed.replace("### ", ""),
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 200, after: 100 },
        })
      );
    } else if (trimmed.startsWith("## ")) {
      paragraphs.push(
        new Paragraph({
          text: trimmed.replace("## ", ""),
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 240, after: 120 },
        })
      );
    } else if (trimmed.startsWith("# ")) {
      paragraphs.push(
        new Paragraph({
          text: trimmed.replace("# ", ""),
          heading: HeadingLevel.HEADING_1,
          spacing: { before: 360, after: 200 },
        })
      );
    } else {
      // Regular paragraph with inline formatting
      const runs = parseInlineFormatting(trimmed);
      paragraphs.push(
        new Paragraph({
          children: runs,
          spacing: { after: 120, line: 360 },
          alignment: AlignmentType.JUSTIFIED,
        })
      );
    }
  }

  return paragraphs;
}

/**
 * Mem-parsing inline formatting markdown: **bold**, *italic*
 */
function parseInlineFormatting(text: string): TextRun[] {
  const runs: TextRun[] = [];
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|([^*]+))/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match[2]) {
      // Bold
      runs.push(new TextRun({ text: match[2], bold: true, size: 24, font: "Times New Roman" }));
    } else if (match[3]) {
      // Italic
      runs.push(new TextRun({ text: match[3], italics: true, size: 24, font: "Times New Roman" }));
    } else if (match[4]) {
      // Normal
      runs.push(new TextRun({ text: match[4], size: 24, font: "Times New Roman" }));
    }
  }

  if (runs.length === 0) {
    runs.push(new TextRun({ text, size: 24, font: "Times New Roman" }));
  }

  return runs;
}

/**
 * Generate dan download file .docx dari konten skripsi.
 */
export async function exportToDocx(
  thesisTitle: string,
  authorName: string,
  university: string,
  chapters: ChapterContent[]
): Promise<void> {
  const titlePage = [
    new Paragraph({ text: "", spacing: { before: 3000 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: thesisTitle.toUpperCase(),
          bold: true,
          size: 32,
          font: "Times New Roman",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: "SKRIPSI",
          bold: true,
          size: 28,
          font: "Times New Roman",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 1200 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Disusun oleh:`,
          size: 24,
          font: "Times New Roman",
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: authorName,
          bold: true,
          size: 24,
          font: "Times New Roman",
        }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 1200 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: university.toUpperCase(),
          bold: true,
          size: 28,
          font: "Times New Roman",
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: new Date().getFullYear().toString(),
          size: 24,
          font: "Times New Roman",
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
    new Paragraph({
      children: [new PageBreak()],
    }),
  ];

  const chapterParagraphs: Paragraph[] = [];
  for (const chapter of chapters) {
    // Chapter title
    chapterParagraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `BAB ${chapter.chapterNumber}`,
            bold: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { before: 400, after: 100 },
      })
    );
    chapterParagraphs.push(
      new Paragraph({
        children: [
          new TextRun({
            text: chapter.title.toUpperCase(),
            bold: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
      })
    );

    // Sections
    for (const section of chapter.sections) {
      chapterParagraphs.push(
        new Paragraph({
          text: section.title,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 150 },
        })
      );

      const sectionParagraphs = parseContentToParagraphs(section.content, section.images);
      chapterParagraphs.push(...sectionParagraphs);
    }

    // Page break between chapters
    chapterParagraphs.push(new Paragraph({ children: [new PageBreak()] }));
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Times New Roman",
            size: 24,
          },
          paragraph: {
            spacing: { line: 360 },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              right: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1.5),
            },
          },
        },
        children: [...titlePage, ...chapterParagraphs],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${thesisTitle.replace(/\s+/g, "_")}_Skripsi.docx`);
}
