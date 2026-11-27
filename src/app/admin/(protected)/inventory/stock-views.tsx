
"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type StockRow = {
  id: string;
  unitCode: string;
  unitType: string;
  initialMeters: number;
  remainingMeters: number;
  status: string;
  createdAt: string;
  materialName: string;
  categoryName: string;
  coreLabel: string | null;
  sizeMm: string;
  warehouseName: string;
  supplierName: string | null;
  saleDeductions: {
    id: string;
    quantityMeters: number;
    createdAt: string;
    saleId: string | null;
    invoiceNumber: string;
    customerName: string;
  }[];
};

type CatalogueRow = {
  id: string;
  materialName: string;
  categoryName: string;
  coreLabel: string | null;
  sizeMm: string;
};

type Variety = {
  material: string;
  category: string;
  core: string | null;
  size: string;
  total: number;
  units: number;
  records: StockRow[];
};

const LOW_STOCK_METERS = 90;
const HIGH_STOCK_METERS = 450;

const fmt = (n: number) =>
  `${n.toLocaleString("en-IN", {
    maximumFractionDigits: 3,
  })} m`;

const keyOf = (
  material: string,
  category: string,
  core: string | null,
  size: string
) => `${material}::${category}::${core ?? ""}::${size}`;

function stockStatus(meters: number) {
  if (meters <= 0) return "OUT";
  if (meters <= LOW_STOCK_METERS) return "LOW";
  if (meters >= HIGH_STOCK_METERS) return "HIGH";
  return "NORMAL";
}

function statusLabel(status: string) {
  switch (status) {
    case "LOW":
      return "Low stock";
    case "HIGH":
      return "High stock";
    case "OUT":
      return "Out of stock";
    default:
      return "In stock";
  }
}

function statusClasses(status: string) {
  switch (status) {
    case "LOW":
      return {
        tile: "border-rose-200 bg-rose-50",
        value: "text-rose-800",
        badge: "bg-rose-100 text-rose-700",
        dot: "bg-rose-500",
      };
    case "HIGH":
      return {
        tile: "border-emerald-200 bg-emerald-50",
        value: "text-emerald-800",
        badge: "bg-emerald-100 text-emerald-700",
        dot: "bg-emerald-500",
      };
    case "OUT":
      return {
        tile: "border-slate-200 bg-slate-100",
        value: "text-slate-700",
        badge: "bg-slate-200 text-slate-600",
        dot: "bg-slate-400",
      };
    default:
      return {
        tile: "border-sky-200 bg-sky-50",
        value: "text-sky-800",
        badge: "bg-sky-100 text-sky-700",
        dot: "bg-sky-500",
      };
  }
}

