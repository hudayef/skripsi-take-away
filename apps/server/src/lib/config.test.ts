/**
 * ===================================================
 * Skripizee — Config Validation Unit Tests
 * ===================================================
 */

import { describe, it, expect, afterEach } from "vitest";
import { validateConfig } from "./config";

// Snapshot env once, before any test mutates it
const savedEnv: Record<string, string | undefined> = { ...process.env };

afterEach(() => {
  for (const key of ["NODE_ENV", "DATABASE_URL", "JWT_SECRET", "JWT_REFRESH_SECRET"]) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

describe("validateConfig", () => {
  it("does nothing outside production", () => {
    process.env.NODE_ENV = "development";
    expect(() => validateConfig()).not.toThrow();
  });

  it("throws when production secrets are missing", () => {
    process.env.NODE_ENV = "production";
    delete process.env.DATABASE_URL;
    delete process.env.JWT_SECRET;
    delete process.env.JWT_REFRESH_SECRET;
    expect(() => validateConfig()).toThrow(/Missing required environment variables/);
  });

  it("throws when production uses development JWT defaults", () => {
    process.env.NODE_ENV = "production";
    process.env.DATABASE_URL = "postgresql://x";
    process.env.JWT_SECRET = "skripizee-secret-key";
    process.env.JWT_REFRESH_SECRET = "skripizee-refresh-secret";
    expect(() => validateConfig()).toThrow(/development default values/);
  });

  it("passes with proper production secrets", () => {
    process.env.NODE_ENV = "production";
    process.env.DATABASE_URL = "postgresql://x";
    process.env.JWT_SECRET = "a-long-random-secret";
    process.env.JWT_REFRESH_SECRET = "another-long-random-secret";
    expect(() => validateConfig()).not.toThrow();
  });
});
