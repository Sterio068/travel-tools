import { describe, expect, it } from "vitest";
import { calculateTip, parseTipInput } from "./tip";

describe("tip amount precision and validation", () => {
  it.each([
    ["US", 12.34, 20, 2.47, 14.81],
    ["US", 0.35, 10, 0.04, 0.39],
    ["US", 1.005, 20, null, null],
    ["JP", 105, 10, 11, 116],
    ["KR", 105, 10, 11, 116],
    ["VN", 105, 10, 11, 116],
    ["TH", 12.34, 20, 2.47, 14.81],
    ["US", 12.34, 0, 0, 12.34],
  ] as const)("%s %s at %s percent", (country, amount, percent, tip, total) => {
    const result = calculateTip(country, amount, percent);
    if (tip === null) expect(result).toBeNull();
    else expect(result).toMatchObject({ tipAmount: tip, totalWithTip: total });
  });

  it("uses the country default if the percentage is omitted", () => {
    expect(calculateTip("US", 12.34)).toMatchObject({
      suggestedPercent: 20, tipAmount: 2.47, totalWithTip: 14.81,
    });
  });

  it.each([-10, 150, NaN, Infinity, 10.5])("rejects invalid percentage %s", (value) => {
    expect(calculateTip("US", 12.34, value)).toBeNull();
  });

  it.each([0, -1, NaN, Infinity, Number.MAX_SAFE_INTEGER])("rejects invalid amount %s", (value) => {
    expect(calculateTip("US", value, 20)).toBeNull();
  });

  it("rejects ambiguous text without truncation", () => {
    for (const s of ["1e1", "12abc", "1,2", ""]) expect(parseTipInput(s)).toBeNull();
    expect(parseTipInput("0")).toBe(0);
    expect(parseTipInput("12.34")).toBe(12.34);
  });
});
