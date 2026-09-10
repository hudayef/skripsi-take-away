/**
 * ===================================================
 * Skripizee — Test Setup
 * -----------------------------------------
 * Runs before every test file. Clears the OpenAI API
 * key so AiService always takes the mock response
 * path during tests (no external network calls).
 * ===================================================
 */

process.env.OPENAI_API_KEY = "";
process.env.NODE_ENV = "test";
