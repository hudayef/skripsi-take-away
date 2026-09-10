/**
 * ===================================================
 * Skripizee — Real Statistics Engine
 * -----------------------------------------
 * Pure mathematical functions for descriptive stats,
 * Pearson correlation, validity, reliability
 * (Cronbach's Alpha), simple linear regression, and
 * one-way ANOVA. No external dependencies.
 * ===================================================
 */

export interface StatisticsResult {
  interpretation: string;
  results: { metric: string; value: string; interpretation: string }[];
  conclusion: string;
  recommendations: string[];
}

const fmt = (value: number): string =>
  Number.isFinite(value) ? value.toFixed(4).replace(/\.?0+$/, "") : "—";

const isNumeric = (value: number): boolean => Number.isFinite(value);

/**
 * Parse raw text input into numeric rows. Accepts JSON arrays
 * (e.g. [[1,2],[3,4]]) or CSV/TSV-like text with optional headers.
 */
export function parseDataRows(raw: string): number[][] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((row) => Array.isArray(row))
        .map((row: unknown[]) => row.map((v) => Number(v)))
        .filter((row: number[]) => row.length > 0 && row.every(isNumeric));
    }
  } catch {
    // fall through to CSV parsing
  }

  const rows: number[][] = [];
  for (const line of trimmed.split(/\r?\n/)) {
    const parts = line.split(/[,\t;]+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length === 0) continue;
    const nums = parts.map(Number);
    if (nums.some((n) => Number.isNaN(n))) continue; // skip header / non-numeric rows
    rows.push(nums);
  }
  return rows;
}

export function mean(values: number[]): number {
  if (values.length === 0) return NaN;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function median(values: number[]): number {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export function variance(values: number[]): number {
  const n = values.length;
  if (n < 2) return NaN;
  const m = mean(values);
  return values.reduce((a, b) => a + (b - m) * (b - m), 0) / (n - 1);
}

export function standardDeviation(values: number[]): number {
  return Math.sqrt(variance(values));
}

export function pearson(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return NaN;
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    const xd = x[i] - mx;
    const yd = y[i] - my;
    num += xd * yd;
    dx += xd * xd;
    dy += yd * yd;
  }
  const denom = Math.sqrt(dx * dy);
  return denom === 0 ? NaN : num / denom;
}

function normalCdf(x: number): number {
  // Abramowitz-Stegun approximation of the standard normal CDF
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1 / (1 + p * ax);
  const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
  return 0.5 * (1 + sign * y);
}

/** Two-tailed p-value from t-score (normal approximation, adequate for n >= 30). */
export function tPValue(t: number): number {
  return 2 * (1 - normalCdf(Math.abs(t)));
}

export function cronbachAlpha(rows: number[][]): number {
  const n = rows.length;
  const k = rows[0]?.length ?? 0;
  if (n < 2 || k < 2) return NaN;

  const itemVariances: number[] = [];
  for (let j = 0; j < k; j++) {
    itemVariances.push(variance(rows.map((r) => r[j])));
  }
  const totalVariance = variance(rows.map((r) => r.reduce((a, b) => a + b, 0)));
  const sumItemVariance = itemVariances.reduce((a, b) => a + b, 0);
  if (totalVariance === 0) return NaN;
  return (k / (k - 1)) * (1 - sumItemVariance / totalVariance);
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
  r: number;
  t: number;
  p: number;
  n: number;
}

export function linearRegression(x: number[], y: number[]): RegressionResult | null {
  const n = Math.min(x.length, y.length);
  if (n < 3) return null;
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const xd = x[i] - mx;
    const yd = y[i] - my;
    sxy += xd * yd;
    sxx += xd * xd;
    syy += yd * yd;
  }
  if (sxx === 0) return null;
  const slope = sxy / sxx;
  const intercept = my - slope * mx;
  const r = sxx === 0 || syy === 0 ? NaN : sxy / Math.sqrt(sxx * syy);
  const rSquared = Number.isFinite(r) ? r * r : NaN;
  const sse = syy - slope * sxy;
  const se = sse <= 0 || sxx === 0 ? 0 : Math.sqrt(sse / (n - 2) / sxx);
  const t = se === 0 ? Infinity : slope / se;
  return { slope, intercept, rSquared, r, t, p: tPValue(t), n };
}

