# Coding Standard & Conventions

## 1. Architecture: Clean Architecture & Modular Monolith
Skripizee dibangun dengan konsep pemisahan layer (Controller, Service, Repository/Prisma).

### Struktur Modul (Backend)
```
src/modules/{feature}/
├── {feature}.routes.ts      # API Routing definitions
├── {feature}.controller.ts  # Req/Res handling & input validation
├── {feature}.service.ts     # Business logic & AI orchestration
└── {feature}.middleware.ts  # Feature-specific middlewares (optional)
```

## 2. Naming Conventions
1. **Variables & Functions:** `camelCase` (e.g., `userProfile`, `generateThesis()`).
2. **Classes & Interfaces:** `PascalCase` (e.g., `ThesisService`, `UserRepository`).
3. **Constants:** `UPPER_SNAKE_CASE` (e.g., `MAX_RETRY_COUNT`).
4. **Files:** `kebab-case` dengan suffix (e.g., `thesis.controller.ts`, `user-profile.tsx`).

## 3. Commenting Standard
Gunakan block header pada setiap file utama:
```typescript
/**
 * ===================================================
 * MODULE : <Module Name>
 * PURPOSE :
 * <Brief description of what this module does>
 *
 * RESPONSIBILITY :
 * - <Task 1>
 * - <Task 2>
 * ===================================================
 */
```

## 4. Error Handling
- Tangkap error di `try-catch` blok di level controller.
- Lempar error domain-specific (`throw new Error("INVALID_INPUT")`) di level service.
- Gunakan global error middleware di Express.

## 5. Security & Validation
- **Auth:** Wajib via JWT Authentication Middleware.
- **Validation:** Input user WAJIB divalidasi (direncanakan menggunakan Zod/Joi sebelum masuk Service layer).
- **Protection:** Jangan pernah terekspos langsung database dari Controller. Gunakan Service layer.

## 6. Testing Requirements (Target Phase)
- **Unit Tests (Jest):** Logic pada Service Layer (Target > 90%).
- **Integration Tests:** Endpoints via Supertest.
- **E2E Tests:** Cypress / Playwright untuk critical flow Frontend.
