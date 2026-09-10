/**
 * ===================================================
 * MODULE : AI API Service
 * PURPOSE :
 * Encapsulates all AI-related API calls to the
 * backend server's /api/ai endpoints.
 *
 * RESPONSIBILITY :
 * - Generate thesis title suggestions
 * - Generate thesis proposal
 * - Generate thesis chapter content
 * - Chat with AI Dosen Pembimbing
 * - Generate defense questions & score answers
 * - Generate questionnaire
 * - Generate presentation slides
 * ===================================================
 */

import { apiClient } from "../axios";
import type { TitleSuggestion, ApiResponse } from "@/types";

// ============================================
// Request Interfaces
// ============================================

export interface GenerateTitlesRequest {
  department: string;
  interests: string;
  method?: string;
  keywords?: string;
}

export interface GenerateProposalRequest {
  title: string;
  department?: string;
}

export interface GenerateChapterRequest {
  thesisTitle: string;
  chapterNumber: number;
  section?: string;
  context?: string;
}

export interface ChatWithDosenRequest {
  message: string;
  context?: string;
}

export interface GenerateDefenseQuestionsRequest {
  thesisTitle: string;
  chapters?: string[];
}

export interface ScoreDefenseAnswerRequest {
  question: string;
  answer: string;
  chapter: number;
}

export interface GenerateQuestionnaireRequest {
  type: "Likert" | "TAM" | "UTAUT" | "SERVQUAL";
  variables: string[];
  itemsPerVariable: number;
  scale?: number;
}

export interface GeneratePresentationRequest {
  thesisTitle: string;
  slideCount: number;
  department?: string;
}

export interface GenerateCitationRequest {
  source: string;
  format: "APA7" | "IEEE" | "HARVARD" | "CHICAGO";
}

export interface AnalyzeLiteratureRequest {
  topic: string;
  description?: string;
}

export interface DetectResearchGapRequest {
  topic: string;
  previousResearch?: string;
}

export interface AnalyzeDataRequest {
  method: string;
  data: string;
  context?: string;
}

// ============================================
// Response Interfaces
// ============================================

export interface TitlesResponse {
  titles: TitleSuggestion[];
}

export interface ProposalResponse {
  background: string;
  problemStatement: string;
  objectives: string;
  benefits: string;
  limitations: string;
  hypothesis: string;
}

export interface ChapterResponse {
  content: string;
}

export interface ChatResponse {
  reply: string;
}

export interface DefenseQuestion {
  id: number;
  chapter: number;
  difficulty: string;
  question: string;
  answers: {
    short: string;
    standard: string;
    professional: string;
    academic: string;
  };
}

export interface DefenseQuestionsResponse {
  questions: DefenseQuestion[];
}

export interface DefenseScoreResponse {
  scores: {
    knowledge: number;
    communication: number;
    logic: number;
    argumentation: number;
  };
  feedback: string;
  grade: string;
}

export interface QuestionnaireItem {
  code: string;
  question: string;
  type: "positive" | "negative";
}

export interface QuestionnaireIndicator {
  name: string;
  items: QuestionnaireItem[];
}

export interface QuestionnaireVariable {
  variable: string;
  indicators: QuestionnaireIndicator[];
}

export interface QuestionnaireResponse {
  questionnaire: QuestionnaireVariable[];
}

export interface PresentationSlide {
  slideNumber: number;
  title: string;
  subtitle?: string;
  bullets: string[];
  notes?: string;
}

export interface PresentationResponse {
  slides: PresentationSlide[];
}

export interface CitationResponse {
  formatted: string;
  title: string;
  authors: string;
  year: string;
  journal: string;
  doi: string;
  url: string;
}

export interface LiteratureTheme {
  title: string;
  description: string;
  keyFindings: string[];
}

export interface LiteratureResponse {
  summary: string;
  themes: LiteratureTheme[];
  trends: string[];
  keyAuthors: string[];
  suggestedReferences: string[];
}

export interface ResearchGap {
  area: string;
  description: string;
  opportunity: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
}

export interface ResearchGapResponse {
  gaps: ResearchGap[];
  noveltyScore: number;
  suggestions: string[];
  existingStrengths: string[];
  existingWeaknesses: string[];
}

export interface DataAnalysisResult {
  metric: string;
  value: string;
  interpretation: string;
}

export interface DataAnalysisResponse {
  interpretation: string;
  results: DataAnalysisResult[];
  conclusion: string;
  recommendations: string[];
}

// ============================================
// API Service
// ============================================