export interface AnovaResult {
  f: number;
  df1: number;
  df2: number;
  betweenMs: number;
  withinMs: number;
  groupMeans: number[];
}

export function oneWayAnova(groups: number[][]): AnovaResult | null {
  const valid = groups.filter((g) => g.length >= 2);
  if (valid.length < 2) return null;
  const k = valid.length;
  const all = valid.flat();
  const n = all.length;
  const grand = mean(all);

  let between = 0;
  const groupMeans = valid.map((g) => mean(g));
  valid.forEach((g, i) => {
    between += g.length * (groupMeans[i] - grand) * (groupMeans[i] - grand);
  });

  let within = 0;
  valid.forEach((g) => {
    const gm = mean(g);
    g.forEach((v) => {
      within += (v - gm) * (v - gm);
    });
  });

  const df1 = k - 1;
  const df2 = n - k;
  if (df1 <= 0 || df2 <= 0) return null;
  const betweenMs = between / df1;
  const withinMs = within / df2;
  if (withinMs === 0) return null;

  return { f: betweenMs / withinMs, df1, df2, betweenMs, withinMs, groupMeans };
}

const strengthLabel = (r: number): string => {
  const abs = Math.abs(r);
  if (abs >= 0.8) return "sangat kuat";
  if (abs >= 0.6) return "kuat";
  if (abs >= 0.4) return "sedang";
  if (abs >= 0.2) return "lemah";
  return "sangat lemah";
};

const descriptiveStats = (rows: number[][], labels: string[]): StatisticsResult => {
  const k = rows[0]?.length ?? 0;
  const n = rows.length;
  const results: StatisticsResult["results"] = [];

  for (let j = 0; j < k; j++) {
    const col = rows.map((r) => r[j]);
    results.push(
      { metric: `${labels[j]} — N`, value: fmt(n), interpretation: "Jumlah sampel/responden" },
      { metric: `${labels[j]} — Mean`, value: fmt(mean(col)), interpretation: "Rata-rata" },
      { metric: `${labels[j]} — Median`, value: fmt(median(col)), interpretation: "Nilai tengah" },
      { metric: `${labels[j]} — SD`, value: fmt(standardDeviation(col)), interpretation: "Standar deviasi (sebaran data)" },
      { metric: `${labels[j]} — Min`, value: fmt(Math.min(...col)), interpretation: "Nilai minimum" },
      { metric: `${labels[j]} — Max`, value: fmt(Math.max(...col)), interpretation: "Nilai maksimum" }
    );
  }

  return {
    interpretation: `Statistik deskriptif dihitung dari ${n} baris data dengan ${k} kolom (variabel).`,
    results,
    conclusion: "Ringkasan deskriptif berhasil dihitung secara langsung dari data.",
    recommendations: [
      "Periksa asumsi normalitas jika akan dilanjutkan ke uji parametrik",
      "Lakukan uji validitas dan reliabilitas instrumen sebelum analisis inferensial",
    ],
  };
};

