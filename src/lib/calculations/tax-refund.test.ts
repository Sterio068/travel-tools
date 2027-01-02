import { describe, expect, it } from "vitest";
import { calculateTaxRefund } from "./tax-refund";

describe("calculateTaxRefund", () => {
  it("defaults to no handling fee", () => {
    const r = calculateTaxRefund("JP", 10000)!;
    expect(r.estimatedRefund).toBe(1000);
    expect(r.refundFee).toBe(0);
    expect(r.netRefund).toBe(1000);
  });

  it("deducts a handling fee from the refund", () => {
    const r = calculateTaxRefund("JP", 10000, 23)!;
    expect(r.refundFee).toBe(230);
    expect(r.netRefund).toBe(770);
  });

  it("clamps invalid fee values", () => {
    expect(calculateTaxRefund("JP", 10000, -5)!.netRefund).toBe(1000);
    expect(calculateTaxRefund("JP", 10000, 150)!.netRefund).toBe(0);
  });

  it("returns zero below the minimum purchase", () => {
    const r = calculateTaxRefund("JP", 4999, 10)!;
    expect(r.meetsMinimum).toBe(false);
    expect(r.netRefund).toBe(0);
  });

  it("marks Japan's minimum as tax-exclusive", () => {
    expect(calculateTaxRefund("JP", 5000)!.minPurchaseBasis).toBe("未稅");
    expect(calculateTaxRefund("KR", 15000)!.minPurchaseBasis).toBe("");
  });
});

describe("Singapore GST-inclusive refund", () => {
  it.each([
    [99.99, false, 0],
    [100, true, 8.26],
    [109, true, 9],
    [1090, true, 90],
  ])("uses 9/109 and the inclusive threshold for S$%s", (amount, eligible, gross) => {
    expect(calculateTaxRefund("SG", amount)).toMatchObject({
      meetsMinimum: eligible,
      minPurchase: 100,
      minPurchaseBasis: "含 GST",
      refundPercent: 9,
      estimatedRefund: gross,
    });
  });

  it("does not present an unknown fee as a confirmed zero fee", () => {
    expect(calculateTaxRefund("SG", 1090)).toMatchObject({
      estimatedRefund: 90,
      feePercent: null,
      refundFee: null,
      netRefund: null,
    });
    expect(calculateTaxRefund("SG", 1090, 0)).toMatchObject({
      feePercent: 0, refundFee: 0, netRefund: 90,
    });
  });

  it.each([
    [1090, 10, 9, 81],
    [1090, 20, 18, 72],
    [100, 20, 1.65, 6.61],
    [100, 100, 8.26, 0],
  ])("uses cent precision for S$%s with a hypothetical %s percent fee", (amount, fee, cost, net) => {
    expect(calculateTaxRefund("SG", amount, fee)).toMatchObject({
      refundFee: cost, netRefund: net,
    });
  });

  it("rejects invalid amounts instead of rendering impossible tax figures", () => {
    for (const amount of [NaN, Infinity, -1, 1e308]) {
      expect(calculateTaxRefund("SG", amount)).toBeNull();
    }
  });

  it("does not estimate payout for an invalid fee or below threshold", () => {
    for (const fee of [NaN, Infinity, -1, 101]) {
      expect(calculateTaxRefund("SG", 100, fee)?.netRefund).toBeNull();
    }
    expect(calculateTaxRefund("SG", 99.99, 20)?.netRefund).toBe(0);
  });
});

describe("EU thresholds are strictly above the stated amount", () => {
  it.each([
    ["FR", 100, false],
    ["FR", 100.01, true],
    ["DE", 50, false],
    ["DE", 50.01, true],
  ] as const)("%s %s → meets minimum %s", (code, amount, expected) => {
    expect(calculateTaxRefund(code, amount)!.meetsMinimum).toBe(expected);
  });
});
