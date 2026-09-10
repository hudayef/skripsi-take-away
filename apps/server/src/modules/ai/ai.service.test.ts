/**
 * ===================================================
 * Skripizee — AI Service Unit Tests
 * -----------------------------------------
 * Verifies the mock responses (used when no OpenAI
 * API key is configured) always match the contract
 * the frontend expects. No database or network needed.
 * ===================================================
 */

import { describe, it, expect, beforeEach } from "vitest";
import { AiService } from "./ai.service";

describe("AiService mock responses", () => {
  let service: AiService;

  beforeEach(() => {
    service = new AiService();
  });

  it("generateTitles returns a titles array with required fields", async () => {
    const result = await service.generateTitles({
      department: "Sistem Informasi",
      interests: "E-Commerce",
    });

    expect(Array.isArray(result.titles)).toBe(true);
    expect(result.titles.length).toBeGreaterThan(0);
    for (const title of result.titles) {
      expect(title.title).toBeTruthy();
      expect(title.difficulty).toBeTruthy();
      expect(title.novelty).toBeTruthy();
      expect(title.description).toBeTruthy();
      expect(Array.isArray(title.keywords)).toBe(true);
      expect(Array.isArray(title.references)).toBe(true);
    }
  });

  it("generateProposal returns all required sections", async () => {
    const result = await service.generateProposal({ title: "Pengaruh X terhadap Y" });

    for (const key of ["background", "problemStatement", "objectives", "benefits", "limitations", "hypothesis"]) {
      expect(result[key]).toBeTruthy();
    }
  });

  it("generateChapter returns a chapter placeholder without an API key", async () => {
    const result = await service.generateChapter({ thesisTitle: "Judul Skripsi", chapterNumber: 1 });
    expect(result.content).toContain("Bab 1");
  });

  it("generateDefenseQuestions returns questions with 4 answer levels", async () => {
    const result = await service.generateDefenseQuestions({ thesisTitle: "Judul Skripsi" });
    expect(result.questions.length).toBeGreaterThan(0);

    for (const q of result.questions) {
      for (const level of ["short", "standard", "professional", "academic"]) {
        expect(q.answers[level]).toBeTruthy();
      }
    }
  });

  it("generateQuestionnaire returns one entry per variable", async () => {
    const result = await service.generateQuestionnaire({
      type: "Likert",
      variables: ["X", "Y"],
      itemsPerVariable: 5,
    });
    expect(result.questionnaire).toHaveLength(2);
  });

  it("generatePresentation returns the requested number of slides", async () => {
    const result = await service.generatePresentation({ thesisTitle: "Judul Skripsi", slideCount: 5 });
    expect(result.slides).toHaveLength(5);
  });

  it("generateCitation returns a formatted citation for every format", async () => {
    for (const format of ["APA7", "IEEE", "HARVARD", "CHICAGO"] as const) {
      const result = await service.generateCitation({ source: "Judul Artikel", format });
      expect(result.formatted).toBeTruthy();
      expect(result.title).toBeTruthy();
    }
  });

  it("analyzeLiterature returns summary, themes, and trends", async () => {
    const result = await service.analyzeLiterature({ topic: "Artificial Intelligence" });
    expect(result.summary).toBeTruthy();
    expect(Array.isArray(result.themes)).toBe(true);
    expect(Array.isArray(result.trends)).toBe(true);
  });

  it("detectResearchGap returns gaps and a novelty score", async () => {
    const result = await service.detectResearchGap({ topic: "Artificial Intelligence" });
    expect(Array.isArray(result.gaps)).toBe(true);
    expect(typeof result.noveltyScore).toBe("number");
    expect(Array.isArray(result.suggestions)).toBe(true);
  });

  it("analyzeData returns interpretation and results", async () => {
    const result = await service.analyzeData({ method: "Regresi", data: "N = 100" });
    expect(result.interpretation).toBeTruthy();
    expect(Array.isArray(result.results)).toBe(true);
  });

  it("scoreDefenseAnswer returns scores, feedback, and grade", async () => {
    const result = await service.scoreDefenseAnswer({ question: "Q", answer: "A", chapter: 1 });
    expect(result.scores).toBeTruthy();
    expect(result.feedback).toBeTruthy();
    expect(result.grade).toBeTruthy();
  });

  it("chatWithDosen returns a helpful reply without an API key", async () => {
    const result = await service.chatWithDosen({ message: "Halo" });
    expect(result.length).toBeGreaterThan(0);
  });
});
