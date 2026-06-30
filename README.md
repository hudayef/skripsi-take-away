#  Skripizee — AI-Powered Thesis Writing Platform (Open Source)

<p align="center">
  <strong>Platform AI untuk membantu mahasiswa Indonesia menyusun skripsi dari awal hingga sidang</strong>
</p>

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| 🎯 **Generator Judul** | AI menghasilkan ide judul berdasarkan jurusan & minat |
| 📝 **Proposal Generator** | Buat proposal lengkap secara otomatis |
| 📖 **Skripsi Generator** | Generate Bab 1-5 dengan bantuan AI + export DOCX |
| 👨‍🏫 **AI Dosen Pembimbing** | Chatbot yang mengoreksi dan memberi saran |
| 📚 **Literature Review AI** | Analisis topik, ringkasan tema, tren & referensi |
| 🔍 **Research Gap Detector** | Temukan celah penelitian + novelty score |
| 📋 **Kuesioner Builder** | Buat kuesioner Likert, TAM, UTAUT, SERVQUAL |
| 📊 **Analisis Data** | Statistik deskriptif, regresi, ANOVA, SEM, PLS |
| 🎤 **Simulasi Sidang** | Pertanyaan penguji + simulasi interaktif dengan scoring |
| 🖥️ **PPT Generator** | Generate slide presentasi + export PPTX |
| 📎 **Citation Generator** | Sitasi APA 7, IEEE, Harvard, Chicago |
| ⚙️ **Settings** | Profil, notifikasi, keamanan, langganan |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 15, TypeScript, Vanilla CSS (custom design system) |
| **Backend** | Node.js, Express 5, TypeScript |
| **ORM** | Prisma |
| **Database** | PostgreSQL 16 |
| **AI** | OpenAI GPT-4o (fallback mock jika API key tidak tersedia) |
| **State** | Zustand (auth) |
| **Export** | `docx` + `file-saver` (DOCX), `pptxgenjs` (PPTX) |
| **DevOps** | Docker, Docker Compose |

---

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- npm >= 9
- Docker & Docker Compose (optional, untuk database)

### 1. Clone & Install

```bash
git clone <your-repo-url> skripizee
cd skripizee
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
# Edit .env — set OPENAI_API_KEY (optional, uses mock without it)
```

### 3. Start Database (Docker)

```bash
docker compose up postgres -d
```

### 4. Setup Database

```bash
cd apps/server
npx prisma generate
npx prisma db push
cd ../..
```

### 5. Run Development Servers

```bash
# Terminal 1 — Backend (port 4000)
npm run dev --workspace=apps/server

# Terminal 2 — Frontend (port 3000)
npm run dev --workspace=apps/web
```

Open [http://localhost:3000](http://localhost:3000) 🎉

### Docker (All-in-One)

```bash
docker compose up
```

---

## 📁 Project Structure

```
skripizee/
├── apps/
│   ├── web/                     # Next.js 15 Frontend
│   │   ├── src/app/(dashboard)/ # 14 dashboard pages
│   │   ├── src/app/(auth)/      # Login & Register
│   │   ├── src/lib/api/         # API service layer (ai, auth)
│   │   ├── src/lib/axios.ts     # Axios client + JWT interceptors
│   │   └── src/store/           # Zustand stores
│   └── server/                  # Express 5 Backend
│       ├── src/modules/ai/      # AI service, controller, routes
│       ├── src/modules/auth/    # JWT authentication
│       ├── src/modules/user/    # User profile CRUD
│       └── prisma/              # Database schema
├── docs/                        # PRD, Architecture, API Contract, ERD, etc.
└── docker-compose.yml
```

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| Primary | `#6B8CAE` | Buttons, links, badges |
| Secondary | `#2F4F6F` | Headers, sidebar |
| Background | `#F8F9FA` | Page background |
| Text | `#1E293B` | Primary text |
| Success | `#22C55E` | Success states |
| Warning | `#F59E0B` | Warning states |
| Error | `#EF4444` | Error states |

**Typography:** Inter (headings/body), Poppins (buttons/labels)

---

## 📖 API Endpoints

Base URL: `http://localhost:4000/api`

### Auth (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Register akun baru |
| POST | `/login` | Login (returns JWT) |
| POST | `/refresh` | Refresh token |
| POST | `/logout` | Logout |
| GET | `/me` | Get current user |

### Users (`/api/users`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/me` | Get profile |
| PUT | `/me` | Update profile |

### AI Generation (`/api/ai`) — JWT Required
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/titles/generate` | Generate judul skripsi |
| POST | `/proposal/generate` | Generate proposal |
| POST | `/chapter/generate` | Generate konten bab |
| POST | `/chat` | Chat dengan AI Dosen |
| POST | `/defense/questions` | Generate pertanyaan sidang |
| POST | `/defense/score` | Scoring jawaban sidang |
| POST | `/questionnaire/generate` | Generate kuesioner |
| POST | `/presentation/generate` | Generate slide presentasi |
| POST | `/citation/generate` | Format sitasi akademik |
| POST | `/literature/analyze` | Analisis literature review |
| POST | `/research-gap/detect` | Deteksi research gap |
| POST | `/data/analyze` | Analisis data statistik |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is private and proprietary.

---

<p align="center">
  Made with ❤️ for Indonesian students<br/>
  © 2026 Skripizee
</p>
