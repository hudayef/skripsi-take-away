/**
 * ===================================================
 * Skripizee — Statistics Engine Unit Tests
 * ===================================================
 */

import { describe, it, expect } from "vitest";
import {
  parseDataRows,
  mean,
  median,
  standardDeviation,
  pearson,
  cronbachAlpha,
  linearRegression,
  oneWayAnova,
  computeStatistics,
} from "./statistics";

const closeTo = (actual: number, expected: number, eps = 1e-6) =>
  expect(Math.abs(actual - expected)).toBeLessThan(eps);

describe("parseDataRows", () => {
  it("parses a JSON array of rows", () => {
    expect(parseDataRows('[[1,2],[3,4],[5,6]]')).toEqual([[1, 2], [3, 4], [5, 6]]);
  });

  it("parses CSV text and skips header/non-numeric rows", () => {
    const raw = "x,y\n1,2\n3,4\n";
    expect(parseDataRows(raw)).toEqual([[1, 2], [3, 4]]);
  });

  it("returns an empty array for unparseable input", () => {
    expect(parseDataRows("hello world")).toEqual([]);
  });
});

describe("basic statistics", () => {
  it("computes mean, median, and standard deviation", () => {
    const values = [2, 4, 4, 4, 5, 5, 7, 9];
    closeTo(mean(values), 5);
    expect(median(values)).toBe(4.5);
    closeTo(standardDeviation(values), 2.13809, 1e-3);
  });

  it("computes a perfect Pearson correlation", () => {
    const x = [1, 2, 3, 4, 5];
    const y = [2, 4, 6, 8, 10];
    closeTo(pearson(x, y), 1);
  });
});

describe("cronbachAlpha", () => {
  it("returns 1 for perfectly correlated items", () => {
    const rows = [
      [1, 1],
      [2, 2],
      [3, 3],
    ];
    closeTo(cronbachAlpha(rows), 1);
  });
});

describe("linearRegression", () => {
  it("recovers slope and intercept for a perfect line", () => {
    const x = [1, 2, 3, 4, 5];
    const y = [2, 4, 6, 8, 10];
    const reg = linearRegression(x, y)!;
    closeTo(reg.slope, 2);
    closeTo(reg.intercept, 0);
    closeTo(reg.rSquared, 1);
    closeTo(reg.p, 0);
  });
});

describe("oneWayAnova", () => {
  it("detects difference between groups", () => {
    const result = oneWayAnova([
      [1, 2, 3],
      [4, 5, 6],
    ])!;
    expect(result.f).toBeGreaterThan(1);
    expect(result.df1).toBe(1);
    expect(result.df2).toBe(4);
  });
});

describe("computeStatistics", () => {
  it("returns an error-style result for unparseable data", () => {
    const result = computeStatistics("Korelasi", "");
    expect(result.interpretation).toContain("tidak dapat diparsing");
  });

  it("computes descriptive statistics", () => {
    const result = computeStatistics("Statistik Deskriptif", "5\n6\n7");
    expect(result.results.length).toBeGreaterThanOrEqual(6);
    const meanRow = result.results.find((r) => r.metric.includes("Mean"))!;
    closeTo(Number(meanRow.value), 6);
  });

  it("computes a significant Pearson correlation", () => {
    const result = computeStatistics("Korelasi", "1,2\n2,4\n3,6\n4,8\n5,10");
    const rRow = result.results.find((r) => r.metric === "r (Pearson)")!;
    closeTo(Number(rRow.value), 1);
    const pRow = result.results.find((r) => r.metric === "p-value")!;
    closeTo(Number(pRow.value), 0);
    expect(result.conclusion).toContain("signifikan");
  });

  it("computes reliability with Cronbach's Alpha", () => {
    const result = computeStatistics("Uji Reliabilitas", "1,1\n2,2\n3,3");
    const alphaRow = result.results.find((r) => r.metric.includes("Alpha"))!;
    closeTo(Number(alphaRow.value), 1);
    expect(result.conclusion).toContain("reliabel");
  });

  it("computes simple linear regression", () => {
    const result = computeStatistics("Regresi Linear", "1,2\n2,4\n3,6\n4,8\n5,10");
    const r2Row = result.results.find((r) => r.metric === "R²")!;
    closeTo(Number(r2Row.value), 1);
    expect(result.conclusion).toContain("signifikan");
  });

  it("computes one-way ANOVA from column groups", () => {
    const result = computeStatistics("ANOVA", "1,4\n2,5\n3,6");
    const fRow = result.results.find((r) => r.metric === "F hitung")!;
    expect(Number(fRow.value)).toBeGreaterThan(1);
  });
});
