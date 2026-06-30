# System Architecture
**Project Name:** Skripizee

## 1. Architecture Pattern
Skripizee menggunakan pola **Modular Monolith** dengan orientasi menuju arsitektur Microservices di masa depan.
- **Frontend:** Next.js (App Router) + React + Tailwind CSS + Zustand/TanStack Query.
- **Backend:** Node.js + Express.js.
- **Database:** PostgreSQL (Primary SQL Database) & Redis (Caching & Rate Limiting).
- **ORM:** Prisma.
- **AI Engine:** Integrasi dengan OpenAI GPT-4o.

## 2. System Components
### 2.1 Web Application (Frontend)
- Lokasi: `apps/web`
- Berkomunikasi ke API Gateway Backend via HTTP (REST).

### 2.2 API Server (Backend)
- Lokasi: `apps/server`
- Terdiri dari modul-modul terpisah:
  - `Auth Module`: Autentikasi & Autorisasii.
  - `User Module`: Manajemen profil pengguna.
  - `Thesis Module`: CRUD Skripsi, Bab, dan Section.
  - `AI Module`: Abstraksi service pihak ketiga (OpenAI).

## 3. Communication Flow
```mermaid
graph TD
    Client[Browser / Next.js Web] -->|HTTP REST| API[Express API Server]
    API -->|Auth/RBAC| AuthMiddleware
    AuthMiddleware -->|Read/Write| DB[(PostgreSQL)]
    AuthMiddleware -->|Cache/RateLimit| Redis[(Redis)]
    API -->|Prompt & Context| AI[OpenAI Service]
```

## 4. Deployment Strategy
- **Development:** Docker Compose (Node, Postgres, Redis).
- **Staging/Production:** Kubernetes cluster dengan CI/CD pipeline dari GitHub Actions.
- **Proxy/Ingress:** NGINX / Traefik.
