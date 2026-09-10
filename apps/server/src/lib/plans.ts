/**
 * ===================================================
 * Skripizee — Plan Configuration
 * -----------------------------------------
 * Paid plans only (no free tier). Prices in IDR per
 * month and daily AI generation limits per plan.
 * ===================================================
 */

export const PLANS = ["PRO", "PREMIUM"] as const;

export const PLAN_PRICES: Record<string, number> = {
  PRO: 99000,
  PREMIUM: 149000,
};

export const DAILY_AI_LIMITS: Record<string, number> = {
  PRO: 30,
  PREMIUM: 100,
};

export const PAYMENT_METHODS = ["manual", "qris"] as const;
