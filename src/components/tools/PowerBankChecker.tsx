"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  formatPowerBankWh,
  getPowerBankStatus,
  type PowerBankStandard,
  type PowerBankStatus,
} from "@/lib/calculations/power-bank";

interface ReferenceRow {
  label: string;
  mAh: number;
  voltage: number;
  wh: number;
}

const REFERENCE_TABLE: ReferenceRow[] = [
  { label: "小型行動電源", mAh: 5000, voltage: 3.7, wh: 18.5 },
  { label: "標準行動電源", mAh: 10000, voltage: 3.7, wh: 37 },
  { label: "大容量行動電源", mAh: 20000, voltage: 3.7, wh: 74 },
  { label: "超大容量行動電源", mAh: 26800, voltage: 3.6, wh: 96.5 },
  { label: "筆電行動電源", mAh: 30000, voltage: 3.7, wh: 111 },
];

const STATUS_LABELS: Record<PowerBankStatus, string> = {
  ok: "容量符合所選規範，可隨身攜帶",
  warn: "須先向實際承運航空公司確認",
  danger: "依所選規範不可攜帶",
};

const STATUS_STYLES: Record<PowerBankStatus, string> = {
  ok: "border-green-500 bg-green-50 text-green-800",
  warn: "border-gold-500 bg-yellow-50 text-yellow-800",
  danger: "border-red-500 bg-red-50 text-red-800",
};

