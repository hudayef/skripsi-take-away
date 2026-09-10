/**
 * =========================================
 * Skripizee — Thesis Routes
 * =========================================
 */
import { Router } from "express";
import { authenticate } from "../auth/auth.middleware";
import {
  createThesis, getTheses, getThesisById,
  updateThesis, updateChapter, getProposal, upsertProposal,
  createQuestionnaire, getQuestionnaires,
  createDefenseSession, getDefenseSessions,
  updateDefenseSession, updateDefenseQuestion,
  createCitation, getCitations, deleteCitation,
  createLiteratureAnalysis, getLiteratureAnalyses,
  createResearchGapAnalysis, getResearchGapAnalyses,
  createDataAnalysis, getDataAnalyses,
  deleteThesis,
} from "./thesis.controller";

const router = Router();
router.use(authenticate);

router.post("/", createThesis);
router.get("/", getTheses);
router.get("/:id", getThesisById);
router.put("/:id", updateThesis);
router.put("/:id/chapters/:chapterId", updateChapter);
router.get("/:id/proposal", getProposal);
router.put("/:id/proposal", upsertProposal);
router.post("/:id/questionnaires", createQuestionnaire);
router.get("/:id/questionnaires", getQuestionnaires);
router.post("/:id/defenses", createDefenseSession);
router.get("/:id/defenses", getDefenseSessions);
router.put("/:id/defenses/:sessionId", updateDefenseSession);
router.put("/:id/defenses/:sessionId/questions/:questionId", updateDefenseQuestion);
router.post("/:id/citations", createCitation);
router.get("/:id/citations", getCitations);
router.delete("/:id/citations/:citationId", deleteCitation);
router.post("/:id/literature", createLiteratureAnalysis);
router.get("/:id/literature", getLiteratureAnalyses);
router.post("/:id/research-gaps", createResearchGapAnalysis);
router.get("/:id/research-gaps", getResearchGapAnalyses);
router.post("/:id/data-analyses", createDataAnalysis);
router.get("/:id/data-analyses", getDataAnalyses);
router.delete("/:id", deleteThesis);

export default router;
