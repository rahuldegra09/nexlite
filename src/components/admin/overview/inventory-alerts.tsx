
"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

type Props = {
  inStock?: number;
  lowStock?: number;
  outOfStock?: number;
};

export default function InventoryAlerts({
  inStock,
  lowStock,
  outOfStock,
}: Props) {
  const hasData =
    typeof inStock === "number" &&
    typeof lowStock === "number" &&
    typeof outOfStock === "number";

  const data = hasData
    ? [
        { name: "In Stock", value: inStock },
        { name: "Low Stock", value: lowStock },
        { name: "Out of Stock", value: outOfStock },
      ]
    : [];

  const colors = ["#70c28e", "#fa9189", "#b9b6c9"];

  const summary = [
    { label: "In Stock", value: inStock, color: "bg-[#70c28e]" },
    { label: "Low Stock", value: lowStock, color: "bg-[#fa9189]" },
    { label: "Out of Stock", value: outOfStock, color: "bg-[#b9b6c9]" },
  ];

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-white h-full">
      <div className="px-5 py-5">
        <h2 className="text-[15px] font-bold text-slate-950">
          Inventory Alerts
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Current stock status
        </p>
      </div>

      <div className="relative h-[190px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={57}
              outerRadius={82}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index]} />
              ))}
            </Pie>
            {hasData && <Tooltip />}
          </PieChart>
        </ResponsiveContainer>

        {!hasData && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[130px] h-[130px] rounded-full border-[18px] border-slate-100 flex flex-col items-center justify-center">
              <span className="text-sm font-bold text-slate-700">—</span>
              <span className="text-[10px] text-slate-400">No data</span>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 px-4 pb-5 pt-2">
        {summary.map((item) => (
          <div key={item.label} className="text-center min-w-0">
            <div className="flex justify-center items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${item.color}`} />
              <span className="text-[10px] text-slate-500 truncate">
                {item.label}
              </span>
            </div>
            <p className="text-lg font-bold text-slate-900 mt-1">
              {typeof item.value === "number"
                ? item.value.toLocaleString()
                : "—"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
