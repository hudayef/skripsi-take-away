/**
 * =========================================
 * Skripizee — AI Service
 * -----------------------------------------
 * OpenAI integration with prompt engineering
 * for thesis writing assistance. Falls back
 * to mock responses when API key is missing.
 * =========================================
 */

import { OpenAiProvider, estimateCost, type AiUsage } from "../../lib/ai-provider";
import prisma from "../../lib/prisma";
import { computeStatistics as computeStatisticsEngine } from "../../lib/statistics";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o";

const provider = OPENAI_API_KEY
  ? new OpenAiProvider({ apiKey: OPENAI_API_KEY, model: OPENAI_MODEL })
  : null;

// ============================================
// Input Interfaces
// ============================================

interface TitleInput {
  department: string;
  interests: string;
  method?: string;
  keywords?: string;
}

interface ProposalInput {
  title: string;
  department?: string;
}

interface ChapterInput {
  thesisTitle: string;
  chapterNumber: number;
  section?: string;
  context?: string;
}

interface ChatInput {
  message: string;
  context?: string;
}

interface DefenseQuestionsInput {
  thesisTitle: string;
  chapters?: string[];
}

interface DefenseScoreInput {
  question: string;
  answer: string;
  chapter: number;
}

interface QuestionnaireInput {
  type: "Likert" | "TAM" | "UTAUT" | "SERVQUAL";
  variables: string[];
  itemsPerVariable: number;
  scale?: number;
}

interface PresentationInput {
  thesisTitle: string;
  slideCount: number;
  department?: string;
}

interface CitationInput {
  source: string;
  format: "APA7" | "IEEE" | "HARVARD" | "CHICAGO";
}

interface LiteratureInput {
  topic: string;
  description?: string;
}

interface ResearchGapInput {
  topic: string;
  previousResearch?: string;
}

interface DataAnalysisInput {
  method: string;
  data: string;
  context?: string;
}

// ============================================
// AI Service Class
// ============================================

export class AiService {
  /**
   * Run a completion through the configured provider and persist token usage.
   * Throws when no provider is configured so callers can fall back to mocks.
   */
  private async complete(
    params: {
      userId?: string;
      feature: string;
      system?: string;
      prompt: string;
      temperature?: number;
      maxTokens?: number;
      json?: boolean;
    }
  ): Promise<string> {
    if (!provider) {
      throw new Error("AI_PROVIDER_NOT_CONFIGURED");
    }

    const { content, usage } = await provider.complete({
      system: params.system,
      prompt: params.prompt,
      temperature: params.temperature,
      maxTokens: params.maxTokens,
      json: params.json,
    });

    if (usage && params.userId) {
      await this.recordUsage(params.userId, params.feature, usage);
    }
    return content;
  }

  private async recordUsage(userId: string, feature: string, usage: AiUsage) {
    try {
      await prisma.aiUsage.create({
        data: {
          userId,
          feature,
          model: OPENAI_MODEL,
          promptTokens: usage.promptTokens,
          completionTokens: usage.completionTokens,
          totalTokens: usage.totalTokens,
          cost: estimateCost(OPENAI_MODEL, usage.promptTokens, usage.completionTokens),
        },
      });
    } catch (error) {
      console.error("Failed to record AI usage:", error);
    }
  }

  /**
   * Generate 50 thesis title suggestions
   */
  async generateTitles(input: TitleInput, userId?: string) {
    if (!provider) {
      return this.getMockTitles(input);
    }

    const prompt = `Anda adalah ahli akademik di bidang ${input.department}.
Buatkan 10 ide judul skripsi berdasarkan:
- Jurusan: ${input.department}
- Minat penelitian: ${input.interests}
${input.method ? `- Metode penelitian: ${input.method}` : ""}
${input.keywords ? `- Kata kunci: ${input.keywords}` : ""}

Format output sebagai JSON array:
[{
  "title": "Judul lengkap",
  "difficulty": "Mudah|Sedang|Sulit",
  "novelty": "Rendah|Sedang|Tinggi",
  "description": "Deskripsi singkat 1-2 kalimat",
  "keywords": ["kata kunci 1", "kata kunci 2"],
  "references": ["Referensi 1", "Referensi 2"]
}]`;

    const content = await this.complete({
      userId,
      feature: "titles",
      prompt,
      temperature: 0.8,
      json: true,
    });

    return JSON.parse(content || "[]");
  }