export default function StockViews({
  records,
  catalogue,
}: {
  records: StockRow[];
  catalogue: CatalogueRow[];
}) {
  const [expandedMaterials, setExpandedMaterials] = useState<string[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [expandedRecords, setExpandedRecords] = useState<string[]>([]);

  const [searchQuery, setSearchQuery] = useState("");

  // Hover works on desktop; clicking opens the same details on touch screens.
  const [activeSummary, setActiveSummary] = useState<string | null>(null);

  const toggle = (
    key: string,
    current: string[],
    setter: (value: string[]) => void
  ) => {
    setter(
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    );
  };

  // Build all catalogue varieties, including varieties with zero stock.
  const stock = useMemo(() => {
    const map = new Map<string, Variety>();

    for (const item of catalogue) {
      const key = keyOf(
        item.materialName,
        item.categoryName,
        item.coreLabel,
        item.sizeMm
      );

      if (!map.has(key)) {
        map.set(key, {
          material: item.materialName,
          category: item.categoryName,
          core: item.coreLabel,
          size: item.sizeMm,
          total: 0,
          units: 0,
          records: [],
        });
      }
    }

    for (const row of records) {
      if (row.status !== "ACTIVE" || row.remainingMeters <= 0) continue;

      const key = keyOf(
        row.materialName,
        row.categoryName,
        row.coreLabel,
        row.sizeMm
      );

      const item = map.get(key);

      if (item) {
        item.total += row.remainingMeters;
        item.units += 1;
        item.records.push(row);
      }
    }

    return [...map.values()].sort(
      (a, b) =>
        a.material.localeCompare(b.material) ||
        a.category.localeCompare(b.category) ||
        (a.core ?? "").localeCompare(b.core ?? "") ||
        Number(a.size) - Number(b.size)
    );
  }, [records, catalogue]);

  // Summary calculations use the complete inventory, not search results.
  const totalMeters = stock.reduce((sum, item) => sum + item.total, 0);

  const lowItems = stock.filter(
    (item) => stockStatus(item.total) === "LOW"
  );

  const highItems = stock.filter(
    (item) => stockStatus(item.total) === "HIGH"
  );

  const outItems = stock.filter(
    (item) => stockStatus(item.total) === "OUT"
  );

  const activeRecords = records.filter(
    (item) => item.status === "ACTIVE" && item.remainingMeters > 0
  );

  const lowMeters = lowItems.reduce((sum, item) => sum + item.total, 0);
  const highMeters = highItems.reduce((sum, item) => sum + item.total, 0);

  const summaryDetails: Record<
    string,
    { title: string; subtitle: string; items: Variety[] }
  > = {
    total: {
      title: "Total stock breakdown",
      subtitle: `${stock.length} catalogue varieties`,
      items: stock.filter((item) => item.total > 0),
    },
    varieties: {
      title: "Cable varieties",
      subtitle: "All catalogue core and size combinations",
      items: stock,
    },
    low: {
      title: "Low-stock varieties",
      subtitle: `${fmt(lowMeters)} remaining across these varieties`,
      items: lowItems,
    },
    high: {
      title: "High-stock varieties",
      subtitle: `${fmt(highMeters)} available across these varieties`,
      items: highItems,
    },
    out: {
      title: "Out-of-stock varieties",
      subtitle: "These catalogue sizes currently have no stock",
      items: outItems,
    },
    active: {
      title: "Active inventory units",
      subtitle: `${activeRecords.length} individual units with remaining cable`,
      items: stock.filter((item) => item.units > 0),
    },
  };

  const search = searchQuery.trim().toLowerCase();

  // Search material, category, core, size, supplier, warehouse and unit code.
  const filteredStock = useMemo(() => {
    if (!search) return stock;

    return stock.filter((item) => {
      const values = [
        item.material,
        item.category,
        item.core ?? "",
        item.size,
        `${item.size} mm`,
        `${item.core ?? ""} ${item.size} mm`,
        ...item.records.flatMap((record) => [
          record.unitCode,
          record.unitType,
          record.warehouseName,
          record.supplierName ?? "",
          record.status,
        ]),
      ];

      return values.some((value) =>
        value.toLowerCase().includes(search)
      );
    });
  }, [stock, search]);

  // Group filtered varieties by material.
  const materials = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        total: number;
        units: number;
        variations: Variety[];
        categories: string[];
      }
    >();

    for (const item of filteredStock) {
      if (!map.has(item.material)) {
        map.set(item.material, {
          name: item.material,
          total: 0,
          units: 0,
          variations: [],
          categories: [],
        });
      }

      const material = map.get(item.material)!;

      material.total += item.total;
      material.units += item.units;
      material.variations.push(item);

      if (!material.categories.includes(item.category)) {
        material.categories.push(item.category);
      }
    }

    return [...map.values()];
  }, [filteredStock]);

  // Reusable interactive summary tile.
  const SummaryTile = ({
    id,
    title,
    value,
    subtitle,
    colour,
    details,
    icon,
  }: {
    id: string;
    title: string;
    value: string;
    subtitle: string;
    colour: string;
    details: Variety[];
    icon: string;
  }) => {
    const open = activeSummary === id;

    return (
      <div
        className="group relative min-w-0"
        onMouseEnter={() => setActiveSummary(id)}
        onMouseLeave={() =>
          setActiveSummary((current) =>
            current === id ? null : current
          )
        }
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={`${title}. Show details`}
          onFocus={() => setActiveSummary(id)}
          onBlur={(event) => {
            if (!event.currentTarget.parentElement?.contains(
              event.relatedTarget as Node | null
            )) {
              setActiveSummary(null);
            }
          }}
          onClick={() =>
            setActiveSummary((current) => current === id ? null : id)
          }
          className={`flex h-full  w-full flex-col rounded-2xl border p-4 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 ${colour}`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold opacity-80">
              {title}
            </span>
            <span className="text-lg opacity-70">{icon}</span>
          </div>

          <p className=" break-words text-2xl font-extrabold tabular-nums sm:text-3xl">
            {value}
          </p>

          <p className=" pt-2 text-[11px] opacity-75">
            {subtitle}
          </p>
        </button>

        {/* Hover/focus/tap detail panel */}
        <div
          className={`absolute left-0 right-0 top-[calc(100%+8px)] z-40 transition-all duration-200 ${
            open
              ? "visible translate-y-0 opacity-100"
              : "invisible translate-y-2 opacity-0"
          }`}
        >
          <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-2xl sm:min-w-64">
            <div className="border-b border-slate-100 pb-2">
              <p className="text-sm font-bold text-slate-900">
                {summaryDetails[id].title}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {summaryDetails[id].subtitle}
              </p>
            </div>

            {details.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">
                No varieties in this category.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {details.slice(0, 30).map((item) => {
                  const status = stockStatus(item.total);
                  const style = statusClasses(status);

                  return (
                    <div
                      key={keyOf(
                        item.material,
                        item.category,
                        item.core,
                        item.size
                      )}
                      className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-800">
                          {item.material} · {item.category}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-slate-500">
                          {item.core ? `${item.core} · ` : ""}
                          {item.size} mm
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xs font-bold tabular-nums text-slate-900">
                          {fmt(item.total)}
                        </p>
                        <span
                          className={`text-[9px] font-semibold ${style.value}`}
                        >
                          {statusLabel(status)}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {details.length > 30 && (
                  <p className="pt-1 text-center text-[10px] text-slate-500">
                    And {details.length - 30} more varieties
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">

      {/* TOP SUMMARY — ALL TILES OUTSIDE TOTAL STOCK */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Inventory Summary
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Hover over a tile or tap it to inspect the stock details.
            </p>
          </div>

          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            Live stock
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <SummaryTile
            id="total"
            title="Total available stock"
            value={fmt(totalMeters)}
            subtitle="Remaining cable length"
            icon="◉"
            colour="border-indigo-200 bg-indigo-50 text-indigo-950"
            details={summaryDetails.total.items}
          />

          <SummaryTile
            id="varieties"
            title="Cable varieties"
            value={String(stock.length)}
            subtitle="All catalogue combinations"
            icon="▦"
            colour="border-slate-200 bg-white text-slate-900"
            details={summaryDetails.varieties.items}
          />

          <SummaryTile
            id="low"
            title="Low stock"
            value={String(lowItems.length)}
            subtitle={`< ${LOW_STOCK_METERS} m per variety`}
            icon="↓"
            colour="border-rose-200 bg-rose-50 text-rose-900"
            details={summaryDetails.low.items}
          />

          <SummaryTile
            id="high"
            title="High stock"
            value={String(highItems.length)}
            subtitle={`> ${HIGH_STOCK_METERS}+ m per variety`}
            icon="↑"
            colour="border-emerald-200 bg-emerald-50 text-emerald-900"
            details={summaryDetails.high.items}
          />

          <SummaryTile
            id="out"
            title="Out of stock"
            value={String(outItems.length)}
            subtitle="Zero available metres"
            icon="!"
            colour="border-slate-300 bg-slate-100 text-slate-800"
            details={summaryDetails.out.items}
            
          />

          <SummaryTile
            id="active"
            title="Active stock units"
            value={activeRecords.length.toLocaleString("en-IN")}
            subtitle="Units with cable remaining"
            icon="✓"
            colour="border-sky-200 bg-sky-50 text-sky-950"
            details={summaryDetails.active.items}
          />
        </div>
      </section>

      {/* TOTAL STOCK — MATERIAL HIERARCHY ONLY */}
      <section className="overflow-visible rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-indigo-600">
            Material-wise breakdown
          </p>

          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Total Stock
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Open a material, then a cable category to see every core and size.
          </p>

          {/* SEARCH */}
          <div className="relative mt-5">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search material, category, core, size, supplier, warehouse or unit code..."
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-16 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-200"
              >
                Clear
              </button>
            )}
          </div>

          {search && (
            <p className="mt-2 text-xs text-slate-500">
              {filteredStock.length} matching varieties. Summary tiles above
              continue to show the full inventory.
            </p>
          )}
        </div>

        {materials.length === 0 ? (
          <div className="border-t border-slate-100 p-10 text-center">
            <p className="font-semibold text-slate-800">
              No matching cable varieties found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try another material, category, core or size.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="mt-3 text-sm font-semibold text-indigo-600"
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="space-y-3 border-t border-slate-100 p-4 sm:p-5">
            {materials.map((material) => {
              const materialOpen =
                expandedMaterials.includes(material.name) || Boolean(search);

              const categories = [
                ...new Set(material.variations.map((item) => item.category)),
              ];

              return (
                <div
                  key={material.name}
                  className="overflow-hidden rounded-2xl border border-slate-200"
                >
                  {/* MATERIAL */}
                  <button
                    type="button"
                    onClick={() =>
                      toggle(
                        material.name,
                        expandedMaterials,
                        setExpandedMaterials
                      )
                    }
                    aria-expanded={materialOpen}
                    className="flex w-full flex-col gap-3 bg-gradient-to-r from-slate-50 to-white p-4 text-left transition hover:from-indigo-50 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-bold ${
                          material.name.toLowerCase().includes("copper")
                            ? "bg-amber-100 text-amber-800"
                            : "bg-sky-100 text-sky-800"
                        }`}
                      >
                        {material.name.toLowerCase().includes("copper")
                          ? "Cu"
                          : "Al"}
                      </span>

                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-900">
                          {material.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {categories.length} categories ·{" "}
                          {material.variations.length} size varieties ·{" "}
                          {material.units} active units
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-right">
                        <p className="text-xl font-bold tabular-nums text-slate-900">
                          {fmt(material.total)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Available metres
                        </p>
                      </div>

                      <span
                        className={`text-slate-400 transition-transform ${
                          materialOpen ? "rotate-180" : ""
                        }`}
                      >
                        ⌄
                      </span>
                    </div>
                  </button>

                  {materialOpen && (
                    <div className="space-y-3 border-t border-slate-100 bg-slate-50/70 p-3 sm:p-4">
                      {categories.map((category) => {
                        const categoryKey = `${material.name}::${category}`;
                        const categoryOpen =
                          expandedCategories.includes(categoryKey) ||
                          Boolean(search);

                        const varieties = material.variations.filter(
                          (item) => item.category === category
                        );

                        const categoryTotal = varieties.reduce(
                          (sum, item) => sum + item.total,
                          0
                        );

                        return (
                          <div
                            key={categoryKey}
                            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                          >
                            {/* CATEGORY */}
                            <button
                              type="button"
                              onClick={() =>
                                toggle(
                                  categoryKey,
                                  expandedCategories,
                                  setExpandedCategories
                                )
                              }
                              aria-expanded={categoryOpen}
                              className="flex w-full items-center justify-between gap-3 p-3 text-left transition hover:bg-slate-50 sm:p-4"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {category}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  {varieties.length} core / size varieties
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-3">
                                <span className="text-sm font-bold tabular-nums text-slate-800">
                                  {fmt(categoryTotal)}
                                </span>
                                <span
                                  className={`text-slate-400 transition-transform ${
                                    categoryOpen ? "rotate-180" : ""
                                  }`}
                                >
                                  ⌄
                                </span>
                              </div>
                            </button>

                            {/* SIZE TILES */}
                            {categoryOpen && (
                              <div className="grid grid-cols-1 gap-3 border-t border-slate-100 bg-slate-50/70 p-3 sm:grid-cols-2 xl:grid-cols-3">
                                {varieties.map((item) => {
                                  const status = stockStatus(item.total);
                                  const style = statusClasses(status);

                                  return (
                                    <div
                                      key={`${item.core}-${item.size}`}
                                      className={`rounded-xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md ${style.tile}`}
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <p className="text-sm font-bold text-slate-900">
                                            {item.core
                                              ? `${item.core} · `
                                              : ""}
                                            {item.size} mm
                                          </p>
                                          <p className="mt-1 text-[11px] text-slate-500">
                                            {item.units} active units
                                          </p>
                                        </div>

                                        <span
                                          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${style.badge}`}
                                        >
                                          {statusLabel(status)}
                                        </span>
                                      </div>

                                      <p
                                        className={`mt-4 text-2xl font-extrabold tabular-nums ${style.value}`}
                                      >
                                        {fmt(item.total)}
                                      </p>

                                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/80">
                                        <div
                                          className={`h-full rounded-full ${
                                            status === "LOW"
                                              ? "bg-rose-500"
                                              : status === "HIGH"
                                                ? "bg-emerald-500"
                                                : status === "OUT"
                                                  ? "bg-slate-400"
                                                  : "bg-sky-500"
                                          }`}
                                          style={{
                                            width: `${Math.min(
                                              100,
                                              (item.total / HIGH_STOCK_METERS) *
                                                100
                                            )}%`,
                                          }}
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* INVENTORY RECORDS — COLLAPSED BY DEFAULT */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          onClick={() => setRecordsOpen((value) => !value)}
          aria-expanded={recordsOpen}
          className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-slate-50 sm:p-6"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-slate-500">
              Detailed traceability
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Inventory Records
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Individual box and loose-stock records, supplier, warehouse
              and remaining length.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {records.length} records
            </span>
            <span
              className={`text-xl text-slate-400 transition-transform ${
                recordsOpen ? "rotate-180" : ""
              }`}
            >
              ⌄
            </span>
          </div>
        </button>

        {recordsOpen && (
          <div className="border-t border-slate-100">
            {records.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                No inventory records yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {records.map((row) => {
                  const open = expandedRecords.includes(row.id);

                  return (
                    <div key={row.id}>
                      <button
                        type="button"
                        onClick={() =>
                          toggle(
                            row.id,
                            expandedRecords,
                            setExpandedRecords
                          )
                        }
                        aria-expanded={open}
                        className="grid w-full grid-cols-1 gap-2 px-4 py-4 text-left transition hover:bg-slate-50 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_auto_auto] sm:items-center sm:gap-4 sm:px-6"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {row.unitCode}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {row.materialName} · {row.categoryName} ·{" "}
                            {row.coreLabel ? `${row.coreLabel} · ` : ""}
                            {row.sizeMm} mm
                          </p>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="rounded-full bg-slate-100 px-2.5 py-1">
                            {row.unitType}
                          </span>
                          <span>{row.warehouseName}</span>
                        </div>

                        <div className="text-sm font-bold tabular-nums text-slate-900">
                          {fmt(row.remainingMeters)}
                        </div>

                        <span
                          className={`text-slate-400 transition-transform ${
                            open ? "rotate-180" : ""
                          }`}
                        >
                          ⌄
                        </span>
                      </button>

                      {open && (
                        <div className="grid gap-3 bg-slate-50 px-4 pb-4 pt-1 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                          <div>
                            <p className="text-xs text-slate-500">
                              Initial length
                            </p>
                            <p className="mt-1 font-semibold text-slate-800">
                              {fmt(row.initialMeters)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Remaining length
                            </p>
                            <p className="mt-1 font-semibold text-slate-800">
                              {fmt(row.remainingMeters)}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Supplier
                            </p>
                            <p className="mt-1 font-semibold text-slate-800">
                              {row.supplierName || "Not specified"}
                            </p>
                          </div>

                          <div>
                            <p className="text-xs text-slate-500">
                              Status
                            </p>
                            <p
                              className={`mt-1 font-semibold ${
                                row.status === "ACTIVE"
                                  ? "text-emerald-700"
                                  : "text-slate-500"
                              }`}
                            >
                              {row.status}
                            </p>
                          </div>

                          {row.saleDeductions.length > 0 && (
                            <div className="sm:col-span-2 lg:col-span-4">
                              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-rose-700">
                                Sales deducted from this stock
                              </p>
                              <div className="space-y-2">
                                {row.saleDeductions.map((sale) => (
                                  <div
                                    key={sale.id}
                                    className="flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                                  >
                                    <div className="min-w-0">
                                      <p className="text-sm font-semibold text-rose-800">
                                        − {fmt(sale.quantityMeters)} sold
                                      </p>
                                      <p className="mt-0.5 text-xs text-rose-700">
                                        {sale.customerName} · {new Date(sale.createdAt).toLocaleString("en-IN")}
                                      </p>
                                    </div>
                                    {sale.saleId ? (
                                      <Link
                                        href={`/admin/sales/${sale.saleId}`}
                                        className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-rose-700 underline decoration-rose-300 underline-offset-4 hover:text-rose-900"
                                      >
                                        Bill {sale.invoiceNumber}
                                      </Link>
                                    ) : (
                                      <span className="inline-flex shrink-0 items-center text-sm font-semibold text-rose-700">
                                        Bill {sale.invoiceNumber}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
