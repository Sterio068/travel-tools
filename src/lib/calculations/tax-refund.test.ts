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
