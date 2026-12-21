import { describe, expect, it } from "vitest";
import { formatPowerBankWh, getPowerBankStatus } from "./power-bank";

describe("power bank passenger capacity", () => {
  it.each([
    [74, "ok", "ok"],
    [100, "ok", "ok"],
    [100.01, "warn", "danger"],
    [111, "warn", "danger"],
    [160, "warn", "danger"],
    [160.01, "danger", "danger"],
  ] as const)("classifies %s Wh under each standard", (wh, legacy, iata) => {
    expect(getPowerBankStatus(wh, "pre-2027")).toBe(legacy);
    expect(getPowerBankStatus(wh, "iata-68")).toBe(iata);
  });

  it("does not display just-over-limit results as being at the limit", () => {
    expect(formatPowerBankWh(100)).toBe("100.0");
    expect(formatPowerBankWh(100.01)).toBe("略高於 100");
    expect(formatPowerBankWh(160.01)).toBe("略高於 160");
  });
});
