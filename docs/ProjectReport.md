# Laporan Proyek & Strategi Pengembangan — Skripizee

**Disusun:** 9 September 2026  
**Repositori:** `skripsi-take-away` (branch `main`)  
**Status repositori:** 2 commit (`220701b` Initial Commit, `5678055` Update project title to include 'Open Source'), dikerjakan oleh Muhamad Kaisar Hudayef.

---

## 1. Ringkasan Eksekutif

Skripizee adalah platform web AI berbahasa Indonesia untuk membantu mahasiswa S1/S2 menyusun skripsi dari pemilihan judul hingga simulasi sidang. Proyek ini berbentuk monorepo (Turborepo + npm workspaces) dengan **Next.js 15** di frontend dan **Express 5 + Prisma + PostgreSQL** di backend, dengan 25 endpoint API (12 di antaranya integrasi AI) dan 16 halaman frontend.

Kesimpulan utama laporan ini:

1. **Cakupan fitur luas dan frontend hampir lengkap** — 12 modul AI sudah punya halaman, layanan backend, dan fallback mock.
2. **Belum ada pengujian** (unit/integrasi/E2E) dan **CI tidak mengecek backend lint**, sementara konfigurasi ESLint belum ada di kedua app.
3. **Alur inti belum end-to-end** — dashboard dan editor skripsi masih memakai data mock/hardcoded; hasil generate AI (judul, proposal, kuesioner, bab, sitasi, sesi sidang) **tidak pernah disimpan ke database**; endpoint penyimpanan bab tidak ada.
4. **Dokumentasi tidak sinkron dengan implementasi** (basis path API, warna/font design system, klaim "open source" vs. lisensi "private and proprietary", `packages/shared` yang tidak dipakai).
5. **Siap untuk fase berikutnya** — fondasi (monorepo, auth JWT, Prisma schema 13 model, AI orchestration, export DOCX/PPTX) sudah kokoh dan layak dikembangkan ke produk.

---

## 2. Profil & Tujuan Produk

| Aspek | Keterangan |
|---|---|
| Nama | Skripizee — AI-Powered Thesis Writing Platform |
| Target pengguna | Mahasiswa S1/S2 Indonesia yang menyusun skripsi |
| Nilai utama | Memandu penulisan akademik terstruktur: judul → proposal → bab 1-5 → analisis → sidang |
| Bahasa | Indonesia (UI, prompt AI, seed data, dokumentasi) |
| Lisensi (klaim README) | "Open Source" pada judul, tetapi bagian License bertuliskan *private and proprietary* dan **tidak ada file LICENSE** — perlu diselaraskan |

Perjalanan pengguna inti: mendaftar → generate judul → buat proposal → tulis/edit bab per bab (dengan bantuan AI, sisip gambar, export DOCX) → literature review, sitasi, research gap, kuesioner, analisis data → latihan sidang → presentasi PPTX.

---

## 3. Arsitektur & Struktur Repositori

### 3.1 Pola arsitektur

Modular Monolith: satu aplikasi web + satu API server, disusun modular per domain agar siap dipecah menjadi microservices. Dokumentasi (`docs/Architecture.md`) menggambarkan alur: Browser → Next.js → REST → Express API → (Prisma → PostgreSQL; Redis; OpenAI).

**Catatan:** Redis dideklarasikan di `docker-compose.yml` dan `Architecture.md`, tetapi **belum dipakai satu baris pun di kode** — rate limiter memakai memori proses (`express-rate-limit` default), sehingga tidak shared antar instance.

### 3.2 Struktur direktori

```text
skripsi-take-away/
├── apps/
│   ├── web/                      # Next.js 15 (App Router), client component hampir semua halaman
│   │   └── src/
│   │       ├── app/(auth)/       # login, register
│   │       ├── app/(dashboard)/  # 13 halaman ber-auth
│   │       ├── components/       # layout (sidebar, header), editor (dialog sisip gambar)
│   │       ├── lib/api/          # layanan axios: auth.ts, ai.ts
│   │       ├── store/            # Zustand auth (persist ke localStorage)
│   │       └── types/            # tipe duplikat (lihat temuan)
│   └── server/                   # Express 5 + TypeScript
│       ├── prisma/schema.prisma  # 13 model, 7 enum
│       └── src/modules/          # ai, auth, thesis, user
├── packages/shared/              # tipe enum bersama — TIDAK diimpor app mana pun
├── docker/                       # Dockerfile.web, Dockerfile.server (mode dev)
├── docs/                         # PRD, Architecture, API Contract, ERD, dll.
└── docker-compose.yml            # postgres, redis, server, web
```