export default function PowerBankChecker() {
  const [mAh, setMAh] = useState(20000);
  const [voltage, setVoltage] = useState(3.7);

  const wh = useMemo(() => (mAh * voltage) / 1000, [mAh, voltage]);
  const [standard, setStandard] = useState<PowerBankStandard>("iata-68");
  const hasCapacity = Number.isFinite(wh) && wh > 0 && mAh > 0 && voltage > 0;
  const status = getPowerBankStatus(wh, standard);
  const resultDescription =
    status === "ok"
      ? "不可託運，限隨身攜帶；自台灣出發每人最多 2 顆，仍須符合實際承運航空公司的規定。"
      : status === "warn"
        ? "舊規曾允許大於 100 Wh、至 160 Wh（含）的行動電源經航空公司核准後隨身攜帶；有些航空公司現行就以 100 Wh 為上限。"
        : standard === "iata-68"
          ? "依 IATA 第 68 版，超過 100 Wh 的行動電源不可隨身攜帶，也不可託運。"
          : "超過 160 Wh 的行動電源不可隨身攜帶，也不可託運。";

  return (
    <div className="space-y-6">
      {/* Input */}
      <Card className="p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              電池容量 (mAh)
            </label>
            <Input
              type="number"
              min={0}
              value={mAh}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setMAh(Number(e.target.value) || 0)
              }
              placeholder="例如 20000"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              電池額定電壓 (V)
            </label>
            <Input
              type="number"
              min={0}
              step="any"
              value={voltage}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setVoltage(Number(e.target.value) || 0)
              }
              placeholder="預設 3.7"
            />
          </div>
        </div>
        <p className="mt-3 text-sm text-gray-600">
          外殼已有額定 Wh 時，以標示為準；換算請用電池額定電壓，不是 USB 輸出電壓。
        </p>
        <label className="mt-4 block text-sm font-medium text-gray-700">
          容量規範
          <select
            className="ml-2 rounded-md border border-gray-300 bg-white px-2 py-1"
            value={standard}
            onChange={(event) =>
              setStandard(event.target.value === "pre-2027" ? "pre-2027" : "iata-68")
            }
          >
            <option value="iata-68">2027/1/1 起 IATA 第 68 版</option>
            <option value="pre-2027">2026 舊規（依航空公司）</option>
          </select>
        </label>
        <p className="mt-2 text-sm text-gray-600">
          日航公告自 2027/1/1（日本時間）起限 100 Wh；跨年去回程或轉機請逐段確認實際承運航空公司公告。
        </p>
        <p className="mt-3 text-sm text-gray-500">
          計算公式：Wh = mAh × V ÷ 1000 ={" "}
          <span className="font-semibold text-gray-800">{hasCapacity ? `${formatPowerBankWh(wh)} Wh` : "—"}</span>
        </p>
      </Card>

      {/* Result */}
      {hasCapacity && (
        <Card className={`border-2 p-5 ${STATUS_STYLES[status]}`}>
          <p className="text-xl font-bold">{STATUS_LABELS[status]}</p>
          <p className="mt-1 text-sm">{resultDescription}</p>
          <p className="mt-2 text-lg font-semibold">
            你的行動電源：{mAh.toLocaleString()} mAh / {voltage}V ={" "}
            {formatPowerBankWh(wh)} Wh
          </p>
        </Card>
      )}

      {/* Reference Table */}
      <Card className="overflow-hidden p-0">
        <h3 className="px-5 pt-5 text-base font-semibold text-gray-800">
          常見行動電源容量參考
        </h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-50 text-left text-gray-500">
                <th className="px-5 py-2 font-medium">類型</th>
                <th className="px-5 py-2 font-medium">容量</th>
                <th className="px-5 py-2 font-medium">電壓</th>
                <th className="px-5 py-2 font-medium">Wh</th>
                <th className="px-5 py-2 font-medium">可否登機</th>
              </tr>
            </thead>
            <tbody>
              {REFERENCE_TABLE.map((row) => {
                const rowStatus = getPowerBankStatus(row.wh, standard);
                return (
                  <tr key={row.label} className="border-b last:border-b-0">
                    <td className="px-5 py-3 font-medium text-gray-800">
                      {row.label}
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {row.mAh.toLocaleString()} mAh
                    </td>
                    <td className="px-5 py-3 text-gray-600">{row.voltage}V</td>
                    <td className="px-5 py-3 text-gray-600">
                      {row.wh.toFixed(1)} Wh
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                          rowStatus === "ok"
                            ? "bg-green-100 text-green-700"
                            : rowStatus === "warn"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {rowStatus === "ok"
                          ? "可隨身"
                          : rowStatus === "warn"
                            ? "先向航空公司確認"
                            : "禁止"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Important Rules */}
      <Card className="p-5">
        <h3 className="mb-3 text-base font-semibold text-gray-800">
          登機行動電源重要規定
        </h3>
        <ul className="space-y-2">
          {[
            "行動電源必須放在隨身行李，嚴禁託運",
            "電池端子（接頭）需以絕緣膠帶或保護蓋保護",
            "依台灣民航局規定，每人最多 2 顆行動電源；分裝到不同包包也不會增加額度",
            "行動電源上須清楚標示容量（mAh 或 Wh），無標示者可能被拒絕登機",
            "台灣民航局提醒：機上不要用行動電源替裝置充電，也不要替行動電源充電；並遵守每一航段實際承運航空公司的規定",
            "損壞、膨脹或召回的電池禁止攜帶登機",
          ].map((rule) => (
            <li key={rule} className="flex items-start gap-2 text-sm text-gray-700">
              <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent-500" />
              {rule}
            </li>
          ))}
        </ul>
      </Card>

      <p className="text-xs text-gray-400">
        資料來源：
        <a className="underline" href="https://www.caa.gov.tw/NewsPublish-Content.aspx?a=381&lang=1&ngid=1&nid=2547">台灣民航局</a>
        {"、"}
        <a className="underline" href="https://www.iata.org/contentassets/6fea26dd84d24b26a7a1fd5788561d6e/dgr-68-en-2.3.c.pdf">IATA 第 68 版</a>
        {"、"}
        <a className="underline" href="https://www.jal.co.jp/jp/en/info/2026/other/260330/">日航公告</a>
        {"、"}
        <a className="underline" href="https://www.evaair.com/zh-tw/fly-prepare/baggage/additional-baggage-information/restrictions/">長榮航空公告</a>
        。本工具只判定行動電源容量，不適用於其他備用電池。
      </p>
    </div>
  );
}