  /**
   * Generate full thesis proposal
   */
  async generateProposal(input: ProposalInput, userId?: string) {
    if (!provider) {
      return this.getMockProposal(input);
    }

    const prompt = `Anda adalah dosen pembimbing skripsi di ${input.department || "universitas Indonesia"}.
Buatkan proposal skripsi lengkap untuk judul: "${input.title}"

Buatkan dalam format JSON:
{
  "background": "Latar belakang minimal 1000 kata",
  "problemStatement": "Rumusan masalah",
  "objectives": "Tujuan penelitian",
  "benefits": "Manfaat penelitian",
  "limitations": "Batasan masalah",
  "hypothesis": "Hipotesis penelitian"
}

Gunakan bahasa Indonesia akademik yang formal dan sitasi referensi.`;

    const content = await this.complete({
      userId,
      feature: "proposal",
      prompt,
      temperature: 0.7,
      maxTokens: 4000,
      json: true,
    });

    return JSON.parse(content || "{}");
  }

  /**
   * Generate a thesis chapter
   */
  async generateChapter(input: ChapterInput, userId?: string) {
    if (!provider) {
      return {
        content: `[AI Generated Content for Bab ${input.chapterNumber}]\n\nKonten akan di-generate oleh AI ketika OpenAI API key dikonfigurasi.\n\nJudul: ${input.thesisTitle}`,
      };
    }

    const chapterNames: Record<number, string> = {
      1: "Pendahuluan", 2: "Tinjauan Pustaka",
      3: "Metodologi Penelitian", 4: "Hasil dan Pembahasan",
      5: "Kesimpulan dan Saran",
    };

    const prompt = `Buatkan isi ${chapterNames[input.chapterNumber] || "bab"} untuk skripsi berjudul "${input.thesisTitle}".
${input.section ? `Fokus pada bagian: ${input.section}` : ""}
${input.context ? `Konteks: ${input.context}` : ""}

Gunakan bahasa Indonesia akademik yang formal. Minimal 500 kata.`;

    const content = await this.complete({
      userId,
      feature: "chapter",
      prompt,
      temperature: 0.7,
      maxTokens: 3000,
    });

    return { content };
  }

  /**
   * Chat with AI Dosen Pembimbing
   */
  async chatWithDosen(input: ChatInput, userId?: string) {
    if (!provider) {
      return "Terima kasih atas pertanyaan Anda. AI Dosen akan memberikan respons yang lebih detail ketika OpenAI API key dikonfigurasi. Untuk saat ini, silakan gunakan platform dengan fitur mock data.";
    }

    const systemPrompt = `Anda adalah AI Dosen Pembimbing Skripsi yang berpengalaman.
Peran Anda:
- Mengoreksi dan memberi saran untuk draft skripsi mahasiswa
- Memberikan feedback yang konstruktif
- Menjawab pertanyaan tentang metodologi penelitian
- Memberikan panduan penulisan akademik

Gaya komunikasi:
- Profesional tapi ramah
- Berikan saran yang spesifik dan actionable
- Gunakan contoh jika memungkinkan
- Berikan pujian untuk hal yang sudah baik`;

    const content = await this.complete({
      userId,
      feature: "chat",
      system: systemPrompt,
      prompt: input.message,
      temperature: 0.7,
      maxTokens: 1500,
    });

    return content;
  }

  /**
   * Generate defense questions with multi-level answers
   */
  async generateDefenseQuestions(input: DefenseQuestionsInput, userId?: string) {
    if (!provider) {
      return this.getMockDefenseQuestions(input);
    }

    const prompt = `Anda adalah dosen penguji sidang skripsi. Buatkan 10 pertanyaan sidang untuk skripsi berjudul "${input.thesisTitle}".

Buat pertanyaan dari Bab 1-5 dengan variasi tingkat kesulitan.

Format output sebagai JSON:
{
  "questions": [{
    "id": 1,
    "chapter": 1,
    "difficulty": "EASY|MEDIUM|HARD|VERY_HARD",
    "question": "Pertanyaan dosen penguji",
    "answers": {
      "short": "Jawaban singkat 1-2 kalimat",
      "standard": "Jawaban standar 3-5 kalimat",
      "professional": "Jawaban profesional dengan data/referensi",
      "academic": "Jawaban akademik mendalam dengan sitasi"
    }
  }]
}`;

    const content = await this.complete({
      userId,
      feature: "defense_questions",
      prompt,
      temperature: 0.7,
      maxTokens: 4000,
      json: true,
    });

    return JSON.parse(content || '{"questions":[]}');
  }

