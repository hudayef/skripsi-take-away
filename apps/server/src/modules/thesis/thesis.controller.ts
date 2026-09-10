/**
 * =========================================
 * Skripizee — Thesis Controller
 * -----------------------------------------
 * CRUD operations for thesis management.
 * =========================================
 */
import { Request, Response, NextFunction } from "express";
import prisma from "../../lib/prisma";
import { createNotification } from "../../lib/notify";

// Express 5 types route params as string | string[]; Prisma expects a plain string
const asString = (value: string | string[] | undefined): string => String(value);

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

    await createNotification(
      userId,
      "Skripsi Baru Dibuat",
      `Skripsi "${title}" berhasil dibuat beserta 5 bab (1-5). Mulai tulis dari halaman Editor Skripsi.`,
      "success"
    );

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
      where: { id: asString(req.params.id), userId },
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
      where: { id: asString(req.params.id), userId },
      data: { title, department, researchMethod, status, progress },
    });

    if (thesis.count === 0) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }
    res.json({ success: true, message: "Thesis updated" });
  } catch (error) { next(error); }
}

export async function updateChapter(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const id = asString(req.params.id);
    const chapterId = asString(req.params.chapterId);

    // Ensure the thesis belongs to the requesting user
    const thesis = await prisma.thesis.findFirst({
      where: { id, userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const chapter = await prisma.chapter.findFirst({
      where: { id: chapterId, thesisId: thesis.id },
    });

    if (!chapter) {
      res.status(404).json({ success: false, error: "Chapter not found" });
      return;
    }

    const { title, content, status, wordCount, sections } = req.body;

    await prisma.chapter.update({
      where: { id: chapter.id },
      data: {
        ...(title !== undefined ? { title: String(title) } : {}),
        ...(content !== undefined ? { content: String(content) } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(wordCount !== undefined ? { wordCount: Number(wordCount) } : {}),
      },
    });

    // Upsert sections by (chapterId, order) so the editor can persist per-section content
    if (Array.isArray(sections)) {
      for (const sec of sections) {
        const order = Number(sec.order);
        const secData = {
          title: String(sec.title ?? ""),
          content: String(sec.content ?? ""),
          ...(sec.images !== undefined ? { images: sec.images } : {}),
        };
        const existing = await prisma.section.findFirst({
          where: { chapterId: chapter.id, order },
        });

        if (existing) {
          await prisma.section.update({
            where: { id: existing.id },
            data: secData,
          });
        } else {
          await prisma.section.create({
            data: { chapterId: chapter.id, order, ...secData },
          });
        }
      }
    }

    const updated = await prisma.chapter.findUnique({
      where: { id: chapter.id },
      include: { sections: { orderBy: { order: "asc" } } },
    });

    res.json({ success: true, data: updated });
  } catch (error) { next(error); }
}

export async function getProposal(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const proposal = await prisma.proposal.findFirst({
      where: { thesisId: thesis.id },
      orderBy: { version: "desc" },
    });

    res.json({ success: true, data: proposal });
  } catch (error) { next(error); }
}

export async function upsertProposal(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const { background, problemStatement, objectives, benefits, limitations, hypothesis } = req.body;
    const data = {
      background: String(background ?? ""),
      problemStatement: String(problemStatement ?? ""),
      objectives: String(objectives ?? ""),
      benefits: String(benefits ?? ""),
      limitations: String(limitations ?? ""),
      hypothesis: hypothesis !== undefined ? String(hypothesis) : null,
    };

    // Update the latest version if one exists, otherwise create version 1
    const existing = await prisma.proposal.findFirst({
      where: { thesisId: thesis.id },
      orderBy: { version: "desc" },
    });

    const proposal = existing
      ? await prisma.proposal.update({ where: { id: existing.id }, data })
      : await prisma.proposal.create({ data: { thesisId: thesis.id, version: 1, ...data } });

    res.json({ success: true, data: proposal });
  } catch (error) { next(error); }
}

export async function createQuestionnaire(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const { type, title, items } = req.body;
    if (!type || !Array.isArray(items)) {
      res.status(400).json({ success: false, error: "Questionnaire type and items are required" });
      return;
    }

    const questionnaire = await prisma.questionnaire.create({
      data: {
        thesisId: thesis.id,
        type: String(type).toUpperCase() as any,
        title: String(title ?? `Kuesioner ${type}`),
        items,
      },
    });

    res.status(201).json({ success: true, data: questionnaire });
  } catch (error) { next(error); }
}

