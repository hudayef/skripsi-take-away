# API Contract
**Base URL:** `/api/v1`

## 1. Authentication (`/api/auth`)
| Method | Endpoint | Description | Request Body | Response | Security |
|--------|----------|-------------|--------------|----------|----------|
| POST | `/register` | Register akun baru | `email`, `password`, `name`, `university`, `department` | `201 Created` | None |
| POST | `/login` | Login | `email`, `password` | `200 OK` (token, user data) | None |
| POST | `/refresh` | Refresh JWT Token | `refreshToken` | `200 OK` (accessToken) | None |
| POST | `/logout` | Logout (Invalidate session) | - | `200 OK` | JWT |
| GET | `/me` | Get current user | - | `200 OK` (user profile) | JWT |

## 2. Users (`/api/users`)
| Method | Endpoint | Description | Request Body | Response | Security |
|--------|----------|-------------|--------------|----------|----------|
| GET | `/me` | Get profile | - | `200 OK` | JWT |
| PUT | `/me` | Update profile | `name`, `university`, `faculty`, `department`, `studentId` | `200 OK` | JWT |

## 3. Thesis (`/api/thesis`)
| Method | Endpoint | Description | Request Body | Response | Security |
|--------|----------|-------------|--------------|----------|----------|
| POST | `/` | Create thesis | `title`, `department`, `researchMethod` | `201 Created` | JWT |
| GET | `/` | List user's theses | - | `200 OK` | JWT |
| GET | `/:id` | Get thesis details | - | `200 OK` | JWT |
| PUT | `/:id` | Update thesis | `title`, `status`, `progress` | `200 OK` | JWT |
| DELETE | `/:id` | Delete thesis | - | `200 OK` | JWT |

## 4. AI Generation (`/api/ai`)
| Method | Endpoint | Description | Request Body | Response | Security |
|--------|----------|-------------|--------------|----------|----------|
| POST | `/titles/generate` | Generate title ideas | `department`, `interests`, `method`, `keywords` | `200 OK` | JWT |
| POST | `/proposal/generate` | Generate proposal | `title`, `department` | `200 OK` | JWT |
| POST | `/chapter/generate` | Generate chapter content | `thesisTitle`, `chapterNumber`, `section`, `context` | `200 OK` | JWT |
| POST | `/chat` | Chat with AI Dosen | `message`, `context` | `200 OK` | JWT |
| POST | `/defense/questions` | Generate defense questions | `thesisTitle`, `chapters` | `200 OK` | JWT |
| POST | `/defense/score` | Score defense answer | `question`, `answer`, `chapter` | `200 OK` | JWT |
| POST | `/questionnaire/generate` | Generate questionnaire | `type`, `variables`, `itemsPerVariable`, `scale` | `200 OK` | JWT |
| POST | `/presentation/generate` | Generate presentation slides | `thesisTitle`, `slideCount`, `department` | `200 OK` | JWT |
| POST | `/citation/generate` | Generate formatted citation | `source`, `format` | `200 OK` | JWT |
| POST | `/literature/analyze` | Analyze literature review | `topic`, `description` | `200 OK` | JWT |
| POST | `/research-gap/detect` | Detect research gaps | `topic`, `previousResearch` | `200 OK` | JWT |
| POST | `/data/analyze` | Analyze statistical data | `method`, `data`, `context` | `200 OK` | JWT |

## 5. Export — *Client-side only*

> [!NOTE]
> Export diproses sepenuhnya di sisi klien (browser). Tidak ada endpoint backend yang diperlukan.

| Action | Library | Input | Output |
|--------|---------|-------|--------|
| Export to DOCX | `docx` + `file-saver` | Chapters content + Images | `.docx` file download |
| Export to PPTX | `pptxgenjs` | Presentation slides | `.pptx` file download |
