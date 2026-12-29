"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { COUNTRIES } from "@/data/countries";
import {
  calculateTaxRefund,
  type TaxRefundResult,
} from "@/lib/calculations/tax-refund";

export default function TaxRefundCalculator() {
  const [countryCode, setCountryCode] = useState("");
  const [purchaseAmount, setPurchaseAmount] = useState("");
  const [feePercent, setFeePercent] = useState("");

  const result: TaxRefundResult | null = useMemo(() => {
    if (!countryCode || !purchaseAmount) return null;
    const amount = parseFloat(purchaseAmount);
    if (isNaN(amount) || amount <= 0) return null;
    const fee = parseFloat(feePercent);
    return calculateTaxRefund(countryCode, amount, isNaN(fee) ? undefined : fee);
  }, [countryCode, purchaseAmount, feePercent]);

  const isSingapore = countryCode === "SG";

  const statusColor = result
    ? result.refundAvailable && result.meetsMinimum
      ? isSingapore ? "text-green-800 bg-green-50 border-green-200" : "text-green-600 bg-green-50 border-green-200"
      : result.refundAvailable && !result.meetsMinimum
        ? isSingapore ? "text-yellow-800 bg-yellow-50 border-yellow-200" : "text-yellow-600 bg-yellow-50 border-yellow-200"
        : "text-gray-500 bg-gray-50 border-gray-200"
    : "";

  const statusLabel = result
    ? result.refundAvailable && result.meetsMinimum
      ? isSingapore ? "達最低消費門檻（仍須符合退稅資格）" : "可申請退稅"
      : result.refundAvailable && !result.meetsMinimum
        ? "未達最低消費門檻"
        : "該國無退稅制度"
    : "";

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

        <div>
          <label className={`block text-sm font-medium mb-1 ${isSingapore ? "text-brand-900" : "text-gray-700"}`}>
            {isSingapore ? "符合退稅條件商品的含 GST 金額（S$）" : "消費金額（當地貨幣）"}
          </label>
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder="輸入消費金額"
            value={purchaseAmount}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setPurchaseAmount(e.target.value)
            }
          />
        </div>

        <div>
          <label className={`block text-sm font-medium mb-1 ${isSingapore ? "text-brand-900" : "text-gray-700"}`}>
            退款手續費（佔退稅金額 %，選填）
          </label>
          <Input
            type="number"
            min="0"
            max="100"
            step="0.1"
            placeholder="例如 0，或店家公告的比例"
            value={feePercent}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFeePercent(e.target.value)
            }
          />
          <p className={`mt-1 text-xs ${isSingapore ? "text-brand-700" : "text-gray-500"}`}>
            {isSingapore
              ? "新加坡實際退款會扣手續費，留空表示未知；可輸入店家告知的費用比例（0–100%）作情境試算。"
              : "日本 2026/11/1 起改為出境後退款，各店家與退款業者的手續費不同，結帳前可向店家確認。"}
          </p>
        </div>
      </Card>

      {/* 結果區 */}
      {result && (
        <Card className={`p-6 border-2 ${statusColor}`}>
          {/* 狀態標籤 */}
          <div className="flex items-center gap-2 mb-4">
            <span
              className={`inline-block w-3 h-3 rounded-full ${
                result.refundAvailable && result.meetsMinimum
                  ? "bg-green-500"
                  : result.refundAvailable
                    ? "bg-yellow-500"
                    : "bg-gray-400"
              }`}
            />
            <span className="font-semibold text-lg">{statusLabel}</span>
          </div>

          {/* 退稅金額 */}
          {result.refundAvailable && result.meetsMinimum && (
            <div className="text-center my-6">
              <p className={`text-sm mb-1 ${isSingapore ? "text-gray-700" : "text-gray-500"}`}>{isSingapore ? "內含 GST（扣費前估算）" : "預估退稅金額"}</p>
              <p className={`text-4xl font-bold ${isSingapore ? "text-green-700" : "text-green-600"}`}>
                {result.currencySymbol}
                {result.estimatedRefund.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className={`text-sm mt-1 ${isSingapore ? "text-gray-700" : "text-gray-500"}`}>
                {isSingapore ? "法定 GST 9%；含稅金額 × 9/109" : `退稅比例 ${result.refundPercent}%`}
              </p>
              {isSingapore && result.netRefund === null && (
                <p className="mt-4 text-sm text-gray-600">手續費未知，無法估算實領金額；請以 eTRS 退款明細為準。</p>
              )}
              {result.feePercent !== null && result.refundFee !== null && result.netRefund !== null && (isSingapore || result.feePercent > 0) && (
                <div className="mt-4 text-sm text-gray-600 space-y-1">
                  <p>
                    手續費 {result.feePercent}%：−{result.currencySymbol}
                    {isSingapore ? result.refundFee.toFixed(2) : result.refundFee.toLocaleString()}
                  </p>
                  <p className="text-lg font-semibold text-green-700">
                    {isSingapore ? "扣費後情境試算" : "實際拿到"} {result.currencySymbol}
                    {isSingapore ? result.netRefund.toFixed(2) : result.netRefund.toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* 詳細資訊 */}
          <div className="space-y-2 text-sm">
            {result.refundAvailable && !result.meetsMinimum && (
              <p>
                最低消費門檻：{result.currencySymbol}
                {result.minPurchase.toLocaleString()}
                {result.minPurchaseBasis && `（${result.minPurchaseBasis}）`} （尚差{" "}
                {result.currencySymbol}
                {(
                  result.minPurchase - parseFloat(purchaseAmount)
                ).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
                ）
              </p>
            )}

            {result.refundAvailable && result.meetsMinimum && (
              <p>
                最低消費門檻：{result.currencySymbol}
                {result.minPurchase.toLocaleString()}
                {result.minPurchaseBasis && `（${result.minPurchaseBasis}）`} ✓
              </p>
            )}

            {result.notes && (
              <div className="mt-3 p-3 bg-white/60 rounded-lg">
                <p className="font-medium mb-1">注意事項</p>
                <p className="text-gray-600">{result.notes}</p>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* 空狀態提示 */}
      {!result && (
        <Card className="p-6 text-center text-gray-400">
          <p>選擇國家並輸入消費金額即可計算退稅</p>
        </Card>
      )}
    </div>
  );
}