  /**
   * Score a defense simulation answer
   */
  async scoreDefenseAnswer(input: DefenseScoreInput, userId?: string) {
    if (!provider) {
      return this.getMockScore();
    }

    const prompt = `Anda adalah dosen penguji sidang skripsi. Berikan skor untuk jawaban mahasiswa.

Pertanyaan: "${input.question}"
Jawaban mahasiswa: "${input.answer}"
Bab: ${input.chapter}

Berikan skor 0-100 untuk setiap kategori dan feedback singkat dalam format JSON:
{
  "scores": {
    "knowledge": 75,
    "communication": 80,
    "logic": 70,
    "argumentation": 85
  },
  "feedback": "Feedback konstruktif 2-3 kalimat",
  "grade": "A|B+|B|C+|C|D"
}`;

    const content = await this.complete({
      userId,
      feature: "defense_score",
      prompt,
      temperature: 0.5,
      json: true,
    });

    return JSON.parse(content || "{}");
  }

  /**
   * Generate research questionnaire
   */
  async generateQuestionnaire(input: QuestionnaireInput, userId?: string) {
    if (!provider) {
      return this.getMockQuestionnaire(input);
    }

    const prompt = `Anda adalah ahli metodologi penelitian. Buatkan kuesioner penelitian dengan spesifikasi:
- Tipe: ${input.type}
- Variabel: ${input.variables.join(", ")}
- Jumlah item per variabel: ${input.itemsPerVariable}
- Skala: ${input.scale || 5} poin

Format output sebagai JSON:
{
  "questionnaire": [{
    "variable": "Nama Variabel",
    "indicators": [{
      "name": "Nama Indikator",
      "items": [{
        "code": "X1.1",
        "question": "Pertanyaan kuesioner",
        "type": "positive|negative"
      }]
    }]
  }]
}`;

    const content = await this.complete({
      userId,
      feature: "questionnaire",
      prompt,
      temperature: 0.6,
      maxTokens: 4000,
      json: true,
    });

    return JSON.parse(content || '{"questionnaire":[]}');
  }

  /**
   * Generate presentation slides
   */
  async generatePresentation(input: PresentationInput, userId?: string) {
    if (!provider) {
      return this.getMockPresentation(input);
    }

    const prompt = `Buatkan konten presentasi sidang skripsi untuk judul "${input.thesisTitle}".
Jumlah slide: ${input.slideCount}
${input.department ? `Jurusan: ${input.department}` : ""}

Format output sebagai JSON:
{
  "slides": [{
    "slideNumber": 1,
    "title": "Judul Slide",
    "subtitle": "Subjudul (opsional)",
    "bullets": ["Poin 1", "Poin 2", "Poin 3"],
    "notes": "Catatan presenter"
  }]
}`;

    const content = await this.complete({
      userId,
      feature: "presentation",
      prompt,
      temperature: 0.6,
      maxTokens: 4000,
      json: true,
    });

    return JSON.parse(content || '{"slides":[]}');
  }

  /**
   * Generate formatted citation
   */
  async generateCitation(input: CitationInput, userId?: string) {
    if (!provider) {
      return this.getMockCitation(input);
    }

    const prompt = `Anda adalah ahli sitasi akademik. Format sumber berikut ke format ${input.format}:
Sumber: "${input.source}"

Berikan output JSON:
{
  "formatted": "Sitasi lengkap yang sudah diformat",
  "title": "Judul artikel/buku",
  "authors": "Penulis",
  "year": "Tahun",
  "journal": "Nama jurnal/penerbit",
  "doi": "DOI jika ada",
  "url": "URL jika ada"
}`;

    const content = await this.complete({
      userId,
      feature: "citation",
      prompt,
      temperature: 0.3,
      json: true,
    });

    return JSON.parse(content || "{}");
  }

  /**
   * Analyze literature for a topic
   */
  async analyzeLiterature(input: LiteratureInput, userId?: string) {
    if (!provider) {
      return this.getMockLiterature(input);
    }

    const prompt = `Anda adalah ahli penelitian akademik. Buatkan analisis literature review untuk topik:
Topik: "${input.topic}"
${input.description ? `Deskripsi: ${input.description}` : ""}

Berikan output JSON:
{
  "summary": "Ringkasan umum topik",
  "themes": [{"title": "Tema", "description": "Penjelasan", "keyFindings": ["Finding 1"]}],
  "trends": ["Trend 1", "Trend 2"],
  "keyAuthors": ["Author (Year)"],
  "suggestedReferences": ["Referensi lengkap APA7"]
}`;

    const content = await this.complete({
      userId,
      feature: "literature",
      prompt,
      temperature: 0.6,
      maxTokens: 3000,
      json: true,
    });

    return JSON.parse(content || "{}");
  }

