# Database Schema Documentation

## Database System: PostgreSQL 16
## ORM: Prisma

### 1. Naming Conventions
- Tabel: Menggunakan *plural form* (contoh: `users`, `theses`, `chapters`).
- Kolom: `camelCase`.
- Primary Key: `id` (String CUID).
- Timestamps: `createdAt` dan `updatedAt` wajib di tabel transaksional.

### 2. Tables Overview

#### `users`
- `id` (String, PK): CUID.
- `email` (String, Unique): User email.
- `password` (String): Hashed password (Bcrypt).
- `name` (String): Nama lengkap pengguna.
- `university`, `faculty`, `department`, `studentId`: Informasi akademik.
- `role` (Enum): `STUDENT`, `ADMIN`.
- `plan` (Enum): `FREE`, `PRO`, `PREMIUM`.

#### `sessions`
- Manajemen session login & refresh token.
- Relasi: N:1 ke `users`.

#### `theses`
- `id` (String, PK).
- `userId` (String, FK): Relasi ke `users`.
- `title`, `department`, `researchMethod`.
- `status` (Enum): `DRAFT`, `IN_PROGRESS`, `REVIEW`, `REVISION`, `COMPLETED`.
- `progress` (Int): 0-100%.

#### `chapters`
- Menangani bab per skripsi.
- Relasi: N:1 ke `theses`.
- `number` (Int): Nomor bab (1-5).
- `content` (Text): Isi draft bab.

#### `sections`
- Sub-bab dari chapter.
- Relasi: N:1 ke `chapters`.

#### `proposals`
- Struktur data spesifik untuk proposal skripsi.
- Field: `background`, `problemStatement`, `objectives`, dll.

#### `citations`
- Data referensi pustaka.
- Relasi opsional ke `theses`.

#### `questionnaires`, `defense_sessions`, `defense_questions`, `revisions`, `notifications`, `title_suggestions`
- Tabel pendukung untuk fitur-fitur AI dan akademik lainnya.

### 3. Migrations
Setiap perubahan skema wajib dilakukan melalui `prisma migrate dev --name <migration_name>` dan harus disertai review.
