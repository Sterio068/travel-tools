import { describe, expect, it } from "vitest";
import { COUNTRIES } from "@/data/countries";
import { calculateTaxRefund, formatTaxRefundThreshold } from "./tax-refund";

describe("Japan: tax-exclusive amount × 10%", () => {
  it("estimates 10% of the tax-exclusive amount", () => {
    expect(calculateTaxRefund("JP", 10000)).toMatchObject({
      calcMode: "exclusive",
      taxRatePercent: 10,
      estimatedRefund: 1000,
    });
  });

  it("treats an unknown fee as unknown, not zero", () => {
    expect(calculateTaxRefund("JP", 10000)).toMatchObject({
      feePercent: null,
      refundFee: null,
      netRefund: null,
    });
  });

  it("deducts a given handling fee", () => {
    expect(calculateTaxRefund("JP", 10000, 23)).toMatchObject({ refundFee: 230, netRefund: 770 });
  });

  it("ignores out-of-range fees", () => {
    for (const fee of [-5, 150, NaN]) {
      expect(calculateTaxRefund("JP", 10000, fee)?.netRefund).toBeNull();
    }
  });

  it("uses a ¥5,000 tax-exclusive threshold", () => {
    expect(calculateTaxRefund("JP", 4999)).toMatchObject({ meetsMinimum: false, estimatedRefund: 0 });
    expect(calculateTaxRefund("JP", 5000)).toMatchObject({ meetsMinimum: true, minPurchaseBasis: "未稅" });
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
      taxRatePercent: 9,
      estimatedRefund: gross,
    });
  });

  it.each([
    [1090, 10, 9, 81],
    [1090, 20, 18, 72],
    [100, 20, 1.65, 6.61],
    [100, 100, 8.26, 0],
  ])("uses cent precision for S$%s with a hypothetical %s percent fee", (amount, fee, cost, net) => {
    expect(calculateTaxRefund("SG", amount, fee)).toMatchObject({ refundFee: cost, netRefund: net });
  });

  it("rejects invalid amounts", () => {
    for (const amount of [NaN, Infinity, -1, 1e308]) {
      expect(calculateTaxRefund("SG", amount)).toBeNull();
    }
  });
});

describe("Australia GST-inclusive refund", () => {
  it("extracts 1/11 of the GST-inclusive amount from A$300", () => {
    expect(calculateTaxRefund("AU", 299.99)).toMatchObject({ meetsMinimum: false, estimatedRefund: 0 });
    expect(calculateTaxRefund("AU", 330)).toMatchObject({ meetsMinimum: true, estimatedRefund: 30 });
  });
});

describe("threshold-only countries never show a refund amount", () => {
  it.each(["KR", "TH", "FR", "DE", "IT"])("%s", (code) => {
    const r = calculateTaxRefund(code, 1_000_000)!;
    expect(r.calcMode).toBe("threshold");
    expect(r.meetsMinimum).toBe(true);
    expect(r.estimatedRefund).toBeNull();
    expect(r.netRefund).toBeNull();
  });

  it("applies strict 'more than' thresholds in France, Germany and Italy", () => {
    expect(calculateTaxRefund("FR", 100)!.meetsMinimum).toBe(false);
    expect(calculateTaxRefund("FR", 100.01)!.meetsMinimum).toBe(true);
    expect(calculateTaxRefund("DE", 50)!.meetsMinimum).toBe(false);
    expect(calculateTaxRefund("DE", 50.01)!.meetsMinimum).toBe(true);
    expect(calculateTaxRefund("IT", 70)!.meetsMinimum).toBe(false);
    expect(calculateTaxRefund("IT", 70.01)!.meetsMinimum).toBe(true);
  });

  it("uses inclusive thresholds in Korea and Thailand", () => {
    expect(calculateTaxRefund("KR", 15000)!.meetsMinimum).toBe(true);
    expect(calculateTaxRefund("KR", 14999)!.meetsMinimum).toBe(false);
    expect(calculateTaxRefund("TH", 2000)!.meetsMinimum).toBe(true);
  });
});

describe("info-only and unsupported countries", () => {
  it.each(["VN", "ID"])("%s shows notes without a threshold or amount", (code) => {
    const r = calculateTaxRefund(code, 5_000_000)!;
    expect(r).toMatchObject({ refundAvailable: true, calcMode: "info", meetsMinimum: false, estimatedRefund: null });
  });

  it.each(["MY", "PH", "MM", "KH", "MO", "GB"])("%s has no calculation", (code) => {
    expect(calculateTaxRefund(code, 1000)).toMatchObject({ refundAvailable: false, estimatedRefund: null });
  });
});

describe("formatTaxRefundThreshold", () => {
  const get = (code: string) => COUNTRIES.find((c) => c.code === code)!;
  it("writes strict thresholds as 'more than'", () => {
    expect(formatTaxRefundThreshold(get("FR"))).toBe("超過 €100（含稅）");
    expect(formatTaxRefundThreshold(get("DE"))).toBe("超過 €50（含稅）");
    expect(formatTaxRefundThreshold(get("IT"))).toBe("超過 €70（含稅，每張發票）");
  });

  it("writes inclusive thresholds as 'or more'", () => {
    expect(formatTaxRefundThreshold(get("JP"))).toBe("¥5,000 以上（未稅）");
  });

  it("no country data still uses a fixed refund percentage", () => {
    for (const c of COUNTRIES) {
      expect(Object.keys(c.taxRefund)).not.toContain("refundPercent");
    }
  });
});

describe("amounts follow each currency's smallest unit", () => {
  it("rejects more than two decimals for euros", () => {
    expect(calculateTaxRefund("FR", 100.001)).toBeNull();
    expect(calculateTaxRefund("FR", 100.01)!.meetsMinimum).toBe(true);
  });

  it("accepts only whole yen and won", () => {
    expect(calculateTaxRefund("JP", 5000.5)).toBeNull();
    expect(calculateTaxRefund("KR", 15000.5)).toBeNull();
  });

  it("estimates Japanese tax in whole yen", () => {
    expect(calculateTaxRefund("JP", 5001)!.estimatedRefund).toBe(500);
    expect(calculateTaxRefund("JP", 5005)!.estimatedRefund).toBe(501);
    expect(calculateTaxRefund("JP", 10000, 23)).toMatchObject({ refundFee: 230, netRefund: 770 });
  });
});