  /**
   * Detect research gaps
   */
  async detectResearchGap(input: ResearchGapInput, userId?: string) {
    if (!provider) {
      return this.getMockResearchGap(input);
    }

    const prompt = `Anda adalah ahli metodologi penelitian. Analisis research gap untuk:
Topik: "${input.topic}"
${input.previousResearch ? `Penelitian terdahulu:\n${input.previousResearch}` : ""}

Berikan output JSON:
{
  "gaps": [{"area": "Area gap", "description": "Penjelasan", "opportunity": "Peluang penelitian", "priority": "HIGH|MEDIUM|LOW"}],
  "noveltyScore": 75,
  "suggestions": ["Saran 1"],
  "existingStrengths": ["Kekuatan 1"],
  "existingWeaknesses": ["Kelemahan 1"]
}`;

    const content = await this.complete({
      userId,
      feature: "research_gap",
      prompt,
      temperature: 0.6,
      maxTokens: 3000,
      json: true,
    });

    return JSON.parse(content || "{}");
  }

  /**
   * Analyze statistical data
   */
  async analyzeData(input: DataAnalysisInput, userId?: string) {
    if (!provider) {
      return this.getMockDataAnalysis(input);
    }

    const prompt = `Anda adalah ahli statistik penelitian. Analisis data berikut:
Metode: ${input.method}
Data: ${input.data}
${input.context ? `Konteks: ${input.context}` : ""}

Berikan output JSON:
{
  "interpretation": "Interpretasi hasil analisis",
  "results": [{"metric": "Nama metrik", "value": "Nilai", "interpretation": "Arti"}],
  "conclusion": "Kesimpulan statistik",
  "recommendations": ["Rekomendasi 1"]
}`;

    const content = await this.complete({
      userId,
      feature: "data_analysis",
      prompt,
      temperature: 0.5,
      maxTokens: 3000,
      json: true,
    });

    return JSON.parse(content || "{}");
  }

  /**
   * Compute real statistics from raw numeric data (no AI involved)
   */
  async computeStatistics(input: DataAnalysisInput) {
    return computeStatisticsEngine(input.method, input.data);
  }

  // ============================================
  // Mock Responses (when no API key)
  // ============================================

  private getMockTitles(input: TitleInput) {
    return {
      titles: [
        {
          title: `Analisis Pengaruh ${input.interests} Terhadap Kinerja Organisasi di Era Digital`,
          difficulty: "Sedang", novelty: "Tinggi",
          description: "Menganalisis dampak teknologi terhadap efisiensi organisasi modern.",
          keywords: [input.department, input.interests, "Digital"],
          references: ["Smith et al., 2023", "Johnson, 2022"],
        },
        {
          title: `Implementasi ${input.interests} Berbasis Machine Learning untuk ${input.department}`,
          difficulty: "Sulit", novelty: "Tinggi",
          description: "Menerapkan pendekatan ML untuk pemecahan masalah di bidang terkait.",
          keywords: ["Machine Learning", input.interests, input.department],
          references: ["Zhang et al., 2024", "Brown, 2023"],
        },
        {
          title: `Pengaruh ${input.interests} Terhadap Kepuasan Pengguna: Studi Kasus ${input.department}`,
          difficulty: "Mudah", novelty: "Sedang",
          description: "Survey kepuasan pengguna menggunakan model TAM.",
          keywords: [input.interests, "Kepuasan Pengguna", "TAM"],
          references: ["Davis, 1989", "Venkatesh, 2012"],
        },
      ],
    };
  }

  private getMockProposal(input: ProposalInput) {
    return {
      background: `Latar belakang penelitian untuk judul "${input.title}" akan di-generate oleh AI. Konfigurasi OPENAI_API_KEY di file .env untuk mengaktifkan fitur ini.`,
      problemStatement: "Rumusan masalah akan di-generate oleh AI.",
      objectives: "Tujuan penelitian akan di-generate oleh AI.",
      benefits: "Manfaat penelitian akan di-generate oleh AI.",
      limitations: "Batasan masalah akan di-generate oleh AI.",
      hypothesis: "Hipotesis akan di-generate oleh AI.",
    };
  }

