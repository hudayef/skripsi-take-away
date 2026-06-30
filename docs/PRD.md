# Product Requirements Document (PRD)
**Project Name:** Skripizee
**Version:** 1.0.0
**Status:** Active

## 1. Executive Summary
Skripizee adalah platform edukasi berbasis web yang mengintegrasikan AI untuk membantu mahasiswa Indonesia menyusun skripsi dari tahap awal (pemilihan judul) hingga persiapan sidang. Target pengguna adalah mahasiswa S1/S2 yang membutuhkan panduan interaktif, terstruktur, dan efisien.

## 2. Target Audience
- Mahasiswa S1 & S2 di Indonesia.
- Mahasiswa yang kesulitan dalam menentukan topik, merangkum jurnal, atau menulis struktur skripsi.
- Mahasiswa yang membutuhkan simulasi sidang dan feedback dari Dosen Pembimbing (AI).

## 3. Key Features
1. **Generator Judul:** AI menghasilkan 50 ide judul berdasarkan jurusan & minat.
2. **Proposal Generator:** Pembuatan otomatis Bab 1, rumusan masalah, tujuan, dan batasan masalah.
3. **Skripsi Generator & Editor:** Editor interaktif per bab yang didukung oleh AI.
4. **AI Dosen Pembimbing:** Chatbot kontekstual untuk feedback, koreksi, dan diskusi metodologi.
5. **Literature Review AI:** Upload PDF jurnal untuk mendapatkan ringkasan dan ekstraksi data.
6. **Research Gap Detector:** Menganalisis penelitian terdahulu untuk menemukan novelty.
7. **Kuesioner Builder:** Template dan AI generator untuk kuesioner (Likert, TAM, UTAUT, SERVQUAL).
8. **Analisis Data Assistant:** Panduan statistik (Regresi, ANOVA, SEM, PLS) dari upload CSV/Excel.
9. **Simulasi Sidang:** Generator pertanyaan sidang & roleplay sidang interaktif dengan scoring.
10. **PPT Generator:** Auto-generate slide presentasi dari naskah skripsi.
11. **Citation Generator:** Format APA 7, IEEE, Harvard, Chicago.

## 4. Non-Functional Requirements
- **Performance:** Load time halaman < 2 detik.
- **Scalability:** Mampu menangani hingga 100.000 concurrent users.
- **Security:** Autentikasi JWT, proteksi rate-limiting, audit trail logging, enkripsi password.
- **Maintainability:** Modular Monolith architecture, clean code, TDD (Test Driven Development) readiness.

## 5. Success Metrics
- **User Engagement:** Rata-rata sesi > 15 menit.
- **Task Completion:** 70% pengguna menyelesaikan pembuatan proposal dalam minggu pertama pendaftaran.
- **System Uptime:** 99.9%.
