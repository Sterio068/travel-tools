"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { COUNTRIES } from "@/data/countries";
import {
  calculateTaxRefund,
  currencyDecimals,
  formatTaxRefundThreshold,
  isValidCurrencyAmount,
  type TaxRefundResult,
} from "@/lib/calculations/tax-refund";

function formatAmount(value: number): string {
  return value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export default function TaxRefundCalculator() {
  const [countryCode, setCountryCode] = useState("");
  const [purchaseAmount, setPurchaseAmount] = useState("");
  const [feePercent, setFeePercent] = useState("");

  const country = COUNTRIES.find((c) => c.code === countryCode);
  const calcMode = country?.taxRefund.calc ?? "threshold";
  const estimates = country?.taxRefund.available && (calcMode === "inclusive" || calcMode === "exclusive");
  // 只提供說明（info）或沒有退稅制度的國家：選好國家就直接顯示說明，不需要輸入金額
  const noteOnly = Boolean(country) && (!country!.taxRefund.available || calcMode === "info");
  const decimals = country ? currencyDecimals(country.currency) : 2;
  const parsedAmount = parseFloat(purchaseAmount);
  const amountError =
    country && !noteOnly && purchaseAmount && !isNaN(parsedAmount) && parsedAmount > 0 &&
    !isValidCurrencyAmount(parsedAmount, country.currency)
      ? decimals === 0
        ? `${country.currencyName}沒有小數，請輸入整數金額。`
        : `${country.currencyName}最多到小數第 ${decimals} 位。`
      : "";

  const result: TaxRefundResult | null = useMemo(() => {
    if (!countryCode || noteOnly || !purchaseAmount) return null;
    const amount = parseFloat(purchaseAmount);
    if (isNaN(amount) || amount <= 0) return null;
    const fee = parseFloat(feePercent);
    return calculateTaxRefund(countryCode, amount, isNaN(fee) ? undefined : fee);
  }, [countryCode, noteOnly, purchaseAmount, feePercent]);

  const amountLabel = !country
    ? "消費金額（當地貨幣）"
    : calcMode === "inclusive"
      ? `含稅金額（${country.currencySymbol}）`
      : calcMode === "exclusive"
        ? `未稅金額（${country.currencySymbol}）`
        : `消費金額（${country.currencySymbol}，${country.taxRefund.minPurchaseBasis || "依當地規定"}）`;

  const threshold = country ? formatTaxRefundThreshold(country) : "";

  const status = !result
    ? null
    : !result.refundAvailable
      ? { label: "目前不提供試算", tone: "text-gray-600 bg-gray-50 border-gray-200", dot: "bg-gray-400" }
      : result.calcMode === "info"
        ? { label: "只提供說明，不做試算", tone: "text-gray-700 bg-gray-50 border-gray-200", dot: "bg-gray-400" }
        : result.meetsMinimum
          ? { label: "達到金額門檻（仍須符合其他退稅條件）", tone: "text-green-800 bg-green-50 border-green-200", dot: "bg-green-500" }
          : { label: "未達金額門檻", tone: "text-yellow-800 bg-yellow-50 border-yellow-200", dot: "bg-yellow-500" };

  return (
    <div className="space-y-6">
      {/* 輸入區 */}
      <Card className="p-6 space-y-4">
        <Select
          label="選擇國家"
          options={[
            { value: "", label: "請選擇國家" },
            ...COUNTRIES.map((c) => ({
              value: c.code,
              label: `${c.flag} ${c.nameZh}`,
            })),
          ]}
          value={countryCode}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setCountryCode(e.target.value)
          }
        />

        {!noteOnly && (
        <div>
          <label className="block text-sm font-medium mb-1 text-brand-900">{amountLabel}</label>
          <Input
            type="number"
            min="0"
            step={decimals === 0 ? "1" : "0.01"}
            placeholder="輸入消費金額"
            value={purchaseAmount}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setPurchaseAmount(e.target.value)
            }
          />
          {amountError && (
            <p className="mt-1 text-xs text-red-700" role="alert">{amountError}</p>
          )}
          {threshold && (
            <p className="mt-1 text-xs text-brand-700">金額門檻：{threshold}</p>
          )}
        </div>
        )}

        {estimates && (
          <div>
            <label className="block text-sm font-medium mb-1 text-brand-900">
              退款手續費（佔退稅金額 %，選填）
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              step="0.1"
              placeholder="店家或退稅公司告知的比例"
              value={feePercent}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFeePercent(e.target.value)
              }
            />
            <p className="mt-1 text-xs text-brand-700">
              各店家和退稅業者的手續費不同，留空表示未知；填入後只作情境試算。
            </p>
          </div>
        )}

        {country && country.taxRefund.available && calcMode === "threshold" && (
          <p className="text-xs text-brand-700">
            這個國家的實拿金額依退稅公司與金額級距而定，本站查不到可以套用的官方算法，所以只判斷是否達到門檻，不估算金額。
          </p>
        )}
      </Card>

      {/* 只提供說明的國家 */}
      {country && noteOnly && (
        <Card className="p-6 border-2 text-gray-700 bg-gray-50 border-gray-200">
          <p className="font-semibold text-lg mb-3">
            {country.taxRefund.available ? "只提供說明，不做試算" : "目前不提供試算"}
          </p>
          <p className="text-sm">{country.taxRefund.notes || "此國家無退稅制度"}</p>
        </Card>
      )}

      {/* 結果區 */}
      {result && status && (
        <Card className={`p-6 border-2 ${status.tone}`}>
          <div className="flex items-center gap-2 mb-4">
            <span className={`inline-block w-3 h-3 rounded-full ${status.dot}`} />
            <span className="font-semibold text-lg">{status.label}</span>
          </div>

          {result.refundAvailable && result.meetsMinimum && result.estimatedRefund !== null && result.taxRatePercent !== null && (
            <div className="text-center my-6">
              <p className="text-sm mb-1 text-gray-700">
                {result.calcMode === "inclusive" ? "內含稅額（扣手續費前）" : "應退稅額（扣手續費前）"}
              </p>
              <p className="text-4xl font-bold text-green-700">
                {result.currencySymbol}
                {formatAmount(result.estimatedRefund)}
              </p>
              <p className="text-sm mt-1 text-gray-700">
                {result.calcMode === "inclusive"
                  ? `法定稅率 ${result.taxRatePercent}%；含稅金額 × ${result.taxRatePercent}/${100 + result.taxRatePercent}`
                  : `未稅金額 × ${result.taxRatePercent}%`}
                {decimals === 0 && "；估算取整數，實際依店家的計算方式"}
              </p>
              {result.netRefund === null ? (
                <p className="mt-4 text-sm text-gray-600">手續費未知，無法估算實際拿到的金額，請以退稅單為準。</p>
              ) : (
                <div className="mt-4 text-sm text-gray-600 space-y-1">
                  <p>
                    手續費 {result.feePercent}%：−{result.currencySymbol}
                    {formatAmount(result.refundFee ?? 0)}
                  </p>
                  <p className="text-lg font-semibold text-green-700">
                    扣費後情境試算 {result.currencySymbol}
                    {formatAmount(result.netRefund)}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2 text-sm">
            {result.refundAvailable && result.calcMode !== "info" && threshold && (
              <p>
                金額門檻：{threshold}
                {result.meetsMinimum ? " ✓" : ""}
              </p>
            )}

            {result.notes && (
              <div className="mt-3 p-3 bg-white/60 rounded-lg">
                <p className="font-medium mb-1">規定與來源</p>
                <p className="text-gray-700">{result.notes}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {!result && !noteOnly && (
        <Card className="p-6 text-center text-gray-500">
          <p>選擇國家並輸入消費金額，查看是否達到退稅門檻</p>
        </Card>
      )}
    </div>
  );
}