### 3.3 Ringkasan ukuran

±11.100 baris kode/dokumentasi pada 67 file teks (di luar `node_modules`, `.next`, `dist`, `package-lock.json`). File terbesar: landing page (`page.tsx` 872 baris), `ai.service.ts` (791 baris), halaman editor skripsi (524 baris).

---

## 4. Tech Stack — Aktual vs. Tertulis

| Layer | Terpasang & Terpakai | Dideklarasikan tapi tidak/jarang terpakai |
|---|---|---|
| Frontend | Next.js 15, React 19, TypeScript (strict), CSS custom + Tailwind v4 diimpor (`@import "tailwindcss"`), lucide-react, sonner, axios, zustand, react-hook-form + zod + @hookform/resolvers, docx + file-saver, pptxgenjs | @tanstack/react-query, framer-motion, recharts, class-variance-authority (docs menyebut TanStack Query & Tailwind sebagai gaya utama) |
| Backend | Express 5, Prisma 6, bcryptjs, jsonwebtoken, helmet, morgan, express-rate-limit, openai v4 | zod (validasi manual `if`), multer (upload belum ada), uuid, redis (service saja) |
| DB | PostgreSQL 16 (docker-compose) | Redis 7 (belum terpakai) |

**Ketidaksesuaian dokumentasi vs. kode:**

1. `docs/DesignSystem.md` & README menulis Primary `#6B8CAE` / Secondary `#2F4F6F` dan font Inter + Poppins; implementasi `globals.css` memakai Primary `#2563EB` (skala blue-600), sidebar gradien `#1E3A5F → #1E40AF`, dan font **DM Sans + Poppins**.
2. `docs/Architecture.md` menyebut backend base `/api/v1` dan styling Tailwind; implementasi memakai `/api` dan mayoritas gaya via CSS class custom + inline style.
3. `openai` dideklarasikan dua kali dengan versi berbeda (root `^6.42.0` tidak terpakai vs. server `^4.77.0` yang dipakai) — berisiko duplikasi install.

---

## 5. Inventaris Fitur & Tingkat Kesiapan

### 5.1 Frontend (16 halaman)

