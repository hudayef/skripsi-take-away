/**
 * ===================================================
 * Skripizee — AI Provider Abstraction
 * -----------------------------------------
 * Minimal interface so the AI engine is not coupled
 * to a single vendor. OpenAI is the default provider;
 * alternative providers can implement the same
 * contract. Usage (tokens) is returned for cost
 * tracking and plan quotas.
 * ===================================================
 */

import OpenAI from "openai";

export interface AiUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AiCompletion {
  content: string;
  usage?: AiUsage;
}

export interface AiCompleteParams {
  system?: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
  model?: string;
}

export interface AiProvider {
  complete(params: AiCompleteParams): Promise<AiCompletion>;
}

// Prices per 1M tokens (USD). Keep in sync with the current model pricing;
// override via env if needed.
const MODEL_PRICES: Record<string, { inputPer1M: number; outputPer1M: number }> = {
  "gpt-4o": { inputPer1M: 2.5, outputPer1M: 10 },
  "gpt-4o-mini": { inputPer1M: 0.15, outputPer1M: 0.6 },
};
const DEFAULT_PRICE = { inputPer1M: 2.5, outputPer1M: 10 };

export function estimateCost(model: string, promptTokens: number, completionTokens: number): number {
  const price = MODEL_PRICES[model] ?? DEFAULT_PRICE;
  return (promptTokens / 1_000_000) * price.inputPer1M + (completionTokens / 1_000_000) * price.outputPer1M;
}

export class OpenAiProvider implements AiProvider {
  private client: OpenAI;
  private defaultModel: string;

  constructor(options: { apiKey: string; model?: string }) {
    this.client = new OpenAI({ apiKey: options.apiKey });
    this.defaultModel = options.model || "gpt-4o";
  }

  async complete(params: AiCompleteParams): Promise<AiCompletion> {
    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      ...(params.system ? [{ role: "system" as const, content: params.system }] : []),
      { role: "user" as const, content: params.prompt },
    ];

    const response = await this.client.chat.completions.create({
      model: params.model || this.defaultModel,
      messages,
      temperature: params.temperature,
      max_tokens: params.maxTokens,
      ...(params.json ? { response_format: { type: "json_object" as const } } : {}),
    });

    const usage = response.usage;
    return {
      content: response.choices[0]?.message?.content ?? "",
      usage: usage
        ? {
            promptTokens: usage.prompt_tokens ?? 0,
            completionTokens: usage.completion_tokens ?? 0,
            totalTokens: usage.total_tokens ?? 0,
          }
        : undefined,
    };
  }
}