  private getMockDefenseQuestions(_input: DefenseQuestionsInput) {
    return {
      questions: [
        {
          id: 1, chapter: 1, difficulty: "EASY",
          question: "Apa yang melatarbelakangi penelitian ini?",
          answers: {
            short: "Penelitian ini dilatarbelakangi oleh meningkatnya kebutuhan akan solusi digital dalam bidang terkait.",
            standard: "Penelitian ini dilatarbelakangi oleh pertumbuhan pesat teknologi digital yang mempengaruhi berbagai sektor. Data menunjukkan peningkatan signifikan dalam adopsi teknologi oleh pengguna.",
            professional: "Latar belakang penelitian berkaitan dengan fenomena transformasi digital yang sedang terjadi. Berdasarkan data statistik terbaru, terdapat peningkatan signifikan dalam penggunaan teknologi yang perlu dikaji dampaknya.",
            academic: "Penelitian ini berangkat dari adanya research gap dalam literatur terkait. Merujuk pada teori yang dikemukakan oleh para ahli, masih diperlukan validasi empiris dalam konteks lokal.",
          },
        },
        {
          id: 2, chapter: 2, difficulty: "MEDIUM",
          question: "Jelaskan teori utama yang menjadi landasan penelitian Anda!",
          answers: {
            short: "Teori utama yang digunakan adalah Technology Acceptance Model (TAM) oleh Davis (1989).",
            standard: "Penelitian ini menggunakan Technology Acceptance Model (TAM) sebagai kerangka teori utama. TAM menjelaskan bahwa adopsi teknologi dipengaruhi oleh perceived usefulness dan perceived ease of use.",
            professional: "Kerangka teori penelitian ini dibangun di atas Technology Acceptance Model (TAM) yang dikembangkan oleh Davis (1989) dan telah divalidasi dalam lebih dari 1.000 studi empiris. Model ini relevan karena fokus pada faktor-faktor penerimaan teknologi.",
            academic: "Landasan teori utama mengacu pada Technology Acceptance Model (TAM) oleh Davis (1989) yang telah melalui berbagai modifikasi dan pengembangan. Dalam konteks penelitian ini, TAM dipilih berdasarkan systematic literature review yang menunjukkan tingkat reliabilitas Cronbach Alpha rata-rata 0.87.",
          },
        },
        {
          id: 3, chapter: 3, difficulty: "HARD",
          question: "Bagaimana Anda menentukan ukuran sampel dan teknik sampling?",
          answers: {
            short: "Sampel ditentukan menggunakan rumus Slovin dengan error 5%, menggunakan purposive sampling.",
            standard: "Ukuran sampel dihitung menggunakan rumus Slovin dengan margin of error 5%. Teknik purposive sampling dipilih dengan kriteria responden yang telah ditentukan sebelumnya.",
            professional: "Penentuan ukuran sampel menggunakan dual approach: rumus Slovin dan rule of thumb SEM. Purposive sampling dipilih karena memungkinkan pemilihan responden yang memahami konteks penelitian.",
            academic: "Penentuan ukuran sampel mempertimbangkan: (1) kecukupan statistik via formula Slovin, (2) kesesuaian dengan teknik analisis SEM menurut Hair et al. (2019), dan (3) response rate adjustment 20%. Teknik non-probability sampling tipe purposive sesuai rekomendasi Creswell (2014).",
          },
        },
        {
          id: 4, chapter: 4, difficulty: "HARD",
          question: "Bagaimana Anda menginterpretasikan hasil uji hipotesis?",
          answers: {
            short: "Hasil uji hipotesis menunjukkan bahwa variabel independen berpengaruh signifikan terhadap variabel dependen.",
            standard: "Berdasarkan hasil analisis regresi, diperoleh nilai signifikansi < 0.05 yang berarti hipotesis diterima. Variabel independen terbukti memiliki pengaruh positif dan signifikan.",
            professional: "Interpretasi hasil uji hipotesis dilakukan melalui analisis path coefficient dan t-statistics. Dengan tingkat kepercayaan 95%, seluruh hipotesis menunjukkan hubungan signifikan dengan effect size yang memadai.",
            academic: "Pengujian hipotesis menggunakan bootstrapping 5000 subsample menunjukkan bahwa semua path coefficient signifikan pada level α=0.05. Nilai R² adjusted sebesar 0.67 mengindikasikan model mampu menjelaskan 67% varians variabel dependen, yang menurut Cohen (1988) termasuk kategori substantial.",
          },
        },
        {
          id: 5, chapter: 5, difficulty: "MEDIUM",
          question: "Apa saran Anda untuk penelitian selanjutnya?",
          answers: {
            short: "Penelitian selanjutnya disarankan untuk memperluas cakupan sampel dan menambah variabel moderasi.",
            standard: "Saran untuk penelitian selanjutnya mencakup: perluasan populasi, penambahan variabel moderasi seperti demografi, dan penggunaan metode longitudinal untuk melihat perubahan dari waktu ke waktu.",
            professional: "Beberapa rekomendasi untuk peneliti selanjutnya: (1) replikasi dengan sampel yang lebih besar dan beragam, (2) integrasi variabel moderasi, (3) pendekatan mixed-method untuk triangulasi data, (4) studi longitudinal.",
            academic: "Implikasi untuk penelitian mendatang meliputi: (1) replikasi cross-cultural sesuai rekomendasi Hofstede (2010), (2) integrasi variabel mediasi dan moderasi, (3) penggunaan SEM-PLS untuk model yang lebih kompleks, (4) pendekatan longitudinal minimal 3 tahun.",
          },
        },
      ],
    };
  }