| Rute | Halaman | Terhubung API | Catatan |
|---|---|---|---|
| `/` | Landing | Tidak | Statis/marketing, lengkap (hero, fitur, pricing) |
| `/login`, `/register` | Auth | Ya | react-hook-form + zod; simpan JWT ke cookie |
| `/dashboard` | Dashboard | Ya | **Dinamis**: `GET /thesis` + `GET /users/notifications` — statistik (progress, bab selesai, kata, hari aktif) dihitung dari bab tersimpan; daftar bab real dengan badge & progress per status; "Aktivitas Terkini" dari notifikasi API; empty state "Buat Skripsi Baru" bila belum punya skripsi |
| `/judul` | Generator Judul | Ya (generate + `POST/GET /users/title-suggestions`) | Autosave ke riwayat; riwayat terakhir ditampilkan saat kembali |
| `/proposal` | Proposal | Ya (generate + `GET/PUT /thesis/:id/proposal`) | Load proposal tersimpan, autosave setelah generate, tombol simpan manual |
| `/skripsi` | Editor Skripsi | Ya (generate + `PUT /thesis/:id/chapters/:chapterId`) | **Pemilih skripsi multi-thesis** (switch & buat baru), simpan konten bab/section, **autosave debounce 2 dtk** + indikator "Tersimpan/Belum tersimpan", **gambar sisipan tersimpan (base64) & dimuat ulang** |
| `/dosen-ai` | AI Dosen | Ya (`/ai/chat`) | Riwayat chat in-memory |
| `/literature` | Literature Review | Ya (analyze + `POST/GET /thesis/:id/literature`) | Autosave hasil; analisis tersimpan terakhir dimuat saat kembali; klaim "upload PDF" di PRD belum ada |
| `/citation` | Sitasi | Ya (generate + `POST/GET/DELETE /thesis/:id/citations`) | Autosave tiap sitasi ke DB; daftar pustaka tersimpan dimuat saat kembali; hapus juga menghapus dari DB |
| `/research-gap` | Research Gap | Ya (detect + `POST/GET /thesis/:id/research-gaps`) | Autosave hasil; analisis tersimpan terakhir dimuat saat kembali |
| `/questionnaire` | Kuesioner | Ya (generate + `POST/GET /thesis/:id/questionnaires`) | Autosave hasil generate; kuesioner tersimpan terakhir dimuat saat kembali |
| `/analysis` | Analisis Data | Ya (compute + `POST/GET /thesis/:id/data-analyses`) | **Statistik dihitung langsung di server** (deskriptif, korelasi Pearson, validitas item-total, Cronbach's Alpha, regresi linear, ANOVA satu arah); autosave hasil; analisis tersimpan terakhir dimuat saat kembali; SEM/PLS diberi catatan perlu software khusus |
| `/sidang` | Simulasi Sidang | Ya (generate/score + `POST /thesis/:id/defenses`, `PUT .../questions/:id`, `PUT .../defenses/:sessionId`) | Sesi pertanyaan & simulasi tersimpan; jawaban + skor per pertanyaan dan skor agregat sesi dipersist |
| `/presentasi` | Presentasi | Ya (`/ai/presentation/generate`) | Export `.pptx` via pptxgenjs (dynamic import) |
| `/settings` | Pengaturan | Ya (`PUT /users/me`, `POST/GET /payments/orders`) | Tab langganan kini real: pilih paket berbayar (PRO/PREMIUM), metode pembayaran (Transfer manual / **Scan QR Midtrans QRIS**), buat pesanan, riwayat pesanan dengan status |

### 5.2 Backend (25 endpoint)

| Modul | Endpoint | Keterangan |
|---|---|---|
| Health | `GET /api/health` | Status + versi |
| Auth | `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /me` | JWT access 15m + refresh 7d; bcrypt 12 rounds |
| Users | `GET /me`, `PUT /me` | Profil |
| Thesis | `POST/GET /`, `GET/PUT/DELETE /:id` | CRUD skripsi + auto-create 5 bab; otorisasi berbasis `userId` |
| AI | 12 endpoint `POST /api/ai/*` (titles, proposal, chapter, chat, defense questions/score, questionnaire, presentation, citation, literature, research-gap, data) | OpenAI GPT-4o bila `OPENAI_API_KEY` ada, else mock |
| Export | — | DOCX (`docx`) & PPTX (`pptxgenjs`) **di sisi klien** |

### 5.3 Model data (Prisma, 13 model + 7 enum)

`User`, `Session`, `Thesis`, `Chapter`, `Section`, `Proposal`, `Citation`, `Questionnaire`, `DefenseSession`, `DefenseQuestion`, `Revision`, `Notification`, `TitleSuggestion`.

Kontrak skema lengkap dan ERD tersedia di `docs/DatabaseSchema.md` dan `docs/ERD.md`.

---

## 6. Kualitas Kode — Kekuatan

1. **Organisasi rapi & konsisten**: struktur module backend (routes/controller/service/middleware), komentar blok header per file, TypeScript strict, penamaan konsisten.
2. **Prompt engineering terpusat**: seluruh prompt AI (12 fitur) ada di satu file `ai.service.ts` dengan format JSON + `temperature` disesuaikan per kasus, plus fallback mock bila tanpa API key — bagus untuk demo dan development.
3. **Auth dasar baik**: password di-hash bcrypt (12), JWT singkat 15 menit dengan refresh, interceptor axios otomatis me-refresh token & redirect ke login, proteksi rute via Next middleware + Zustand.
4. **Ekspor dokumen matang**: `export-docx.ts` mem-parsing heading markdown, bold/italic, dan menyisipkan gambar base64 dengan format Times New Roman 12, margin 4-4-3-3 cm standar skripsi Indonesia.
5. **UX lengkap**: skeleton loading, toast (sonner), animasi, empty state, design system CSS variables, dukungan dua bahasa tombol interaktif, dsb.
6. **Keamanan dasar hadir**: helmet, CORS whitelist, rate limit global 100 req/15 mnt/IP, error production tidak membocorkan detail, otorisasi ownership pada thesis CRUD.
7. **Dokumentasi produk lengkap**: PRD, roadmap bertahap, API contract, ERD, design system, coding standard.

---

## 7. Temuan & Risiko

### 7.1 Kritis (menghambat produk digunakan nyata)

1. **Hasil kerja pengguna sudah dipersist di seluruh fitur AI** — bab/section skripsi, proposal, riwayat judul, kuesioner, sesi sidang, sitasi, literature review, research gap, dan analisis data kini tersimpan di DB (lihat §5.1). Notifikasi kini terhubung API (list & tandai dibaca; data awal dari seed). Model `Revision` masih belum ditulis endpoint mana pun.
2. **Editor skripsi sudah tersambung ke backend (lihat §5.1).** Endpoint simpan bab/section, pemilih multi-thesis, autosave, dan persistensi gambar (base64 data URL) sudah ada. Gambar disimpan sebagai data URL di kolom `Section.images` — untuk produksi sebaiknya dipindah ke object storage (mis. S3) agar DB tidak membengkak.
3. **Dashboard statis.** Seluruh angka di dashboard berasal dari konstanta mock, bukan dari skripsi milik user yang tersimpan. — **Sudah diperbaiki (10 Sep 2026)**: lihat §5.1.

### 7.2 Penting (engineering)

4. **Nol pengujian** — tidak ada unit/integration/E2E test, padahal `docs/CodingStandard.md` menargetkan unit test service >90%, Supertest, dan Playwright/Cypress.
5. **ESLint belum terkonfigurasi** di web maupun server (padahal dependency & script `lint` ada). `next lint` pada Next 15 deprecated dan tanpa konfigurasi akan meminta setup interaktif → berisiko menggantung di CI. CI juga tidak menjalankan `lint`/`type-check` server.
6. **Validasi Zod tidak dipakai di backend** — validasi manual `if (!field)` di controller; `zod` terpasang di server namun tak terpakai; kesalahan service berupa `new Error("KODE")` yang dipetakan manual dan tidak konsisten (ada yang terlewat ke global error handler sebagai 500).
7. **`packages/shared` mati.** Tidak diimpor aplikasi mana pun; tipe diduplikasi di `apps/web/src/types/index.ts` dan `apps/web/src/lib/api/ai.ts`.
8. **Dependensi mati** — Redis service, `multer`, `uuid`, `@tanstack/react-query`, `framer-motion`, `recharts`, `class-variance-authority`, `openai` di root; beberapa di antaranya disebut di dokumentasi sebagai terpakai.
9. **PrismaClient dibuat 3-4 kali** (auth.service, thesis.controller, user.controller, seed) — praktik yang disarankan adalah singleton agar koneksi DB efisien.
10. **Kontrak AI tidak konsisten antar mode**: `generateTitles` memakai `response_format: json_object` sambil meminta "JSON array" (kontradiktif), dan bentuk respons live OpenAI (array) berbeda dengan mock (`{ titles: [...] }`). `JSON.parse` tanpa try/catch akan meledak jadi 500 bila model mengembalikan teks tak valid.

### 7.3 Keamanan

11. **Fallback secret hardcoded**: `JWT_SECRET`/`JWT_REFRESH_SECRET` punya nilai default di kode; bila env tak diset di production, token bisa dipalsukan oleh siapa pun yang membaca repositori.
12. **Session model setengah jadi**: access token disimpan di tabel `sessions` saat login (expiry 7 hari) namun middleware tidak pernah mengecek tabel ini (JWT stateless); `logout` menghapus session berdasarkan access token, bukan refresh token; refresh token tak divalidasi ke DB → revoke token tidak berfungsi penuh.
13. **Rate limit global termasuk `/api/auth`** — serangan brute-force login tidak dibedakan dari lalu lintas AI.
14. **Error body di development mengembalikan `err.message` mentah** ke klien (kebocoran detail bila NODE_ENV tidak diset).
15. File `.env.example` tidak ada (dan masuk `.gitignore`), sehingga langkah `cp .env.example .env` di README gagal; secret default yang dipakai kode tidak terdokumentasi.

### 7.4 Dokumentasi & lisensi

16. Inkonsistensi warna/font/API base path (lihat bagian 4); roadmap (`docs/Roadmap.md`) menandai semua fase "Completed ✅" padahal bagian 5.1/7.1 belum tuntas.
17. Judul proyek memakai "Open Source" tetapi lisensi tertulis *private and proprietary* dan tidak ada file LICENSE/CONTRIBUTING — menghambat kontribusi eksternal.

---

## 8. Rekomendasi Prioritas (Quick Wins)

| # | Aksi | Dampak | Estimasi |
|---|---|---|---|
| 1 | Buat `.env.example`, hapus dari `.gitignore` | Onboarding dev mulus | 0,5 hari |
| 2 | Setup ESLint flat config (web & server), perbaiki script lint, tambah `type-check` server di CI | Kualitas terjaga otomatis | 1 hari |
| 3 | Sinkronkan base path & response AI mock vs live; Zod schema di semua controller | Kontrak stabil | 2-3 hari |
| 4 | Hapus dependensi mati; selaraskan deklarasi `openai`; pakai/hapus `packages/shared` | Monorepo bersih | 1 hari |
| 5 | Selaraskan dokumen design system, lisensi, roadmap | Kepercayaan & kontribusi | 1 hari |

**Terimplementasi (9 Sep 2026):**
1. `PUT /api/thesis/:id/chapters/:chapterId` (update bab + upsert section per `order`, cek kepemilikan) + editor skripsi terhubung backend: load skripsi user, simpan konten bab/section/status/word count, **autosave debounce 2 detik** dengan indikator "Tersimpan/Belum tersimpan".
2. `GET/PUT /api/thesis/:id/proposal` (muat & simpan proposal terbaru) + halaman proposal: load proposal tersimpan, autosave setelah generate, tombol simpan manual.
3. `POST/GET /api/users/title-suggestions` (riwayat judul per user) + halaman judul: autosave ke riwayat, riwayat terakhir ditampilkan saat kembali.
4. `POST/GET /api/thesis/:id/questionnaires` (simpan/muat kuesioner per skripsi) + halaman kuesioner: autosave hasil generate, kuesioner terakhir dimuat saat kembali.
5. `POST/GET /api/thesis/:id/defenses`, `PUT /api/thesis/:id/defenses/:sessionId`, `PUT /api/thesis/:id/defenses/:sessionId/questions/:questionId` (sesi sidang + jawaban & skor) + halaman sidang: sesi pertanyaan & simulasi tersimpan, skor per pertanyaan dan agregat sesi dipersist (best-effort).
6. `POST/GET/DELETE /api/thesis/:id/citations` (simpan/muat/hapus sitasi per skripsi) + halaman sitasi: autosave tiap sitasi, daftar pustaka tersimpan dimuat saat kembali, hapus ikut menghapus dari DB.
7. **Fondasi pengujian**: Vitest + Supertest di `apps/server` (12 unit test untuk seluruh mock response `AiService` agar kontrak respons stabil; tanpa DB/network), `app.listen` dinonaktifkan saat `NODE_ENV=test`, script `npm test` (turbo) + task di CI.
8. **Model DB baru**: `LiteratureAnalysis`, `ResearchGapAnalysis`, `DataAnalysis` (JSON result per skripsi) + endpoint `POST/GET /api/thesis/:id/literature`, `/research-gaps`, `/data-analyses`; ketiga halaman kini autosave & memuat hasil tersimpan terakhir. *Catatan: butuh `prisma db push`/migrasi untuk mensinkronkan schema ke database.* Sekaligus memperbaiki error type-check lama yang baru muncul setelah `prisma generate` (route params Express 5 & status bab `"IN_PROGRESS"` invalid di seed).
9. **Notifikasi real**: `GET /api/users/notifications`, `PUT /api/users/notifications/:id/read`, `PUT /api/users/notifications/read-all`; dropdown notifikasi di header kini mengambil data dari API (badge unread, tandai dibaca per item / semua, empty state) menggantikan mock.
10. **Pemilih skripsi multi-thesis** di editor skripsi: dropdown daftar skripsi user + tombol "Baru" (prompt judul); berpindah skripsi otomatis mem-flush perubahan yang belum tersimpan sebelum switch.
11. **Persistensi gambar editor**: kolom `Section.images` (JSON) di Prisma; gambar dikonversi ke base64 `dataUrl` saat insert, disimpan bersama section saat save, dimuat ulang saat buka skripsi, dan export DOCX memakai dataUrl (tanpa butuh File asli). *Catatan: butuh `prisma db push`/migrasi untuk kolom baru.*
12. **Engine statistik nyata**: `apps/server/src/lib/statistics.ts` (murni, tanpa dependensi) + endpoint `POST /api/ai/data/compute` untuk deskriptif, korelasi Pearson (dengan p-value), validitas item-total, reliabilitas Cronbach's Alpha, regresi linear sederhana, dan ANOVA satu arah; SEM/PLS mengembalikan catatan + ringkasan deskriptif. Halaman analisis kini menghitung langsung dari data (11 unit test baru → total 23 test). Fix rumus standar error slope regresi (SSE).
13. **Abstraksi provider AI & pelacakan biaya**: `apps/server/src/lib/ai-provider.ts` (interface `AiProvider` + `OpenAiProvider` + factory dari env; model & harga dapat dikonfigurasi), `AiService` memakai provider untuk seluruh 12 fitur live (mock tetap per-fitur), Prisma singleton di `src/lib/prisma.ts`, dan model `AiUsage` (`ai_usage`) mencatat token + estimasi biaya per panggilan per user — fondasi untuk kuota plan dan dashboard admin. 3 unit test baru untuk `estimateCost` → total 26 test. *Catatan: butuh `prisma db push`/migrasi untuk tabel `ai_usage`.*
14. **Berbayar penuh (tanpa tier free) + pembayaran + kuota + admin**: default plan berubah ke `PRO`, seed diupdate (demo→PRO, pro→PREMIUM), landing page & settings hanya menampilkan paket PRO/PREMIUM. Alur pembayaran: `POST/GET /api/payments/orders` dengan dua metode — Transfer manual (opsi 1) dan **Scan QR (Midtrans QRIS, opsi 2)** yang menampilkan gambar `/qr-midtrans.png` (taruh gambar QR di `apps/web/public/`); harga & limit di `apps/server/src/lib/plans.ts`. Kuota harian AI (PRO 30, PREMIUM 100; admin unlimited) di `quota.middleware.ts` + endpoint `GET /api/ai/quota`. Dashboard admin di `/admin`: overview, daftar user + biaya/token AI, daftar pesanan, dan setujui/tolak pesanan (approve otomatis meng-update plan user) via `GET/PUT /api/admin/*` (dilindungi `requireAdmin`). *Catatan: butuh `prisma db push`/migrasi untuk tabel `payment_orders`.*
15. **Upload bukti pembayaran, notifikasi otomatis, upload CSV**: `POST /api/payments/orders/:id/proof` (multer, gambar ≤5MB → `uploads/`, disajikan via `/uploads`) + UI upload bukti di riwayat pesanan & kolom bukti di admin; helper `src/lib/notify.ts` membuat notifikasi otomatis saat pesanan disetujui/ditolak (terlihat di dropdown header); halaman analisis punya tombol Upload CSV yang mengisi textarea data. `uploads/` masuk `.gitignore`.
16. **File env + webhook Midtrans + pelengkap**: `apps/server/.env` dan `.env.example` (template sekarang ikut ter-commit; `.gitignore` diperbaiki; Quick Start README diarahkan ke `apps/server/.env`). `lib/midtrans.ts` (konfigurasi dari env + verifikasi signature SHA-512 `orderId+statusCode+grossAmount+serverKey` via `timingSafeEqual`) dan endpoint publik `POST /api/payments/webhook/midtrans`: saat `MIDTRANS_SERVER_KEY` terisi, webhook otomatis menandai PAID + mengaktifkan plan + notifikasi (capture/settlement) atau REJECTED (deny/cancel/expire); saat kosong, alur manual + verifikasi admin tetap berjalan. Tambahan: dukungan upload Excel (`.xlsx`/`.xls`) di halaman analisis via `xlsx` (SheetJS), notifikasi otomatis saat skripsi & pesanan dibuat, dan pembersihan `PrismaClient` — semua modul kini memakai singleton `src/lib/prisma.ts`.
17. **Dashboard admin lanjutan**: endpoint `GET /api/admin/usage/daily?days=N` (pemakaian AI per hari: panggilan, token, biaya), `totalRevenue` di overview (jumlah pesanan PAID), grafik **Pemakaian AI Harian** (recharts — ComposedChart bar panggilan + line biaya) dan tombol **Export CSV** (Users & Orders) di halaman `/admin`.
18. **Kesiapan deployment produksi (Fase D)**: validasi env fail-fast `src/lib/config.ts` (di produksi, `DATABASE_URL`/`JWT_SECRET`/`JWT_REFRESH_SECRET` wajib ada dan bukan nilai default dev — dijalankan saat boot), healthcheck DB `GET /api/health/db` (probe `SELECT 1` via Prisma), `next.config.ts` `output: "standalone"`, Dockerfile produksi multi-stage non-root (`docker/Dockerfile.server.prod` — prisma generate + tsc di build stage, healthcheck wget; `docker/Dockerfile.web.prod` — standalone runtime), `docker-compose.prod.yml` (postgres 16 + server + web, volume persist, healthcheck & `depends_on` sehat), `.dockerignore`, script backup `scripts/backup-db.sh` (pg_dump + cron), dan template deploy `.github/workflows/deploy.yml` (SSH + Docker Compose via appleboy/ssh-action; secret GitHub diisi user). 4 unit test baru `config.test.ts` — total 30 test lolos.
19. **Refactor styling & aksesibilitas (Fase D)**: audit menemukan ±1000 inline `style={{}}` tersebar di 20 file meski Tailwind v4 sudah terpasang penuh (`@tailwindcss/postcss`; `clsx`/`tailwind-merge` di deps tapi belum dipakai). Pendekatan bertahap: (a) memperkaya design system di `globals.css` — token `--border` (memperbaiki divider register yang transparan karena `var(--border)` tak terdefinisi), kelas `.card-lg`, `.input-icon-left/right`, `.input-error` (ring merah lembut, lebih spesifik dari `.input:focus`), `.btn:disabled`; (b) aksesibilitas global — `:focus-visible` outline untuk link/button/input/select/textarea + `prefers-reduced-motion` mematikan animasi/transisi; (c) tulis ulang halaman **login & register** dari inline style ke class Tailwind + design system, sekaligus memperbaiki a11y form: label `htmlFor`+`id`, `aria-invalid` + `aria-describedby` ke pesan error, `aria-label` pada toggle password, `aria-hidden` pada ikon dekorasi, `aria-busy` saat submit, tombol "Lupa password?" yang tadinya `<a href="#">` mati kini `<button>`, dan error register yang tadinya tak terlihat (border tak berpengaruh karena `.input` `border:none`) kini memakai `.input-error`. Verifikasi: type-check, lint (0 error), dan **build web penuh** — 18 rute terkompilasi dengan Tailwind arbitrer (`bg-[linear-gradient(...)]`, `text-[color:var(--error)]`, dll.) + output standalone valid.

**Terimplementasi (10 Sep 2026):**
20. **Dashboard dinamis (hapus mock)**: halaman `/dashboard` tidak lagi memakai `MOCK_STATS`/`MOCK_CHAPTERS`/`MOCK_ACTIVITIES`. Sekarang mengambil `GET /thesis` + `GET /users/notifications` secara paralel: statistik (progress keseluruhan, bab selesai, total kata, hari aktif sejak akun dibuat) dihitung dari bab yang tersimpan di DB; daftar bab real dengan badge status + progress bar per status bab (`COMPLETED` 100%, `GENERATED`/`REVIEWING`/`REVISED` 75-50%, `IN_PROGRESS` 40%, `DRAFT` 0%); "Aktivitas Terkini" menampilkan notifikasi API (judul + pesan + relatif waktu, warna dot sesuai tipe); **empty state** "Buat Skripsi Baru" (tautan ke `/skripsi`) saat user belum punya skripsi; skeleton loading saat fetch. Header menampilkan judul & jurusan skripsi aktif (skripsi terakhir diperbarui). Verifikasi: type-check, lint (0 error), dan build web penuh — `/dashboard` turun dari ±155 kB → 6.12 kB First Load JS (mock hardcoded besar dihapus).

---

## 9. Strategi Pengembangan

### Fase A — Penguatan Fondasi (Minggu 1-4)

**Tujuan:** proyek bisa dibangun, diuji, dan dikontribusikan dengan aman.

- Quality gates: Jest/Vitest untuk service auth & parser respons AI, Supertest untuk endpoint kunci, ESLint+Prettier, `tsc --noEmit` di CI untuk server & web, tanpa `next lint`.
- Hapus secret default di kode; wajibkan env di production (fail-fast saat startup).
- Perbaiki alur refresh token & session (simpan refresh token, cek keberadaan session saat refresh/logout).
- Rate limit terpisah: `/auth` ketat (mis. 10/15 mnt), AI per-user dengan kuota per plan.
- Perketat kontrak AI: Zod parse + retry (1x) sebelum fallback error; buat mode mock dan live mengembalikan bentuk identik.
- Adopsi pola error terpusat (AppError + global handler) dan Prisma singleton.

**Indikator:** `npm ci && npm run type-check && npm run lint && npm test` hijau di CI; tidak ada secret default saat `NODE_ENV=production`.

### Fase B — Alur Inti End-to-End (Bulan 2-3)

**Tujuan:** pengguna bisa menyelesaikan "judul → proposal → skripsi" tanpa kehilangan data.

- **Persistensi hasil AI**: endpoint `POST/PUT /chapters/:id` untuk konten bab + section; simpan proposal versi; simpan judul history; simpan kuesioner, sitasi, sesi & skor sidang.
- **Dashboard dinamis**: tarik skripsi aktif, progres, word count, aktivitas revisi dari API (hapus mock).
- **Editor skripsi**: daftar & buat skripsi, pilih judul aktif, autosave (debounce 1-2 dtk) + indikator "tersimpan", lanjutkan dari Bab yang pernah ditulis.
- **Data science nyata**: upload CSV/Excel (`xlsx`/`papaparse`) + parsing PDF jurnal; hitung statistik deskriptif & uji validitas/reliabilitas di server; AI hanya menulis interpretasi.
- **Settings**: ganti password (endpoint baru), upload avatar (pakai `multer`), simpan preferensi notifikasi.
- **Notifikasi**: endpoint list/mark-read + buat notifikasi saat revisi/sidang/reminder.

**Indikator:** user journey end-to-end tanpa refresh menghilangkan data; dashboard menampilkan data DB; test E2E Playwright untuk login → generate judul → simpan bab → export DOCX.

### Fase C — Kualitas AI, Monetisasi & Admin (Bulan 3-4)

- **AI**: abstraksi provider (interface `AiProvider`) agar model bisa diganti/fallback; streaming chat (SSE); token/cost tracking per request; prompt library terpusat + versi.
- **Kuota & plan (sebagian sudah)** — sudah: tier berbayar penuh (PRO/PREMIUM), kuota harian AI per plan, alur pesanan dengan opsi QR, dashboard admin + verifikasi pesanan. Belum: integrasi payment gateway otomatis (Midtrans/Xendit) + webhook, upload bukti transfer, dan verifikasi otomatis.
- **Admin**: dashboard manajemen user, monitoring penggunaan & biaya AI, moderasi konten; aktifkan middleware `requireAdmin` (sudah tersedia).
- **Keamanan lanjutan**: rate limit Redis shared, audit log, kebijakan password.

**Indikator:** revenue stream aktif; biaya AI per pengguna terukur; admin bisa memantau tanpa akses DB langsung.

### Fase D — Skala, Open Source & Operasi (Bulan 4-6+)

- **Deployment**: staging + production (contoh: Vercel/Railway/Fly untuk web-API, atau ECS bila butuh), PostgreSQL & Redis terkelola, object storage untuk file, backup otomatis + point-in-time recovery, environment per stage.
- **Observability**: logging terstruktur (pino/winston), Sentry, metrik (uptime, latency, biaya AI); target PRD: load <2 dtk, uptime 99,9%, siap 100k user (ukur via load test sebelum klaim).
- **Open source**: pilih lisensi (mis. MIT/Apache-2.0), tambah LICENSE, CONTRIBUTING, SECURITY.md, template issue/PR, changelog & semantic versioning, publikasi ke komunitas mahasiswa Indonesia.
- **Frontend hardening**: migrasi styling campuran (inline style + CSS) ke komponen design system nyata, server components di halaman statis, aksesibilitas (a11y), Core Web Vitals.
- **Arsitektur lanjutan**: pisahkan antrian/worker untuk generate bab panjang & analisis data berat; pecah microservice hanya bila ada kebutuhan nyata (bukan sekadar tren).

**Indikator:** deployment produksi stabil; SLA 99,9%; kontributor eksternal pertama; metrics produk (sesi >15 mnt, 70% selesai proposal di minggu pertama sesuai PRD).

---

## 10. Catatan Akhir

Skripizee adalah codebase yang impresif untuk ukuran 2 commit: struktur bersih, fitur luas, dan fondasi auth/DB/AI sudah terpasang. Prioritas tertinggi bukan menambah fitur baru, melainkan **menutup siklus data** (menyimpan & memuat kembali hasil kerja pengguna), **menghidupkan quality gates**, dan **menyinkronkan dokumentasi** — setelah itu proyek siap dibawa ke pengguna nyata dan dikembangkan sebagai open source.
