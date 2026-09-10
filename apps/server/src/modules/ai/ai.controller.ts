/**
 * =========================================
 * Skripizee — AI Controller
 * -----------------------------------------
 * Handles AI generation requests using
 * OpenAI GPT integration with fallback
 * to mock responses when API key is not set.
 * =========================================
 */

import { Request, Response, NextFunction } from "express";
import { AiService } from "./ai.service";

const aiService = new AiService();

export async function generateTitles(req: Request, res: Response, next: NextFunction) {
  try {
    const { department, interests, method, keywords } = req.body;

    if (!department || !interests) {
      res.status(400).json({ success: false, error: "Department and interests are required" });
      return;
    }

    const titles = await aiService.generateTitles({
      department,
      interests,
      method,
      keywords,
    }, (req as any).user?.id);

    res.json({ success: true, data: titles });
  } catch (error) {
    next(error);
  }
}

export async function generateProposal(req: Request, res: Response, next: NextFunction) {
  try {
    const { title, department } = req.body;

    if (!title) {
      res.status(400).json({ success: false, error: "Thesis title is required" });
      return;
    }

    const proposal = await aiService.generateProposal({ title, department }, (req as any).user?.id);

    res.json({ success: true, data: proposal });
  } catch (error) {
    next(error);
  }
}

export async function generateChapter(req: Request, res: Response, next: NextFunction) {
  try {
    const { thesisTitle, chapterNumber, section, context } = req.body;

    if (!thesisTitle || !chapterNumber) {
      res.status(400).json({ success: false, error: "Thesis title and chapter number are required" });
      return;
    }

    const content = await aiService.generateChapter({
      thesisTitle,
      chapterNumber,
      section,
      context,
    }, (req as any).user?.id);

    res.json({ success: true, data: content });
  } catch (error) {
    next(error);
  }
}

export async function chatWithDosen(req: Request, res: Response, next: NextFunction) {
  try {
    const { message, context } = req.body;

    if (!message) {
      res.status(400).json({ success: false, error: "Message is required" });
      return;
    }

    const reply = await aiService.chatWithDosen({ message, context }, (req as any).user?.id);

    res.json({ success: true, data: { reply } });
  } catch (error) {
    next(error);
  }
}

export async function generateDefenseQuestions(req: Request, res: Response, next: NextFunction) {
  try {
    const { thesisTitle, chapters } = req.body;

    if (!thesisTitle) {
      res.status(400).json({ success: false, error: "Thesis title is required" });
      return;
    }

    const result = await aiService.generateDefenseQuestions({ thesisTitle, chapters }, (req as any).user?.id);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function scoreDefenseAnswer(req: Request, res: Response, next: NextFunction) {
  try {
    const { question, answer, chapter } = req.body;

    if (!question || !answer) {
      res.status(400).json({ success: false, error: "Question and answer are required" });
      return;
    }

    const result = await aiService.scoreDefenseAnswer({ question, answer, chapter }, (req as any).user?.id);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function generateQuestionnaire(req: Request, res: Response, next: NextFunction) {
  try {
    const { type, variables, itemsPerVariable, scale } = req.body;

    if (!type || !variables || !variables.length) {
      res.status(400).json({ success: false, error: "Questionnaire type and variables are required" });
      return;
    }

    const result = await aiService.generateQuestionnaire({
      type,
      variables,
      itemsPerVariable: itemsPerVariable || 5,
      scale: scale || 5,
    }, (req as any).user?.id);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function generatePresentation(req: Request, res: Response, next: NextFunction) {
  try {
    const { thesisTitle, slideCount, department } = req.body;

    if (!thesisTitle) {
      res.status(400).json({ success: false, error: "Thesis title is required" });
      return;
    }

    const result = await aiService.generatePresentation({
      thesisTitle,
      slideCount: slideCount || 15,
      department,
    }, (req as any).user?.id);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function generateCitation(req: Request, res: Response, next: NextFunction) {
  try {
    const { source, format } = req.body;

    if (!source) {
      res.status(400).json({ success: false, error: "Citation source is required" });
      return;
    }

    const result = await aiService.generateCitation({
      source,
      format: format || "APA7",
    }, (req as any).user?.id);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function analyzeLiterature(req: Request, res: Response, next: NextFunction) {
  try {
    const { topic, description } = req.body;

    if (!topic) {
      res.status(400).json({ success: false, error: "Research topic is required" });
      return;
    }

    const result = await aiService.analyzeLiterature({ topic, description }, (req as any).user?.id);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function detectResearchGap(req: Request, res: Response, next: NextFunction) {
  try {
    const { topic, previousResearch } = req.body;

    if (!topic) {
      res.status(400).json({ success: false, error: "Research topic is required" });
      return;
    }

    const result = await aiService.detectResearchGap({ topic, previousResearch }, (req as any).user?.id);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function analyzeData(req: Request, res: Response, next: NextFunction) {
  try {
    const { method, data, context } = req.body;

    if (!method || !data) {
      res.status(400).json({ success: false, error: "Analysis method and data are required" });
      return;
    }

    const result = await aiService.analyzeData({ method, data, context }, (req as any).user?.id);

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function computeStatistics(req: Request, res: Response, next: NextFunction) {
  try {
    const { method, data, context } = req.body;

    if (!method || !data) {
      res.status(400).json({ success: false, error: "Analysis method and data are required" });
      return;
    }

    const result = await aiService.computeStatistics({ method, data, context });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}