  private getMockScore() {
    const base = 60 + Math.floor(Math.random() * 25);
    return {
      scores: {
        knowledge: base + Math.floor(Math.random() * 10),
        communication: base + Math.floor(Math.random() * 15),
        logic: base + Math.floor(Math.random() * 10),
        argumentation: base + Math.floor(Math.random() * 12),
      },
      feedback: "Jawaban Anda sudah cukup baik. Untuk meningkatkan kualitas jawaban, coba tambahkan referensi spesifik dan data pendukung. Gunakan struktur jawaban yang lebih sistematis.",
      grade: base > 75 ? "B+" : base > 65 ? "B" : "C+",
    };
  }

  private getMockQuestionnaire(input: QuestionnaireInput) {
    const questionnaire = input.variables.map((variable, vi) => ({
      variable,
      indicators: [
        {
          name: `Indikator ${variable} 1`,
          items: Array.from({ length: Math.min(input.itemsPerVariable, 3) }, (_, i) => ({
            code: `X${vi + 1}.${i + 1}`,
            question: `Saya merasa ${variable.toLowerCase()} mempengaruhi pengalaman saya secara ${["positif", "signifikan", "langsung"][i] || "positif"}`,
            type: "positive" as const,
          })),
        },
        {
          name: `Indikator ${variable} 2`,
          items: Array.from({ length: Math.min(input.itemsPerVariable, 2) }, (_, i) => ({
            code: `X${vi + 1}.${i + 4}`,
            question: `Menurut saya, ${variable.toLowerCase()} adalah faktor ${["penting", "utama"][i] || "penting"} dalam konteks penelitian ini`,
            type: "positive" as const,
          })),
        },
      ],
    }));

    return { questionnaire };
  }

