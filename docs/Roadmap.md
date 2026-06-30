# Skripizee Development Roadmap

## Phase 1: Foundation & UI (Completed ✅)
- Setup Monorepo (Turborepo).
- Setup Next.js (Web) & Express.js (API).
- Setup Database Schema (Prisma) & Docker.
- Pembuatan 16 halaman Frontend (UI statis/mocked).
- Pembuatan struktur modular Express & CRUD backend.

## Phase 2: Integration & Authentication (Completed ✅)
- Implementasi sistem Register & Login (JWT).
- Integrasi Zustand / React Query di Frontend.
- Menghubungkan form Frontend ke Express endpoints (API Connect).
- Rate Limiting & Validation (Zod).
- Export to DOCX & Image Insert di Skripsi Editor.

## Phase 3: AI Engine Integration (Completed ✅)
- **Goal:** Menghidupkan fitur AI.
- Frontend AI API Service (`aiApi`) terhubung ke backend `/api/ai/*`.
- Generator Judul memanggil `POST /api/ai/titles/generate`.
- Proposal Generator memanggil `POST /api/ai/proposal/generate`.
- Skripsi Editor memanggil `POST /api/ai/chapter/generate`.
- AI Dosen Chat memanggil `POST /api/ai/chat` dengan konteks percakapan.
- Backend fallback ke mock responses jika `OPENAI_API_KEY` tidak ada.

## Phase 4: Advanced Features (Completed ✅)
- **Goal:** Fitur lanjutan dan pelengkap.
- Simulasi Sidang Interactive Roleplay dengan AI scoring real-time.
- Fitur Kuesioner Builder (Likert/TAM/UTAUT/SERVQUAL) dengan AI generate & preview tabel.
- PPT Generator dengan visual slide preview dan export ke `.pptx`.
- Webpack `node:` scheme fix untuk pptxgenjs compatibility.

## Phase 5: Remaining Pages — Full Build (Completed ✅)
- **Goal:** Membangun 5 halaman placeholder menjadi fungsional.
- Citation Generator — format APA7/IEEE/Harvard/Chicago dengan daftar pustaka kumulatif.
- Literature Review AI — analisis topik dengan tema, tren, penulis kunci, dan referensi.
- Research Gap Detector — deteksi celah penelitian dengan novelty score dan gap matrix.
- Data Analysis Assistant — input data statistik manual + AI interpretasi + tabel hasil.
- Settings — profil dari auth store, notifikasi toggle, keamanan, dan paket langganan.
- 4 endpoint AI baru: citation, literature, research-gap, data analysis.
