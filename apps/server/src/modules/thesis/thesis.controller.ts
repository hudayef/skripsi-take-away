/**
 * =========================================
 * Skripizee — Thesis Controller
 * -----------------------------------------
 * CRUD operations for thesis management.
 * =========================================
 */
import { Request, Response, NextFunction } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function createThesis(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const { title, department, researchMethod } = req.body;

    if (!title || !department) {
      res.status(400).json({ success: false, error: "Title and department are required" });
      return;
    }

    const thesis = await prisma.thesis.create({
      data: {
        userId,
        title,
        department,
        researchMethod,
        chapters: {
          create: [
            { number: 1, title: "Pendahuluan", content: "" },
            { number: 2, title: "Tinjauan Pustaka", content: "" },
            { number: 3, title: "Metodologi Penelitian", content: "" },
            { number: 4, title: "Hasil dan Pembahasan", content: "" },
            { number: 5, title: "Kesimpulan dan Saran", content: "" },
          ],
        },
      },
      include: { chapters: true },
    });

    res.status(201).json({ success: true, data: thesis });
  } catch (error) { next(error); }
}

export async function getTheses(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const theses = await prisma.thesis.findMany({
      where: { userId },
      include: { chapters: { select: { id: true, number: true, title: true, status: true, wordCount: true } } },
      orderBy: { updatedAt: "desc" },
    });
    res.json({ success: true, data: theses });
  } catch (error) { next(error); }
}

export async function getThesisById(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: req.params.id, userId },
      include: {
        chapters: { include: { sections: true }, orderBy: { number: "asc" } },
        proposals: { orderBy: { version: "desc" }, take: 1 },
        citations: true,
        revisions: { orderBy: { createdAt: "desc" }, take: 10 },
      },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }
    res.json({ success: true, data: thesis });
  } catch (error) { next(error); }
}

export async function updateThesis(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const { title, department, researchMethod, status, progress } = req.body;

    const thesis = await prisma.thesis.updateMany({
      where: { id: req.params.id, userId },
      data: { title, department, researchMethod, status, progress },
    });

    if (thesis.count === 0) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }
    res.json({ success: true, message: "Thesis updated" });
  } catch (error) { next(error); }
}

export async function deleteThesis(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const result = await prisma.thesis.deleteMany({
      where: { id: req.params.id, userId },
    });

    if (result.count === 0) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }
    res.json({ success: true, message: "Thesis deleted" });
  } catch (error) { next(error); }
}