  private getMockPresentation(input: PresentationInput) {
    const baseSlides = [
      { slideNumber: 1, title: "Halaman Judul", subtitle: input.thesisTitle, bullets: ["Nama Mahasiswa", "NIM", "Program Studi", "Dosen Pembimbing"], notes: "Perkenalkan diri dan sebutkan judul skripsi" },
      { slideNumber: 2, title: "Outline Presentasi", subtitle: "Agenda", bullets: ["Latar Belakang", "Rumusan Masalah", "Tujuan Penelitian", "Metodologi", "Hasil & Pembahasan", "Kesimpulan"], notes: "Jelaskan alur presentasi" },
      { slideNumber: 3, title: "Latar Belakang", subtitle: "BAB I — Pendahuluan", bullets: ["Fenomena yang melatarbelakangi penelitian", "Data statistik pendukung", "Research gap yang ditemukan", "Urgensi penelitian"], notes: "Gunakan data statistik terbaru" },
      { slideNumber: 4, title: "Rumusan Masalah", subtitle: "BAB I — Pendahuluan", bullets: ["Rumusan masalah 1", "Rumusan masalah 2", "Rumusan masalah 3"], notes: "Sebutkan rumusan masalah dengan jelas" },
      { slideNumber: 5, title: "Tujuan Penelitian", subtitle: "BAB I — Pendahuluan", bullets: ["Tujuan umum penelitian", "Tujuan khusus 1", "Tujuan khusus 2", "Tujuan khusus 3"], notes: "Tujuan harus SMART" },
      { slideNumber: 6, title: "Tinjauan Pustaka", subtitle: "BAB II — Landasan Teori", bullets: ["Teori utama yang digunakan", "Definisi variabel penelitian", "Penelitian terdahulu", "Kerangka berpikir"], notes: "Fokus pada teori yang paling relevan" },
      { slideNumber: 7, title: "Kerangka Berpikir & Hipotesis", subtitle: "BAB II", bullets: ["Diagram kerangka berpikir", "H1: Hipotesis pertama", "H2: Hipotesis kedua", "H3: Hipotesis ketiga"], notes: "Tampilkan diagram kerangka berpikir" },
      { slideNumber: 8, title: "Metodologi Penelitian", subtitle: "BAB III", bullets: ["Jenis penelitian: Kuantitatif", "Populasi dan sampel", "Teknik pengumpulan data", "Teknik analisis data"], notes: "Jelaskan metode secara ringkas" },
      { slideNumber: 9, title: "Hasil Penelitian", subtitle: "BAB IV", bullets: ["Profil responden", "Hasil uji validitas & reliabilitas", "Hasil analisis deskriptif", "Hasil uji hipotesis"], notes: "Tampilkan tabel atau grafik penting" },
      { slideNumber: 10, title: "Pembahasan", subtitle: "BAB IV", bullets: ["Interpretasi hasil", "Perbandingan dengan penelitian terdahulu", "Implikasi temuan", "Keterbatasan penelitian"], notes: "Hubungkan hasil dengan teori" },
      { slideNumber: 11, title: "Kesimpulan", subtitle: "BAB V", bullets: ["Kesimpulan penelitian", "Jawaban atas rumusan masalah", "Implikasi teoritis", "Implikasi praktis"], notes: "Ringkas dan jelas" },
      { slideNumber: 12, title: "Saran", subtitle: "BAB V", bullets: ["Saran bagi akademisi", "Saran bagi praktisi", "Saran bagi penelitian selanjutnya"], notes: "Saran harus spesifik dan actionable" },
      { slideNumber: 13, title: "Daftar Pustaka", subtitle: "Referensi Utama", bullets: ["5-10 referensi utama yang paling relevan"], notes: "Tampilkan referensi kunci saja" },
      { slideNumber: 14, title: "Lampiran", subtitle: "Data Pendukung", bullets: ["Instrumen penelitian", "Tabel data lengkap", "Surat izin penelitian"], notes: "Siapkan lampiran jika ditanya" },
      { slideNumber: 15, title: "Terima Kasih", subtitle: "Q&A Session", bullets: ["Sesi tanya jawab", "Kontak: email@university.ac.id"], notes: "Tutup presentasi dengan percaya diri" },
    ];

    return {
      slides: baseSlides.slice(0, input.slideCount),
    };
  }

  private getMockCitation(input: CitationInput) {
    const formats: Record<string, string> = {
      APA7: `Author, A. B. (2024). ${input.source}. Journal of Research, 15(2), 123-145. https://doi.org/10.1234/example`,
      IEEE: `[1] A. B. Author, "${input.source}," J. Research, vol. 15, no. 2, pp. 123-145, 2024.`,
      HARVARD: `Author, AB 2024, '${input.source}', Journal of Research, vol. 15, no. 2, pp. 123-145.`,
      CHICAGO: `Author, A. B. "${input.source}." Journal of Research 15, no. 2 (2024): 123-145.`,
    };
    return {
      formatted: formats[input.format] || formats.APA7,
      title: input.source,
      authors: "Author, A. B.",
      year: "2024",
      journal: "Journal of Research",
      doi: "10.1234/example",
      url: "",
    };
  }

  private getMockLiterature(input: LiteratureInput) {
    return {
      summary: `Topik "${input.topic}" merupakan area penelitian yang berkembang pesat dalam dekade terakhir. Berbagai studi telah mengeksplorasi aspek-aspek yang berbeda dari topik ini, namun masih terdapat ruang untuk penelitian lebih lanjut.`,
      themes: [
        {
          title: "Perkembangan Teoritis",
          description: `Kerangka teori terkait ${input.topic} telah mengalami evolusi signifikan sejak awal kemunculannya.`,
          keyFindings: ["Teori dasar telah divalidasi dalam berbagai konteks", "Modifikasi model diperlukan untuk konteks digital", "Integrasi dengan teori baru menunjukkan hasil yang menjanjikan"],
        },
        {
          title: "Implementasi dan Praktik",
          description: "Penerapan konsep dalam praktik menunjukkan variasi hasil yang signifikan berdasarkan konteks.",
          keyFindings: ["Implementasi di sektor pendidikan menunjukkan peningkatan 30%", "Adopsi teknologi bervariasi berdasarkan demografi", "Faktor budaya mempengaruhi efektivitas implementasi"],
        },
        {
          title: "Metodologi Penelitian",
          description: "Pendekatan penelitian yang digunakan meliputi metode kuantitatif, kualitatif, dan mixed-method.",
          keyFindings: ["Metode kuantitatif mendominasi (65% studi)", "Mixed-method semakin populer dalam 5 tahun terakhir", "Studi longitudinal masih jarang dilakukan"],
        },
      ],
      trends: ["Peningkatan penggunaan AI/ML dalam analisis", "Fokus pada user experience dan human-centered design", "Integrasi big data untuk pengambilan keputusan", "Penelitian cross-cultural semakin meningkat"],
      keyAuthors: ["Smith et al. (2023)", "Johnson & Lee (2022)", "Wijaya et al. (2024)", "Zhang & Wang (2023)"],
      suggestedReferences: [
        `Smith, J., & Brown, K. (2023). A comprehensive review of ${input.topic}. Journal of Academic Research, 12(3), 45-67.`,
        `Johnson, R., & Lee, S. (2022). Emerging trends in ${input.topic}: A systematic review. International Journal of Innovation, 8(1), 112-134.`,
        `Wijaya, A., Putra, B., & Sari, C. (2024). ${input.topic} in Indonesian context. Asian Research Quarterly, 5(2), 78-95.`,
      ],
    };
  }

