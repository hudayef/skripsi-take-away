/**
 * =========================================
 * Skripizee — Constants
 * -----------------------------------------
 * Application-wide constants including
 * navigation items, status labels, and
 * configuration values.
 * =========================================
 */

export const APP_NAME = "Skripizee";
export const APP_DESCRIPTION = "Platform AI untuk membantu mahasiswa menyusun skripsi dari awal hingga sidang";

export const NAVIGATION_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
    description: "Ringkasan progress skripsi",
  },
  {
    label: "Generator Judul",
    href: "/judul",
    icon: "Lightbulb",
    description: "Generate ide judul skripsi",
  },
  {
    label: "Proposal",
    href: "/proposal",
    icon: "FileText",
    description: "Buat proposal skripsi",
  },
  {
    label: "Skripsi",
    href: "/skripsi",
    icon: "BookOpen",
    description: "Susun bab 1-5 skripsi",
  },
  {
    label: "Literature Review",
    href: "/literature",
    icon: "Library",
    description: "Review jurnal & literatur",
  },
  {
    label: "Sitasi",
    href: "/citation",
    icon: "Quote",
    description: "Generator daftar pustaka",
  },
  {
    label: "Research Gap",
    href: "/research-gap",
    icon: "Search",
    description: "Temukan celah penelitian",
  },
  {
    label: "Kuesioner",
    href: "/questionnaire",
    icon: "ClipboardList",
    description: "Buat kuesioner penelitian",
  },
  {
    label: "Analisis Data",
    href: "/analysis",
    icon: "BarChart3",
    description: "Analisis statistik",
  },
  {
    label: "AI Dosen",
    href: "/dosen-ai",
    icon: "GraduationCap",
    description: "Chat dengan AI pembimbing",
  },
  {
    label: "Sidang",
    href: "/sidang",
    icon: "Presentation",
    description: "Simulasi & persiapan sidang",
  },
  {
    label: "Presentasi",
    href: "/presentasi",
    icon: "MonitorPlay",
    description: "Generate slide presentasi",
  },
] as const;

export const THESIS_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  DRAFT: { label: "Draft", color: "badge-warning" },
  IN_PROGRESS: { label: "Dalam Proses", color: "badge-primary" },
  REVIEW: { label: "Sedang Review", color: "badge-primary" },
  REVISION: { label: "Perlu Revisi", color: "badge-error" },
  COMPLETED: { label: "Selesai", color: "badge-success" },
};

export const CHAPTER_TITLES: Record<number, string> = {
  1: "Pendahuluan",
  2: "Tinjauan Pustaka",
  3: "Metodologi Penelitian",
  4: "Hasil dan Pembahasan",
  5: "Kesimpulan dan Saran",
};

export const RESEARCH_METHODS = [
  "Kuantitatif",
  "Kualitatif",
  "Mixed Method",
  "Eksperimen",
  "Studi Kasus",
  "Survey",
  "R&D (Research and Development)",
  "Literature Review",
] as const;

export const DEPARTMENTS = [
  "Teknik Informatika",
  "Sistem Informasi",
  "Manajemen",
  "Akuntansi",
  "Ilmu Komunikasi",
  "Psikologi",
  "Pendidikan",
  "Hukum",
  "Ekonomi",
  "Sastra",
  "Teknik Sipil",
  "Teknik Elektro",
  "Teknik Mesin",
  "Kedokteran",
  "Farmasi",
  "Lainnya",
] as const;

export const CITATION_FORMATS = [
  { value: "APA7", label: "APA 7th Edition" },
  { value: "IEEE", label: "IEEE" },
  { value: "HARVARD", label: "Harvard" },
  { value: "CHICAGO", label: "Chicago" },
] as const;

export const DIFFICULTY_LABELS: Record<string, { label: string; color: string }> = {
  EASY: { label: "Mudah", color: "badge-success" },
  MEDIUM: { label: "Sedang", color: "badge-primary" },
  HARD: { label: "Sulit", color: "badge-warning" },
  VERY_HARD: { label: "Sangat Sulit", color: "badge-error" },
};
