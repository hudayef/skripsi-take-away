/**
 * ===================================================
 * Skripizee — Environment Validation
 * -----------------------------------------
 * Fails fast in production when required secrets are
 * missing or still using the development defaults.
 * ===================================================
 */

const REQUIRED_IN_PRODUCTION = ["DATABASE_URL", "JWT_SECRET", "JWT_REFRESH_SECRET"] as const;

const DEV_DEFAULTS = ["skripizee-secret-key", "skripizee-refresh-secret"];

export function validateConfig(): void {
  if (process.env.NODE_ENV !== "production") return;

  const missing = REQUIRED_IN_PRODUCTION.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables in production: ${missing.join(", ")}`
    );
  }

  const usesDevDefault =
    DEV_DEFAULTS.includes(process.env.JWT_SECRET ?? "") ||
    DEV_DEFAULTS.includes(process.env.JWT_REFRESH_SECRET ?? "");
  if (usesDevDefault) {
    throw new Error("JWT secrets must not use the development default values in production");
  }
}