export function computeStatistics(method: string, rawData: string): StatisticsResult {
  const rows = parseDataRows(rawData);
  if (rows.length === 0) {
    return {
      interpretation: "Data tidak dapat diparsing. Gunakan format angka per baris (CSV/TSV) atau JSON array.",
      results: [],
      conclusion: "Tidak ada data yang bisa dianalisis.",
      recommendations: ["Periksa kembali format data input"],
    };
  }

  const k = rows[0].length;
  const methodKey = method.toLowerCase();
  const labels = Array.from({ length: k }, (_, i) => `Variabel ${i + 1}`);

  if (methodKey.includes("korelasi")) {
    if (k < 2) {
      return { ...descriptiveStats(rows, labels), interpretation: "Uji korelasi membutuhkan minimal 2 kolom variabel.", results: [] };
    }
    const x = rows.map((r) => r[0]);
    const y = rows.map((r) => r[1]);
    const r = pearson(x, y);
    const t = r / Math.sqrt((1 - r * r) / (rows.length - 2));
    const p = tPValue(t);
    const significant = p < 0.05;
    return {
      interpretation: `Korelasi Pearson antara ${labels[0]} dan ${labels[1]} dihitung dari ${rows.length} sampel.`,
      results: [
        { metric: "r (Pearson)", value: fmt(r), interpretation: `Hubungan ${strengthLabel(r)}${r < 0 ? " dan negatif" : ""}` },
        { metric: "r²", value: fmt(r * r), interpretation: "Koefisien determinasi" },
        { metric: "t", value: fmt(t), interpretation: "Statistik uji" },
        { metric: "p-value", value: fmt(p), interpretation: significant ? "Signifikan (p < 0,05)" : "Tidak signifikan (p ≥ 0,05)" },
      ],
      conclusion: significant
        ? `Terdapat korelasi yang signifikan antara ${labels[0]} dan ${labels[1]} (r = ${fmt(r)}, p < 0,05).`
        : `Tidak ditemukan korelasi signifikan antara ${labels[0]} dan ${labels[1]} pada α = 0,05.`,
      recommendations: [
        "Interpretasikan kekuatan korelasi bersama dengan konteks teori penelitian",
        "Periksa outlier yang dapat mendistorsi koefisien korelasi",
      ],
    };
  }

  if (methodKey.includes("validitas")) {
    if (k < 2) {
      return { ...descriptiveStats(rows, labels), interpretation: "Uji validitas membutuhkan minimal 2 item (kolom).", results: [] };
    }
    const results: StatisticsResult["results"] = [];
    for (let j = 0; j < k; j++) {
      const item = rows.map((r) => r[j]);
      const total = rows.map((r) => r.reduce((a, b) => a + b, 0) - r[j]);
      const r = pearson(item, total);
      const valid = Math.abs(r) >= 0.3;
      results.push({
        metric: `${labels[j]} — r hitung`,
        value: fmt(r),
        interpretation: valid ? "Valid (r ≥ 0,30)" : "Tidak valid (r < 0,30), pertimbangkan revisi item",
      });
    }
    return {
      interpretation: `Uji validitas menggunakan korelasi item-total (corrected item-total correlation) untuk ${k} item dari ${rows.length} responden.`,
      results,
      conclusion: results.every((r) => r.interpretation.startsWith("Valid"))
        ? "Seluruh item dinyatakan valid pada ambang r ≥ 0,30."
        : "Terdapat item yang belum valid; revisi atau ganti item tersebut.",
      recommendations: [
        "Item dengan r < 0,30 sebaiknya direvisi atau dihapus",
        "Validasi lanjutan dapat menggunakan Confirmatory Factor Analysis (CFA)",
      ],
    };
  }

  if (methodKey.includes("reliabilitas")) {
    if (k < 2) {
      return { ...descriptiveStats(rows, labels), interpretation: "Uji reliabilitas membutuhkan minimal 2 item (kolom).", results: [] };
    }
    const alpha = cronbachAlpha(rows);
    const label =
      alpha >= 0.9 ? "Sangat baik" : alpha >= 0.8 ? "Baik" : alpha >= 0.7 ? "Dapat diterima" : "Kurang";
    return {
      interpretation: `Cronbach's Alpha dihitung dari ${rows.length} responden dan ${k} item.`,
      results: [
        { metric: "Cronbach's Alpha", value: fmt(alpha), interpretation: label },
        { metric: "Jumlah Item", value: fmt(k), interpretation: "Banyaknya butir instrumen" },
        { metric: "N Responden", value: fmt(rows.length), interpretation: "Ukuran sampel" },
      ],
      conclusion: alpha >= 0.7
        ? `Instrumen reliabel (α = ${fmt(alpha)}), memenuhi ambang ≥ 0,70.`
        : `Reliabilitas instrumen belum memadai (α = ${fmt(alpha)}), perlu perbaikan item.`,
      recommendations: [
        "Targetkan α ≥ 0,70 (Nunnally) untuk instrumen penelitian",
        "Identifikasi item dengan corrected item-total correlation rendah",
      ],
    };
  }

  if (methodKey.includes("regresi")) {
    if (k < 2) {
      return { ...descriptiveStats(rows, labels), interpretation: "Regresi linear membutuhkan minimal 2 kolom (X dan Y).", results: [] };
    }
    const x = rows.map((r) => r[0]);
    const y = rows.map((r) => r[1]);
    const reg = linearRegression(x, y);
    if (!reg) {
      return { ...descriptiveStats(rows, labels), interpretation: "Regresi tidak dapat dihitung (data tidak memadai).", results: [] };
    }
    const significant = reg.p < 0.05;
    return {
      interpretation: `Regresi linear sederhana Y = a + bX dengan X = ${labels[0]} dan Y = ${labels[1]} (n = ${reg.n}).`,
      results: [
        { metric: "Slope (b)", value: fmt(reg.slope), interpretation: "Perubahan Y per satuan X" },
        { metric: "Intercept (a)", value: fmt(reg.intercept), interpretation: "Nilai Y saat X = 0" },
        { metric: "R²", value: fmt(reg.rSquared), interpretation: "Proporsi varians Y yang dijelaskan X" },
        { metric: "t", value: fmt(reg.t), interpretation: "Statistik uji slope" },
        { metric: "p-value", value: fmt(reg.p), interpretation: significant ? "Signifikan (p < 0,05)" : "Tidak signifikan (p ≥ 0,05)" },
      ],
      conclusion: significant
        ? `Model regresi signifikan: ${labels[1]} = ${fmt(reg.intercept)} + ${fmt(reg.slope)}(${labels[0]}) dengan R² = ${fmt(reg.rSquared)}.`
        : `Model regresi tidak signifikan pada α = 0,05 (p = ${fmt(reg.p)}).`,
      recommendations: [
        "Uji asumsi klasik: normalitas residual, heteroskedastisitas, dan multikolinearitas",
        "Pertimbangkan variabel independen tambahan bila R² rendah",
      ],
    };
  }

  if (methodKey.includes("anova")) {
    const groups = Array.from({ length: k }, (_, j) => rows.map((r) => r[j]));
    const anova = oneWayAnova(groups);
    if (!anova) {
      return { ...descriptiveStats(rows, labels), interpretation: "ANOVA membutuhkan minimal 2 kelompok dengan ≥ 2 data per kelompok.", results: [] };
    }
    return {
      interpretation: `ANOVA satu arah membandingkan ${anova.df1 + 1} kelompok (kolom) dengan total ${rows.length} data.`,
      results: [
        { metric: "F hitung", value: fmt(anova.f), interpretation: "Rasio varians antar kelompok terhadap dalam kelompok" },
        { metric: "df1 / df2", value: `${fmt(anova.df1)} / ${fmt(anova.df2)}`, interpretation: "Derajat kebebasan" },
        ...anova.groupMeans.map((gm, i) => ({
          metric: `Mean ${labels[i]}`, value: fmt(gm), interpretation: "Rata-rata kelompok",
        })),
      ],
      conclusion: `F = ${fmt(anova.f)} dengan df (${fmt(anova.df1)}, ${fmt(anova.df2)}). Bandingkan dengan nilai F tabel pada α = 0,05.`,
      recommendations: [
        "Lakukan uji lanjut (post-hoc) bila F signifikan untuk mengetahui kelompok mana yang berbeda",
        "Pastikan homogenitas varians antar kelompok (Levene's test)",
      ],
    };
  }

  if (methodKey.includes("sem") || methodKey.includes("pls")) {
    const descriptive = descriptiveStats(rows, labels);
    return {
      interpretation: `Analisis ${method} umumnya memerlukan perangkat lunak khusus (SmartPLS/AMOS/LISREL) dan data mentah responden per indikator. Berikut ringkasan deskriptif data yang diberikan sebagai gambaran awal.`,
      results: descriptive.results,
      conclusion: "Gunakan perangkat lunak SEM/PLS untuk estimasi model (outer & inner model).",
      recommendations: [
        `Persiapkan data dalam format responden × indikator untuk dianalisis dengan ${method}`,
        "Hitung validitas konvergen (AVE ≥ 0,50) dan diskriminan (HTMT) setelah estimasi",
      ],
    };
  }

  return descriptiveStats(rows, labels);
}