  private getMockResearchGap(input: ResearchGapInput) {
    return {
      gaps: [
        {
          area: "Konteks Lokal",
          description: `Sebagian besar penelitian tentang ${input.topic} dilakukan di negara maju. Penelitian di konteks Indonesia masih terbatas.`,
          opportunity: "Replikasi studi internasional dalam konteks budaya Indonesia untuk validasi cross-cultural.",
          priority: "HIGH",
        },
        {
          area: "Metodologi",
          description: "Mayoritas penelitian menggunakan pendekatan cross-sectional. Studi longitudinal sangat jarang.",
          opportunity: "Melakukan studi longitudinal untuk melihat perubahan dan dampak jangka panjang.",
          priority: "HIGH",
        },
        {
          area: "Variabel Moderasi",
          description: "Peran variabel moderasi seperti usia, gender, dan literasi digital belum banyak diteliti.",
          opportunity: "Menambahkan variabel moderasi untuk model yang lebih komprehensif.",
          priority: "MEDIUM",
        },
        {
          area: "Integrasi Teknologi Baru",
          description: "Dampak AI dan machine learning terhadap topik ini belum banyak dieksplorasi.",
          opportunity: "Mengeksplorasi bagaimana teknologi AI mengubah dinamika yang ada.",
          priority: "MEDIUM",
        },
      ],
      noveltyScore: 72,
      suggestions: [
        "Fokus pada konteks Indonesia dengan sampel yang lebih beragam",
        "Gunakan mixed-method untuk triangulasi data",
        "Tambahkan variabel moderasi (demografi, literasi digital)",
        "Pertimbangkan studi longitudinal minimal 6 bulan",
      ],
      existingStrengths: [
        "Banyak referensi internasional tersedia",
        "Framework teoritis sudah mapan",
        "Instrumen penelitian sudah tervalidasi",
      ],
      existingWeaknesses: [
        "Kurangnya penelitian di konteks lokal",
        "Dominasi metode kuantitatif",
        "Minimnya studi longitudinal",
      ],
    };
  }

  private getMockDataAnalysis(input: DataAnalysisInput) {
    return {
      interpretation: `Berdasarkan analisis ${input.method} terhadap data yang diberikan, ditemukan hasil yang signifikan. Data menunjukkan pola yang konsisten dengan hipotesis penelitian.`,
      results: [
        { metric: "Cronbach's Alpha", value: "0.876", interpretation: "Reliabilitas instrumen tinggi (> 0.7)" },
        { metric: "KMO", value: "0.823", interpretation: "Data layak untuk analisis faktor (> 0.6)" },
        { metric: "Sig. Bartlett's Test", value: "0.000", interpretation: "Signifikan (< 0.05), korelasi antar variabel ada" },
        { metric: "R-Square", value: "0.674", interpretation: "Model menjelaskan 67.4% varians variabel dependen" },
        { metric: "Sig. F", value: "0.000", interpretation: "Model regresi signifikan secara keseluruhan" },
      ],
      conclusion: "Hasil analisis menunjukkan bahwa variabel independen memiliki pengaruh signifikan terhadap variabel dependen. Model yang digunakan memiliki goodness of fit yang baik dan hasil dapat diandalkan.",
      recommendations: [
        "Periksa asumsi normalitas dan heteroskedastisitas",
        "Pertimbangkan untuk menambah ukuran sampel jika diperlukan",
        "Lakukan uji multikolinearitas untuk memastikan tidak ada korelasi berlebih antar variabel independen",
        "Interpretasikan koefisien regresi dalam konteks teori yang digunakan",
      ],
    };
  }
}