export const aiApi = {
  /**
   * Generate thesis title suggestions
   * POST /api/ai/titles/generate
   */
  generateTitles: async (data: GenerateTitlesRequest): Promise<ApiResponse<TitlesResponse>> => {
    const response = await apiClient.post<ApiResponse<TitlesResponse>>(
      "/ai/titles/generate",
      data
    );
    return response.data;
  },

  /**
   * Generate complete thesis proposal
   * POST /api/ai/proposal/generate
   */
  generateProposal: async (data: GenerateProposalRequest): Promise<ApiResponse<ProposalResponse>> => {
    const response = await apiClient.post<ApiResponse<ProposalResponse>>(
      "/ai/proposal/generate",
      data
    );
    return response.data;
  },

  /**
   * Generate thesis chapter content
   * POST /api/ai/chapter/generate
   */
  generateChapter: async (data: GenerateChapterRequest): Promise<ApiResponse<ChapterResponse>> => {
    const response = await apiClient.post<ApiResponse<ChapterResponse>>(
      "/ai/chapter/generate",
      data
    );
    return response.data;
  },

  /**
   * Chat with AI Dosen Pembimbing
   * POST /api/ai/chat
   */
  chatWithDosen: async (data: ChatWithDosenRequest): Promise<ApiResponse<ChatResponse>> => {
    const response = await apiClient.post<ApiResponse<ChatResponse>>(
      "/ai/chat",
      data
    );
    return response.data;
  },

  /**
   * Generate defense simulation questions
   * POST /api/ai/defense/questions
   */
  generateDefenseQuestions: async (data: GenerateDefenseQuestionsRequest): Promise<ApiResponse<DefenseQuestionsResponse>> => {
    const response = await apiClient.post<ApiResponse<DefenseQuestionsResponse>>(
      "/ai/defense/questions",
      data
    );
    return response.data;
  },

  /**
   * Score a defense simulation answer
   * POST /api/ai/defense/score
   */
  scoreDefenseAnswer: async (data: ScoreDefenseAnswerRequest): Promise<ApiResponse<DefenseScoreResponse>> => {
    const response = await apiClient.post<ApiResponse<DefenseScoreResponse>>(
      "/ai/defense/score",
      data
    );
    return response.data;
  },

  /**
   * Generate research questionnaire
   * POST /api/ai/questionnaire/generate
   */
  generateQuestionnaire: async (data: GenerateQuestionnaireRequest): Promise<ApiResponse<QuestionnaireResponse>> => {
    const response = await apiClient.post<ApiResponse<QuestionnaireResponse>>(
      "/ai/questionnaire/generate",
      data
    );
    return response.data;
  },

  /**
   * Generate presentation slides
   * POST /api/ai/presentation/generate
   */
  generatePresentation: async (data: GeneratePresentationRequest): Promise<ApiResponse<PresentationResponse>> => {
    const response = await apiClient.post<ApiResponse<PresentationResponse>>(
      "/ai/presentation/generate",
      data
    );
    return response.data;
  },

  /**
   * Generate formatted citation
   * POST /api/ai/citation/generate
   */
  generateCitation: async (data: GenerateCitationRequest): Promise<ApiResponse<CitationResponse>> => {
    const response = await apiClient.post<ApiResponse<CitationResponse>>(
      "/ai/citation/generate",
      data
    );
    return response.data;
  },

  /**
   * Analyze literature for a topic
   * POST /api/ai/literature/analyze
   */
  analyzeLiterature: async (data: AnalyzeLiteratureRequest): Promise<ApiResponse<LiteratureResponse>> => {
    const response = await apiClient.post<ApiResponse<LiteratureResponse>>(
      "/ai/literature/analyze",
      data
    );
    return response.data;
  },

  /**
   * Detect research gaps
   * POST /api/ai/research-gap/detect
   */
  detectResearchGap: async (data: DetectResearchGapRequest): Promise<ApiResponse<ResearchGapResponse>> => {
    const response = await apiClient.post<ApiResponse<ResearchGapResponse>>(
      "/ai/research-gap/detect",
      data
    );
    return response.data;
  },

  /**
   * Analyze statistical data
   * POST /api/ai/data/analyze
   */
  analyzeData: async (data: AnalyzeDataRequest): Promise<ApiResponse<DataAnalysisResponse>> => {
    const response = await apiClient.post<ApiResponse<DataAnalysisResponse>>(
      "/ai/data/analyze",
      data
    );
    return response.data;
  },

  /**
   * Compute real statistics from raw numeric data
   * POST /api/ai/data/compute
   */
  computeData: async (data: AnalyzeDataRequest): Promise<ApiResponse<DataAnalysisResponse>> => {
    const response = await apiClient.post<ApiResponse<DataAnalysisResponse>>(
      "/ai/data/compute",
      data
    );
    return response.data;
  },
};
