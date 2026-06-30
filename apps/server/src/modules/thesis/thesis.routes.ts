/**
 * =========================================
 * Skripizee — Thesis Routes
 * =========================================
 */
import { Router } from "express";
import { authenticate } from "../auth/auth.middleware";
import {
  createThesis, getTheses, getThesisById,
  updateThesis, deleteThesis,
} from "./thesis.controller";

const router = Router();
router.use(authenticate);

router.post("/", createThesis);
router.get("/", getTheses);
router.get("/:id", getThesisById);
router.put("/:id", updateThesis);
router.delete("/:id", deleteThesis);

export default router;
