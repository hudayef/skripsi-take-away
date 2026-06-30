/**
 * =========================================
 * Skripizee — Shared Types
 * -----------------------------------------
 * Types shared between frontend and backend.
 * =========================================
 */

export type Role = "STUDENT" | "ADMIN";
export type Plan = "FREE" | "PRO" | "PREMIUM";
export type ThesisStatus = "DRAFT" | "IN_PROGRESS" | "REVIEW" | "REVISION" | "COMPLETED";
export type ChapterStatus = "DRAFT" | "GENERATED" | "REVIEWING" | "REVISED" | "COMPLETED";
export type CitationFormat = "APA7" | "IEEE" | "HARVARD" | "CHICAGO";
export type QuestionnaireType = "LIKERT" | "TAM" | "UTAUT" | "SERVQUAL";
export type Difficulty = "EASY" | "MEDIUM" | "HARD" | "VERY_HARD";
