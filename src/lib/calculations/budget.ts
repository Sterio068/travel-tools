import { DAILY_BUDGET_REFERENCE, FLIGHT_COST_REFERENCE, STATIC_EXCHANGE_RATES } from "@/data/constants";
import { COUNTRIES } from "@/data/countries";
import type { BudgetEstimate } from "@/types";

/** 每日預算（住宿、餐飲、交通、活動、購物、雜支）的拆分比例，每種風格加總都是 1 */
export const DAILY_BUDGET_SPLIT = {
  budget: { accommodation: 0.3, food: 0.3, transport: 0.15, activities: 0.1, shopping: 0.05, misc: 0.1 },
  moderate: { accommodation: 0.35, food: 0.25, transport: 0.15, activities: 0.15, shopping: 0.05, misc: 0.05 },
  luxury: { accommodation: 0.4, food: 0.2, transport: 0.15, activities: 0.15, shopping: 0.05, misc: 0.05 },
} as const;

export function calculateBudget(
  countryCode: string,
  days: number,
  travelers: number,
  style: "budget" | "moderate" | "luxury",
): BudgetEstimate | null {
  if (!Number.isFinite(days) || !Number.isFinite(travelers) || days <= 0 || travelers <= 0) {
    return null;
  }

  const country = COUNTRIES.find((c) => c.code === countryCode);
  const dailyRef = DAILY_BUDGET_REFERENCE[countryCode];
  const flightRef = FLIGHT_COST_REFERENCE[countryCode];

  if (!country || !dailyRef || !flightRef) return null;

  const dailyBudget = dailyRef[style];
  const flightCost = style === "luxury"
    ? flightRef.moderate * 1.8
    : style === "moderate"
      ? flightRef.moderate
      : flightRef.budget;

  // 每日預算的拆分比例（六項加總 100%）；機票、保險另計
  const ratios = DAILY_BUDGET_SPLIT[style];
  const accommodationRatio = ratios.accommodation;
  const foodRatio = ratios.food;
  const transportRatio = ratios.transport;
  const activitiesRatio = ratios.activities;
  const shoppingRatio = ratios.shopping;

  const dailyTotal = dailyBudget;
  const accommodation = Math.round(dailyTotal * accommodationRatio * days * travelers);
  const food = Math.round(dailyTotal * foodRatio * days * travelers);
  const transport = Math.round(dailyTotal * transportRatio * days * travelers);
  const activities = Math.round(dailyTotal * activitiesRatio * days * travelers);
  const shopping = Math.round(dailyTotal * shoppingRatio * days * travelers);
  const flights = Math.round(flightCost * travelers);
  const insurance = Math.round(days * 50 * travelers);
  const misc = Math.round(dailyTotal * ratios.misc * days * travelers);

  const totalTWD = accommodation + food + transport + activities + shopping + flights + insurance + misc;

  const exchangeRate = STATIC_EXCHANGE_RATES[country.currency] || 1;
  const totalLocal = Math.round(totalTWD / exchangeRate);
  const perPersonPerDay = Math.round(totalTWD / travelers / days);

  return {
    destination: country.nameZh,
    days,
    travelers,
    style,
    breakdown: {
      flights,
      accommodation,
      food,
      transport,
      activities,
      shopping,
      insurance,
      misc,
    },
    totalTWD,
    totalLocal,
    perPersonPerDay,
  };
}
