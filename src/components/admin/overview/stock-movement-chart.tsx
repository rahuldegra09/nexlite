
"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

type Movement = {
  month: string;
  stockIn: number;
  stockOut: number;
};

type Props = {
  data?: Movement[];
};

export default function StockMovementChart({ data = [] }: Props) {
  const hasData = data.length > 0;

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-white overflow-hidden h-full">
      <div className="px-5 py-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-bold text-slate-950">
            Stock Movement
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Monthly stock-in and stock-out
          </p>
        </div>

        <select
          aria-label="Stock movement period"
          className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-600 outline-none"
          defaultValue="monthly"
        >
          <option value="monthly">Monthly</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>

      <div className="h-[280px] px-3 pb-3 relative">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e9eaf0"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8991a4", fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#8991a4", fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e9eaf0",
                fontSize: 12,
              }}
            />
            <Bar
              dataKey="stockIn"
              name="Stock In"
              fill="#a78bfa"
              radius={[3, 3, 0, 0]}
              maxBarSize={24}
            />
            <Bar
              dataKey="stockOut"
              name="Stock Out"
              fill="#fb938c"
              radius={[3, 3, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>

        {!hasData && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="rounded-xl bg-white/90 border border-slate-100 px-5 py-4 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No stock movements yet
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Your stock activity will appear here.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-5 px-5 pb-4 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-violet-400" />
          Stock In
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#fb938c]" />
          Stock Out
        </span>
      </div>
    </section>
  );
}
