// 飛行時間頁的摘要表：桃園出發直飛的常見航班表定時間。
// 2027-01-01 依航空公司表定時刻核對（FlightMapper 現行冬季班表、trip.com、Airportia 航班資訊），
// 例子欄列出可追溯的航班編號；同一航線不同月份、不同航班的表定時間會不同，所以寫範圍或約略值。
export const FLIGHT_TIME_SUMMARY_ROWS: { region: string; city: string; time: string; example: string }[] = [
  { region: "港澳", city: "香港", time: "約 1 小時 50 分–2 小時 15 分", example: "長榮 BR851、BR857" },
  { region: "東南亞", city: "馬尼拉", time: "約 2 小時 15 分–2 小時 45 分", example: "長榮 BR271、BR277" },
  { region: "東北亞", city: "首爾仁川", time: "約 2 小時 25 分", example: "長榮 BR170" },
  { region: "東北亞", city: "東京成田", time: "約 3 小時", example: "長榮 BR184、BR198" },
  { region: "東南亞", city: "胡志明市", time: "約 3 小時 25 分–3 小時 50 分", example: "長榮 BR391、BR395" },
  { region: "東南亞", city: "曼谷", time: "約 3 小時 55 分–4 小時 5 分", example: "長榮 BR205、BR211" },
  { region: "東南亞", city: "新加坡", time: "約 4 小時 40–55 分", example: "長榮 BR215、BR225" },
  { region: "大洋洲", city: "雪梨", time: "約 9 小時 25 分", example: "華航 CI51" },
  { region: "北美", city: "溫哥華", time: "約 10 小時 30 分–11 小時", example: "長榮 BR10" },
  { region: "北美", city: "洛杉磯", time: "約 11 小時 30 分–12 小時", example: "長榮 BR12" },
  { region: "北美", city: "紐約", time: "約 15 小時", example: "長榮 BR32" },
  { region: "歐洲", city: "米蘭", time: "約 14 小時 40 分", example: "長榮 BR95" },
  { region: "歐洲", city: "巴黎", time: "約 14 小時 20 分–15 小時 40 分（依月份）", example: "長榮 BR87" },
  { region: "歐洲", city: "法蘭克福", time: "約 15 小時", example: "華航 CI61" },
  { region: "歐洲", city: "倫敦", time: "約 14 小時 10 分", example: "華航 CI81" },
];

export function FlightTimeSummaryTable() {
  return (
    <section aria-labelledby="flight-time-summary-title" className="mb-6">
      <h3
        id="flight-time-summary-title"
        className="text-lg font-bold text-brand-900"
      >
        桃園直飛各城市表定時間（常見航班約略時間）
      </h3>
      <p className="mt-1 text-xs text-slate-500 sm:hidden" aria-hidden="true">
        左右滑動查看完整表格
      </p>
      <div
        role="region"
        aria-labelledby="flight-time-summary-title"
        tabIndex={0}
        className="mt-3 overflow-x-auto rounded-[8px] border border-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
      >
        <table className="w-full min-w-[30rem] text-left text-sm">
          <caption className="sr-only">
            桃園機場直飛各城市的去程表定時間與航班例子
          </caption>
          <thead className="bg-brand-50/60 text-brand-900">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">地區</th>
              <th scope="col" className="px-3 py-2 font-semibold">目的地</th>
              <th scope="col" className="px-3 py-2 font-semibold">去程表定時間</th>
              <th scope="col" className="px-3 py-2 font-semibold">航班例子</th>
            </tr>
          </thead>
          <tbody>
            {FLIGHT_TIME_SUMMARY_ROWS.map((row) => (
              <tr key={row.city} className="border-t border-brand-100">
                <td className="px-3 py-2 text-slate-600">{row.region}</td>
                <th scope="row" className="px-3 py-2 font-medium text-brand-900">
                  {row.city}
                </th>
                <td className="px-3 py-2 tabular-nums text-slate-800">{row.time}</td>
                <td className="px-3 py-2 text-slate-500">{row.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs leading-5 text-slate-500">
        表內為航空公司公布的預定出發至抵達時間，包含地面滑行；實際表定時間依航班、季節及航路而異，去回程時間也可能因風向、航路與季節不同而有差異。2027-01-01 依航空公司表定時刻核對，訂位前請以航空公司公告為準。下方可選國家，看長短程分類。
      </p>
    </section>
  );
}