export async function getQuestionnaires(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const questionnaires = await prisma.questionnaire.findMany({
      where: { thesisId: thesis.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    res.json({ success: true, data: questionnaires });
  } catch (error) { next(error); }
}

export async function createDefenseSession(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const { questions } = req.body;
    if (!Array.isArray(questions) || questions.length === 0) {
      res.status(400).json({ success: false, error: "Questions are required" });
      return;
    }

    const session = await prisma.defenseSession.create({
      data: {
        thesisId: thesis.id,
        questions: {
          create: questions.map((q: any) => ({
            chapter: Number(q.chapter ?? 1),
            difficulty: q.difficulty ?? "MEDIUM",
            question: String(q.question ?? ""),
            answers: q.answers ?? {},
          })),
        },
      },
      include: { questions: { orderBy: { createdAt: "asc" } } },
    });

    res.status(201).json({ success: true, data: session });
  } catch (error) { next(error); }
}

export async function getDefenseSessions(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const sessions = await prisma.defenseSession.findMany({
      where: { thesisId: thesis.id },
      include: { questions: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    res.json({ success: true, data: sessions });
  } catch (error) { next(error); }
}

export async function updateDefenseSession(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const id = asString(req.params.id);
    const sessionId = asString(req.params.sessionId);
    const session = await prisma.defenseSession.findFirst({
      where: { id: sessionId, thesis: { id, userId } },
      select: { id: true },
    });

    if (!session) {
      res.status(404).json({ success: false, error: "Defense session not found" });
      return;
    }

    const { score, feedback } = req.body;
    await prisma.defenseSession.update({
      where: { id: session.id },
      data: {
        ...(score !== undefined ? { score: Number(score) } : {}),
        ...(feedback !== undefined ? { feedback: String(feedback) } : {}),
      },
    });

    res.json({ success: true, message: "Defense session updated" });
  } catch (error) { next(error); }
}

export async function updateDefenseQuestion(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const id = asString(req.params.id);
    const sessionId = asString(req.params.sessionId);
    const questionId = asString(req.params.questionId);
    const session = await prisma.defenseSession.findFirst({
      where: { id: sessionId, thesis: { id, userId } },
      select: { id: true },
    });

    if (!session) {
      res.status(404).json({ success: false, error: "Defense session not found" });
      return;
    }

    const question = await prisma.defenseQuestion.findFirst({
      where: { id: questionId, sessionId: session.id },
    });

    if (!question) {
      res.status(404).json({ success: false, error: "Question not found" });
      return;
    }

    const { userAnswer, aiScore, aiFeedback } = req.body;
    await prisma.defenseQuestion.update({
      where: { id: question.id },
      data: {
        ...(userAnswer !== undefined ? { userAnswer: String(userAnswer) } : {}),
        ...(aiScore !== undefined ? { aiScore: Number(aiScore) } : {}),
        ...(aiFeedback !== undefined ? { aiFeedback: String(aiFeedback) } : {}),
      },
    });

    res.json({ success: true, message: "Answer saved" });
  } catch (error) { next(error); }
}

export async function createCitation(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const { title, authors, year, journal, doi, url, format, formatted, abstract } = req.body;
    if (!title || !authors || !formatted) {
      res.status(400).json({ success: false, error: "Title, authors, and formatted citation are required" });
      return;
    }

    const citation = await prisma.citation.create({
      data: {
        thesisId: thesis.id,
        userId,
        title: String(title),
        authors: String(authors),
        year: Number(year) || new Date().getFullYear(),
        journal: journal !== undefined ? String(journal) : null,
        doi: doi !== undefined ? String(doi) : null,
        url: url !== undefined ? String(url) : null,
        format: String(format).toUpperCase() as any,
        formatted: String(formatted),
        abstract: abstract !== undefined ? String(abstract) : null,
      },
    });

    res.status(201).json({ success: true, data: citation });
  } catch (error) { next(error); }
}

export async function getCitations(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const citations = await prisma.citation.findMany({
      where: { thesisId: thesis.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    res.json({ success: true, data: citations });
  } catch (error) { next(error); }
}

export async function deleteCitation(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const id = asString(req.params.id);
    const citationId = asString(req.params.citationId);
    const citation = await prisma.citation.findFirst({
      where: { id: citationId, thesisId: id, userId },
      select: { id: true },
    });

    if (!citation) {
      res.status(404).json({ success: false, error: "Citation not found" });
      return;
    }

    await prisma.citation.delete({ where: { id: citation.id } });
    res.json({ success: true, message: "Citation deleted" });
  } catch (error) { next(error); }
}

export async function createLiteratureAnalysis(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const { topic, description, result } = req.body;
    if (!topic || !result) {
      res.status(400).json({ success: false, error: "Topic and result are required" });
      return;
    }

    const record = await prisma.literatureAnalysis.create({
      data: {
        thesisId: thesis.id,
        topic: String(topic),
        description: description !== undefined ? String(description) : null,
        result,
      },
    });

    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
}

export async function getLiteratureAnalyses(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const records = await prisma.literatureAnalysis.findMany({
      where: { thesisId: thesis.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    res.json({ success: true, data: records });
  } catch (error) { next(error); }
}

export async function createResearchGapAnalysis(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const { topic, previousResearch, result } = req.body;
    if (!topic || !result) {
      res.status(400).json({ success: false, error: "Topic and result are required" });
      return;
    }

    const record = await prisma.researchGapAnalysis.create({
      data: {
        thesisId: thesis.id,
        topic: String(topic),
        previousResearch: previousResearch !== undefined ? String(previousResearch) : null,
        result,
      },
    });

    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
}

export async function getResearchGapAnalyses(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const records = await prisma.researchGapAnalysis.findMany({
      where: { thesisId: thesis.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    res.json({ success: true, data: records });
  } catch (error) { next(error); }
}

export async function createDataAnalysis(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const { method, data, context, result } = req.body;
    if (!method || !data || !result) {
      res.status(400).json({ success: false, error: "Method, data, and result are required" });
      return;
    }

    const record = await prisma.dataAnalysis.create({
      data: {
        thesisId: thesis.id,
        method: String(method),
        data: String(data),
        context: context !== undefined ? String(context) : null,
        result,
      },
    });

    res.status(201).json({ success: true, data: record });
  } catch (error) { next(error); }
}

export async function getDataAnalyses(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const thesis = await prisma.thesis.findFirst({
      where: { id: asString(req.params.id), userId },
      select: { id: true },
    });

    if (!thesis) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }

    const records = await prisma.dataAnalysis.findMany({
      where: { thesisId: thesis.id },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    res.json({ success: true, data: records });
  } catch (error) { next(error); }
}

export async function deleteThesis(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user.id;
    const result = await prisma.thesis.deleteMany({
      where: { id: asString(req.params.id), userId },
    });

    if (result.count === 0) {
      res.status(404).json({ success: false, error: "Thesis not found" });
      return;
    }
    res.json({ success: true, message: "Thesis deleted" });
  } catch (error) { next(error); }
}
