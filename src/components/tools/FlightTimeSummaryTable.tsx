// 飛行時間頁的摘要表：桃園出發直飛的表定時間（2026/27 冬季班表，2026-10-25 起）。
// 2027-01-01 依航空公司表定時刻核對；北美航班受日光節約時間影響，只寫約略值。
const ROWS: { region: string; city: string; time: string; note: string }[] = [
  { region: "港澳", city: "香港", time: "約 1 小時 50 分–2 小時", note: "每天多班" },
  { region: "東南亞", city: "馬尼拉", time: "約 2 小時 20–35 分", note: "" },
  { region: "東北亞", city: "首爾仁川", time: "約 2 小時 25 分", note: "" },
  { region: "東北亞", city: "東京成田", time: "約 3 小時", note: "" },
  { region: "東南亞", city: "胡志明市", time: "約 3 小時 25–30 分", note: "" },
  { region: "東南亞", city: "曼谷", time: "約 3 小時 55 分–4 小時 5 分", note: "" },
  { region: "東南亞", city: "新加坡", time: "約 4 小時 40–55 分", note: "" },
  { region: "大洋洲", city: "雪梨", time: "約 9 小時 25 分", note: "每週 5 班" },
  { region: "北美", city: "溫哥華", time: "約 11 小時", note: "依日光節約時間差約 1 小時" },
  { region: "北美", city: "洛杉磯", time: "約 12 小時", note: "依日光節約時間差約 1 小時" },
  { region: "北美", city: "紐約", time: "約 14 小時 45 分–15 小時 45 分", note: "" },
  { region: "歐洲", city: "米蘭", time: "約 14 小時 40 分", note: "" },
  { region: "歐洲", city: "法蘭克福", time: "約 15 小時 20 分", note: "" },
  { region: "歐洲", city: "巴黎", time: "約 15 小時 30 分", note: "夏季班表約 14 小時 25 分" },
];

export function FlightTimeSummaryTable() {
  return (
    <section aria-labelledby="flight-time-summary-title" className="mb-6">
      <h3
        id="flight-time-summary-title"
        className="text-lg font-bold text-brand-900"
      >
        桃園直飛各城市表定時間（2026/27 冬季班表）
      </h3>
      <div className="mt-3 overflow-x-auto rounded-[8px] border border-brand-100">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <thead className="bg-brand-50/60 text-brand-900">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">地區</th>
              <th scope="col" className="px-3 py-2 font-semibold">目的地</th>
              <th scope="col" className="px-3 py-2 font-semibold">去程直飛</th>
              <th scope="col" className="px-3 py-2 font-semibold">備註</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.city} className="border-t border-brand-100">
                <td className="px-3 py-2 text-slate-600">{row.region}</td>
                <th scope="row" className="px-3 py-2 font-medium text-brand-900">
                  {row.city}
                </th>
                <td className="px-3 py-2 tabular-nums text-slate-800">{row.time}</td>
                <td className="px-3 py-2 text-slate-500">{row.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-500">
        表定時間是登機門關閉到抵達停機位的時間，2026-10-25 起的冬季班表，2027-01-01 核對。回程常因順風短 1–2 小時；實際航班以航空公司公告為準。下方可選國家，看長短程分類。
      </p>
    </section>
  );
}
