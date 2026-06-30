/**
 * =========================================
 * Skripizee — AI Routes
 * =========================================
 */
import { Router } from "express";
import { authenticate } from "../auth/auth.middleware";
import {
  generateTitles,
  generateProposal,
  generateChapter,
  chatWithDosen,
  generateDefenseQuestions,
  scoreDefenseAnswer,
  generateQuestionnaire,
  generatePresentation,
  generateCitation,
  analyzeLiterature,
  detectResearchGap,
  analyzeData,
} from "./ai.controller";

const router = Router();
router.use(authenticate);

// Phase 3 endpoints
router.post("/titles/generate", generateTitles);
router.post("/proposal/generate", generateProposal);
router.post("/chapter/generate", generateChapter);
router.post("/chat", chatWithDosen);

// Phase 4 endpoints
router.post("/defense/questions", generateDefenseQuestions);
router.post("/defense/score", scoreDefenseAnswer);
router.post("/questionnaire/generate", generateQuestionnaire);
router.post("/presentation/generate", generatePresentation);

// Phase 5 endpoints
router.post("/citation/generate", generateCitation);
router.post("/literature/analyze", analyzeLiterature);
router.post("/research-gap/detect", detectResearchGap);
router.post("/data/analyze", analyzeData);

export default router;
