export type PowerBankStandard = "pre-2027" | "iata-68";
export type PowerBankStatus = "ok" | "warn" | "danger";

// Compare the unrounded watt-hours; rounding is only for display.
export function getPowerBankStatus(
  wh: number,
  standard: PowerBankStandard,
): PowerBankStatus {
  if (wh <= 100) return "ok";
  if (standard === "pre-2027" && wh <= 160) return "warn";
  return "danger";
}

export function formatPowerBankWh(wh: number): string {
  const rounded = wh.toFixed(1);
  if (rounded === "100.0" && wh > 100) return "略高於 100";
  if (rounded === "160.0" && wh > 160) return "略高於 160";
  return rounded;
}
