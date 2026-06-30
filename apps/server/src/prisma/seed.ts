/**
 * =========================================
 * Skripizee — Database Seed
 * -----------------------------------------
 * Creates dummy accounts and realistic data
 * for development and testing purposes.
 *
 * Usage: npm run db:seed
 * =========================================
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...\n");

  // ==========================================
  // 1. Create Demo Users
  // ==========================================

  const hashedPassword = await bcrypt.hash("demo1234", 12);
  const hashedAdmin = await bcrypt.hash("admin1234", 12);

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@skripizee.com" },
    update: {},
    create: {
      email: "demo@skripizee.com",
      password: hashedPassword,
      name: "Ahmad Fauzi",
      university: "Universitas Indonesia",
      faculty: "Ilmu Komputer",
      department: "Sistem Informasi",
      studentId: "2021234001",
      role: "STUDENT",
      plan: "FREE",
    },
  });
  console.log(`✅ User: ${demoUser.email} (password: demo1234)`);

  const proUser = await prisma.user.upsert({
    where: { email: "pro@skripizee.com" },
    update: {},
    create: {
      email: "pro@skripizee.com",
      password: hashedPassword,
      name: "Siti Nurhaliza",
      university: "Institut Teknologi Bandung",
      faculty: "Sekolah Teknik Elektro dan Informatika",
      department: "Teknik Informatika",
      studentId: "13521045",
      role: "STUDENT",
      plan: "PRO",
    },
  });
  console.log(`✅ User: ${proUser.email} (password: demo1234)`);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@skripizee.com" },
    update: {},
    create: {
      email: "admin@skripizee.com",
      password: hashedAdmin,
      name: "Admin Skripizee",
      university: "Skripizee HQ",
      role: "ADMIN",
      plan: "PREMIUM",
    },
  });
  console.log(`✅ User: ${adminUser.email} (password: admin1234)`);

  // ==========================================
  // 2. Create Thesis for Demo User
  // ==========================================

  const thesis = await prisma.thesis.upsert({
    where: { id: "seed-thesis-001" },
    update: {},
    create: {
      id: "seed-thesis-001",
      userId: demoUser.id,
      title: "Pengaruh Kualitas Layanan E-Commerce terhadap Kepuasan dan Loyalitas Pelanggan di Indonesia",
      department: "Sistem Informasi",
      researchMethod: "Kuantitatif",
      status: "IN_PROGRESS",
      progress: 35,
    },
  });
  console.log(`✅ Thesis: "${thesis.title.substring(0, 60)}..."`);

  // ==========================================
  // 3. Create Chapters
  // ==========================================

  const chaptersData = [
    {
      id: "seed-chapter-001",
      number: 1,
      title: "Pendahuluan",
      status: "COMPLETED" as const,
      wordCount: 2150,
      content: `## 1.1 Latar Belakang

Perkembangan teknologi informasi dan komunikasi (TIK) telah membawa perubahan signifikan dalam berbagai aspek kehidupan manusia, termasuk dalam aktivitas perdagangan. E-commerce atau perdagangan elektronik telah menjadi salah satu model bisnis yang paling berkembang pesat di Indonesia. Menurut data dari Bank Indonesia (2024), transaksi e-commerce di Indonesia mencapai Rp 533,8 triliun pada tahun 2023, meningkat 10,7% dibandingkan tahun sebelumnya.

Pertumbuhan yang pesat ini tidak lepas dari meningkatnya penetrasi internet dan smartphone di Indonesia. Berdasarkan laporan We Are Social dan Hootsuite (2024), jumlah pengguna internet di Indonesia mencapai 213 juta pada awal tahun 2024, atau setara dengan 77% dari total populasi. Kondisi ini menciptakan peluang besar bagi platform e-commerce untuk memperluas jangkauan pasar mereka.

Namun, di tengah persaingan yang semakin ketat antar platform e-commerce, kualitas layanan menjadi faktor kunci yang menentukan keberhasilan suatu platform. Penelitian terdahulu menunjukkan bahwa kualitas layanan elektronik (e-service quality) memiliki pengaruh signifikan terhadap kepuasan pelanggan (Zeithaml et al., 2002; Parasuraman et al., 2005).

## 1.2 Rumusan Masalah

Berdasarkan latar belakang yang telah diuraikan, maka rumusan masalah dalam penelitian ini adalah:
1. Apakah kualitas layanan e-commerce berpengaruh signifikan terhadap kepuasan pelanggan?
2. Apakah kepuasan pelanggan berpengaruh signifikan terhadap loyalitas pelanggan?
3. Apakah kualitas layanan e-commerce berpengaruh signifikan terhadap loyalitas pelanggan melalui kepuasan pelanggan sebagai variabel mediasi?

## 1.3 Tujuan Penelitian

Tujuan dari penelitian ini adalah:
1. Menganalisis pengaruh kualitas layanan e-commerce terhadap kepuasan pelanggan di Indonesia.
2. Menganalisis pengaruh kepuasan pelanggan terhadap loyalitas pelanggan.
3. Menganalisis peran kepuasan pelanggan sebagai variabel mediasi antara kualitas layanan e-commerce dan loyalitas pelanggan.

## 1.4 Manfaat Penelitian

### Manfaat Teoritis
Penelitian ini diharapkan dapat memberikan kontribusi terhadap pengembangan ilmu pengetahuan, khususnya dalam bidang sistem informasi dan pemasaran digital.

### Manfaat Praktis
Hasil penelitian ini diharapkan dapat menjadi masukan bagi pelaku bisnis e-commerce untuk meningkatkan kualitas layanan mereka guna mencapai kepuasan dan loyalitas pelanggan.

## 1.5 Batasan Penelitian

1. Penelitian ini terbatas pada pengguna platform e-commerce B2C di Indonesia.
2. Variabel yang diteliti terbatas pada kualitas layanan, kepuasan pelanggan, dan loyalitas pelanggan.
3. Data dikumpulkan dalam periode Januari - Maret 2025.`,
    },
    {
      id: "seed-chapter-002",
      number: 2,
      title: "Tinjauan Pustaka",
      status: "IN_PROGRESS" as const,
      wordCount: 1350,
      content: `## 2.1 Landasan Teori

### 2.1.1 E-Commerce
E-commerce (electronic commerce) adalah proses pembelian dan penjualan produk atau layanan melalui jaringan elektronik, terutama internet (Laudon & Traver, 2021). Turban et al. (2018) mendefinisikan e-commerce sebagai proses pembelian, penjualan, transfer, atau pertukaran produk, layanan, atau informasi melalui jaringan komputer.

### 2.1.2 Kualitas Layanan Elektronik (E-Service Quality)
Parasuraman et al. (2005) mendefinisikan kualitas layanan elektronik sebagai sejauh mana sebuah website memfasilitasi belanja, pembelian, dan pengiriman produk secara efisien dan efektif. Model E-S-QUAL yang dikembangkan terdiri dari empat dimensi utama:
1. **Efficiency** - kemudahan dan kecepatan mengakses serta menggunakan situs
2. **Fulfillment** - sejauh mana janji pengiriman dan ketersediaan item dipenuhi
3. **System Availability** - fungsi teknis situs yang benar
4. **Privacy** - tingkat keamanan dan perlindungan informasi pelanggan

### 2.1.3 Kepuasan Pelanggan
Kotler dan Keller (2016) mendefinisikan kepuasan pelanggan sebagai perasaan senang atau kecewa seseorang yang timbul karena membandingkan kinerja yang dipersepsikan terhadap ekspektasi mereka.

## 2.2 Penelitian Terdahulu

(Sedang dalam proses penulisan...)`,
    },
    {
      id: "seed-chapter-003",
      number: 3,
      title: "Metodologi Penelitian",
      status: "DRAFT" as const,
      wordCount: 0,
      content: "",
    },
    {
      id: "seed-chapter-004",
      number: 4,
      title: "Hasil dan Pembahasan",
      status: "DRAFT" as const,
      wordCount: 0,
      content: "",
    },
    {
      id: "seed-chapter-005",
      number: 5,
      title: "Kesimpulan dan Saran",
      status: "DRAFT" as const,
      wordCount: 0,
      content: "",
    },
  ];

  for (const ch of chaptersData) {
    await prisma.chapter.upsert({
      where: { id: ch.id },
      update: {},
      create: {
        id: ch.id,
        thesisId: thesis.id,
        number: ch.number,
        title: ch.title,
        content: ch.content,
        status: ch.status,
        wordCount: ch.wordCount,
      },
    });
  }
  console.log(`✅ Chapters: 5 bab (1 selesai, 1 in-progress, 3 draft)`);

  // ==========================================
  // 4. Create Proposal
  // ==========================================

  await prisma.proposal.upsert({
    where: { id: "seed-proposal-001" },
    update: {},
    create: {
      id: "seed-proposal-001",
      thesisId: thesis.id,
      background: "Perkembangan teknologi informasi dan komunikasi (TIK) telah membawa perubahan signifikan dalam berbagai aspek kehidupan manusia, termasuk dalam aktivitas perdagangan. E-commerce telah menjadi model bisnis yang berkembang pesat di Indonesia dengan transaksi mencapai Rp 533,8 triliun pada tahun 2023.",
      problemStatement: "1. Apakah kualitas layanan e-commerce berpengaruh signifikan terhadap kepuasan pelanggan?\n2. Apakah kepuasan pelanggan berpengaruh signifikan terhadap loyalitas pelanggan?\n3. Apakah kualitas layanan berpengaruh terhadap loyalitas melalui kepuasan sebagai mediasi?",
      objectives: "1. Menganalisis pengaruh kualitas layanan terhadap kepuasan pelanggan.\n2. Menganalisis pengaruh kepuasan terhadap loyalitas pelanggan.\n3. Menganalisis peran mediasi kepuasan pelanggan.",
      benefits: "Manfaat teoritis: Kontribusi terhadap pengembangan ilmu pemasaran digital.\nManfaat praktis: Masukan bagi pelaku bisnis e-commerce.",
      limitations: "1. Terbatas pada pengguna e-commerce B2C di Indonesia.\n2. Variabel terbatas pada kualitas layanan, kepuasan, dan loyalitas.\n3. Data periode Januari - Maret 2025.",
      hypothesis: "H1: Kualitas layanan berpengaruh positif dan signifikan terhadap kepuasan pelanggan.\nH2: Kepuasan pelanggan berpengaruh positif dan signifikan terhadap loyalitas pelanggan.\nH3: Kualitas layanan berpengaruh terhadap loyalitas melalui kepuasan sebagai mediasi.",
      version: 1,
    },
  });
  console.log(`✅ Proposal: v1`);

  // ==========================================
  // 5. Create Citations
  // ==========================================

  const citationsData = [
    {
      id: "seed-citation-001",
      title: "E-S-QUAL: A Multiple-Item Scale for Assessing Electronic Service Quality",
      authors: "Parasuraman, A., Zeithaml, V. A., & Malhotra, A.",
      year: 2005,
      journal: "Journal of Service Research",
      doi: "10.1177/1094670504271156",
      format: "APA7" as const,
      formatted: "Parasuraman, A., Zeithaml, V. A., & Malhotra, A. (2005). E-S-QUAL: A Multiple-Item Scale for Assessing Electronic Service Quality. Journal of Service Research, 7(3), 213-233. https://doi.org/10.1177/1094670504271156",
    },
    {
      id: "seed-citation-002",
      title: "Marketing Management",
      authors: "Kotler, P., & Keller, K. L.",
      year: 2016,
      journal: "Pearson Education",
      format: "APA7" as const,
      formatted: "Kotler, P., & Keller, K. L. (2016). Marketing Management (15th ed.). Pearson Education.",
    },
    {
      id: "seed-citation-003",
      title: "E-Commerce: Business, Technology, Society",
      authors: "Laudon, K. C., & Traver, C. G.",
      year: 2021,
      journal: "Pearson",
      format: "APA7" as const,
      formatted: "Laudon, K. C., & Traver, C. G. (2021). E-Commerce 2021-2022: Business, Technology, Society (17th ed.). Pearson.",
    },
    {
      id: "seed-citation-004",
      title: "Electronic Commerce: A Managerial and Social Networks Perspective",
      authors: "Turban, E., Outland, J., King, D., Lee, J. K., Liang, T.-P., & Turban, D. C.",
      year: 2018,
      journal: "Springer",
      format: "APA7" as const,
      formatted: "Turban, E., Outland, J., King, D., Lee, J. K., Liang, T.-P., & Turban, D. C. (2018). Electronic Commerce 2018: A Managerial and Social Networks Perspective (9th ed.). Springer.",
    },
    {
      id: "seed-citation-005",
      title: "Service Quality Delivery Through Web Sites: A Critical Review of Extant Knowledge",
      authors: "Zeithaml, V. A., Parasuraman, A., & Malhotra, A.",
      year: 2002,
      journal: "Journal of the Academy of Marketing Science",
      doi: "10.1177/009207002236911",
      format: "APA7" as const,
      formatted: "Zeithaml, V. A., Parasuraman, A., & Malhotra, A. (2002). Service Quality Delivery Through Web Sites: A Critical Review of Extant Knowledge. Journal of the Academy of Marketing Science, 30(4), 362-375. https://doi.org/10.1177/009207002236911",
    },
  ];

  for (const c of citationsData) {
    await prisma.citation.upsert({
      where: { id: c.id },
      update: {},
      create: {
        id: c.id,
        thesisId: thesis.id,
        userId: demoUser.id,
        title: c.title,
        authors: c.authors,
        year: c.year,
        journal: c.journal,
        doi: c.doi,
        format: c.format,
        formatted: c.formatted,
      },
    });
  }
  console.log(`✅ Citations: 5 referensi APA7`);

  // ==========================================
  // 6. Create Notifications
  // ==========================================

  const notificationsData = [
    {
      id: "seed-notif-001",
      title: "Bab 1 selesai di-generate",
      message: "Bab Pendahuluan telah berhasil di-generate oleh AI. Silakan review dan edit sesuai kebutuhan.",
      type: "success",
      read: true,
    },
    {
      id: "seed-notif-002",
      title: "Revisi dari AI Dosen",
      message: "AI Dosen memberikan 3 saran perbaikan pada Bab 1 bagian Latar Belakang. Klik untuk melihat detail.",
      type: "info",
      read: true,
    },
    {
      id: "seed-notif-003",
      title: "Deadline bimbingan mendekat",
      message: "Jadwal bimbingan dengan dosen pembimbing dalam 3 hari lagi. Pastikan Bab 2 sudah selesai.",
      type: "warning",
      read: false,
    },
    {
      id: "seed-notif-004",
      title: "5 referensi baru ditambahkan",
      message: "Anda telah menambahkan 5 referensi jurnal ke daftar pustaka. Total referensi: 5.",
      type: "info",
      read: false,
    },
  ];

  for (const n of notificationsData) {
    await prisma.notification.upsert({
      where: { id: n.id },
      update: {},
      create: {
        id: n.id,
        userId: demoUser.id,
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.read,
      },
    });
  }
  console.log(`✅ Notifications: 4 (2 read, 2 unread)`);

  // ==========================================
  // 7. Create Thesis for Pro User
  // ==========================================

  const thesis2 = await prisma.thesis.upsert({
    where: { id: "seed-thesis-002" },
    update: {},
    create: {
      id: "seed-thesis-002",
      userId: proUser.id,
      title: "Implementasi Machine Learning untuk Prediksi Churn Rate pada Layanan Streaming Musik di Indonesia",
      department: "Teknik Informatika",
      researchMethod: "Kuantitatif - Eksperimental",
      status: "IN_PROGRESS",
      progress: 60,
    },
  });

  const proChaptersData = [
    { id: "seed-chapter-p01", number: 1, title: "Pendahuluan", status: "COMPLETED" as const, wordCount: 2400, content: "Bab 1 lengkap tentang prediksi churn rate..." },
    { id: "seed-chapter-p02", number: 2, title: "Tinjauan Pustaka", status: "COMPLETED" as const, wordCount: 3100, content: "Bab 2 lengkap tentang machine learning dan churn prediction..." },
    { id: "seed-chapter-p03", number: 3, title: "Metodologi Penelitian", status: "COMPLETED" as const, wordCount: 1800, content: "Bab 3 lengkap tentang metode Random Forest, SVM, dan XGBoost..." },
    { id: "seed-chapter-p04", number: 4, title: "Hasil dan Pembahasan", status: "IN_PROGRESS" as const, wordCount: 950, content: "Bab 4 sedang ditulis..." },
    { id: "seed-chapter-p05", number: 5, title: "Kesimpulan dan Saran", status: "DRAFT" as const, wordCount: 0, content: "" },
  ];

  for (const ch of proChaptersData) {
    await prisma.chapter.upsert({
      where: { id: ch.id },
      update: {},
      create: {
        id: ch.id,
        thesisId: thesis2.id,
        number: ch.number,
        title: ch.title,
        content: ch.content,
        status: ch.status,
        wordCount: ch.wordCount,
      },
    });
  }
  console.log(`✅ Pro User Thesis: "${thesis2.title.substring(0, 50)}..." (60%)`);

  // ==========================================
  // Summary
  // ==========================================

  console.log("\n" + "=".repeat(50));
  console.log("🎉 Seeding selesai!\n");
  console.log("📋 Akun Dummy:");
  console.log("┌──────────────────────────┬──────────────┬──────────┐");
  console.log("│ Email                    │ Password     │ Role     │");
  console.log("├──────────────────────────┼──────────────┼──────────┤");
  console.log("│ demo@skripizee.com       │ demo1234     │ STUDENT  │");
  console.log("│ pro@skripizee.com        │ demo1234     │ STUDENT  │");
  console.log("│ admin@skripizee.com      │ admin1234    │ ADMIN    │");
  console.log("└──────────────────────────┴──────────────┴──────────┘");
  console.log("\n📊 Data:");
  console.log("  • 3 Users (1 Free, 1 Pro, 1 Admin)");
  console.log("  • 2 Theses (35% dan 60% progress)");
  console.log("  • 10 Chapters (berbagai status)");
  console.log("  • 1 Proposal");
  console.log("  • 5 Citations (APA7)");
  console.log("  • 4 Notifications");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
