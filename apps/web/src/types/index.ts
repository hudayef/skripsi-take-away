/**
 * =========================================
 * Skripizee — TypeScript Type Definitions
 * -----------------------------------------
 * Shared types used across frontend
 * components and API interactions.
 * =========================================
 */

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  university?: string;
  faculty?: string;
  department?: string;
  studentId?: string;
  role: "STUDENT" | "ADMIN";
  plan: "FREE" | "PRO" | "PREMIUM";
  createdAt: string;
}

export interface Thesis {
  id: string;
  userId: string;
  title: string;
  department: string;
  researchMethod?: string;
  status: ThesisStatus;
  progress: number;
  chapters: Chapter[];
  createdAt: string;
  updatedAt: string;
}

export type ThesisStatus = "DRAFT" | "IN_PROGRESS" | "REVIEW" | "REVISION" | "COMPLETED";

export interface Chapter {
  id: string;
  thesisId: string;
  number: number;
  title: string;
  content: string;
  status: ChapterStatus;
  wordCount: number;
  sections: Section[];
  createdAt: string;
  updatedAt: string;
}

export type ChapterStatus = "DRAFT" | "GENERATED" | "REVIEWING" | "REVISED" | "COMPLETED";

export interface Section {
  id: string;
  chapterId: string;
  title: string;
  content: string;
  order: number;
}

export interface Proposal {
  id: string;
  thesisId: string;
  background: string;
  problemStatement: string;
  objectives: string;
  benefits: string;
  limitations: string;
  hypothesis?: string;
  version: number;
  createdAt: string;
}

export interface Citation {
  id: string;
  title: string;
  authors: string;
  year: number;
  journal?: string;
  doi?: string;
  url?: string;
  format: CitationFormat;
  formatted: string;
}

export type CitationFormat = "APA7" | "IEEE" | "HARVARD" | "CHICAGO";

export interface TitleSuggestion {
  title: string;
  difficulty: "Mudah" | "Sedang" | "Sulit";
  novelty: "Rendah" | "Sedang" | "Tinggi";
  description: string;
  keywords: string[];
  references: string[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "error";
  read: boolean;
  createdAt: string;
}

export interface DefenseQuestion {
  id: string;
  chapter: number;
  difficulty: "EASY" | "MEDIUM" | "HARD" | "VERY_HARD";
  question: string;
  answers: {
    short: string;
    standard: string;
    professional: string;
    academic: string;
  };
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface DashboardStats {
  totalTheses: number;
  activeThesis: Thesis | null;
  chaptersCompleted: number;
  totalChapters: number;
  overallProgress: number;
  recentRevisions: Revision[];
  upcomingDeadlines: Deadline[];
  notifications: Notification[];
}

export interface Revision {
  id: string;
  thesisId: string;
  chapter?: number;
  comment: string;
  changes: string;
  createdAt: string;
}

export interface Deadline {
  id: string;
  title: string;
  date: string;
  type: "bimbingan" | "revisi" | "sidang";
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
