 "use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { manufactureStock, receiveStock } from "./actions";

type CatalogueSize = {
  id: string;
  materialName: string;
  categoryName: string;
  coreLabel: string | null;
  sizeMm: string;
};

type WarehouseOption = { id: string; name: string; code: string };
type SupplierOption = { id: string; name: string };

type Props = {
  catalogue: CatalogueSize[];
  warehouses: WarehouseOption[];
  suppliers: SupplierOption[];
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export default function InventoryEntryForms({ catalogue, warehouses, suppliers }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const [entryMode, setEntryMode] = useState<"manufacture" | "receive">("manufacture");
  const [material, setMaterial] = useState("");
  const [category, setCategory] = useState("");
  const [core, setCore] = useState("");
  const [sizeId, setSizeId] = useState("");
  const [quantityMode, setQuantityMode] = useState<"boxes" | "loose">("boxes");
  const [boxCount, setBoxCount] = useState("1");
  const [looseMeters, setLooseMeters] = useState("");
  const [supplierId, setSupplierId] = useState("");

  const materials = useMemo(
    () => [...new Set(catalogue.map((item) => item.materialName))],
    [catalogue]
  );

  const categories = useMemo(
    () => [...new Set(catalogue.filter((item) => item.materialName === material).map((item) => item.categoryName))],
    [catalogue, material]
  );

  const categoryRows = useMemo(
    () => catalogue.filter((item) => item.materialName === material && item.categoryName === category),
    [catalogue, material, category]
  );

  const cores = useMemo(
    () => [...new Set(categoryRows.map((item) => item.coreLabel).filter((value): value is string => Boolean(value)))],
    [categoryRows]
  );

  const requiresCore = cores.length > 0;

  const availableSizes = useMemo(
    () => categoryRows.filter((item) => requiresCore ? item.coreLabel === core : !item.coreLabel),
    [categoryRows, requiresCore, core]
  );

  const selectedSize = availableSizes.find((item) => item.id === sizeId);
  const boxes = quantityMode === "boxes" ? Math.max(0, Number(boxCount) || 0) : 0;
  const metres = quantityMode === "boxes" ? boxes * 90 : Math.max(0, Number(looseMeters) || 0);
  const quantityValid =
    quantityMode === "boxes"
      ? Number.isInteger(boxes) && boxes > 0 && boxes <= 500
      : Number.isFinite(metres) && metres > 0;

  function resetAfterMaterial(value: string) {
    setMaterial(value);
    setCategory("");
    setCore("");
    setSizeId("");
  }

  function resetAfterCategory(value: string) {
    setCategory(value);
    setCore("");
    setSizeId("");
  }

  function resetAfterCore(value: string) {
    setCore(value);
    setSizeId("");
  }

  const activeAction = entryMode === "manufacture" ? manufactureStock : receiveStock;

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Stock operations</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">Inventory stock</h2>
          <p className="mt-1 text-sm text-slate-500">Manufacture stock or receive stock from suppliers.</p>
        </div>
        <button type="button" onClick={() => setIsOpen(true)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100 sm:w-auto">
          <span className="text-lg leading-none">+</span> Add Stock
        </button>
      </section>

      {isOpen && (
        <div className="inventory-modal-overlay fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsOpen(false); }}>
          <div ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="inventory-modal-title" className="inventory-modal-panel flex max-h-[96dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-h-[92dvh] sm:max-w-3xl sm:rounded-3xl lg:max-w-4xl">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Stock operations</p>
                <h2 id="inventory-modal-title" className="mt-1 text-xl font-semibold text-slate-900">Stock movement</h2>
                <p className="mt-1 text-sm text-slate-500">Choose the cable, warehouse and quantity for this stock movement.</p>
              </div>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Close add stock dialog" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-2xl leading-none text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">×</button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 sm:w-auto">
            <button type="button" onClick={() => setEntryMode("manufacture")} className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition sm:flex-none ${entryMode === "manufacture" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"}`}>
              Manufacture
            </button>
            <button type="button" onClick={() => setEntryMode("receive")} className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition sm:flex-none ${entryMode === "receive" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"}`}>
              Supplier receipt
            </button>
          </div>
          <span className="text-xs text-slate-500">Required fields are marked by the browser</span>
        </div>

      <form action={activeAction} className="space-y-6 px-4 py-5 sm:px-6 sm:py-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="1. Category / Material">
            <select className={inputClass} value={material} required onChange={(event) => resetAfterMaterial(event.target.value)}>
              <option value="">Select Copper or Aluminium</option>
              {materials.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </Field>

          <Field label="2. Wire / Cable type">
            <select className={inputClass} value={category} required disabled={!material} onChange={(event) => resetAfterCategory(event.target.value)}>
              <option value="">Select cable type</option>
              {categories.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </Field>

          {requiresCore && (
            <Field label="3. Core">
              <select className={inputClass} value={core} required disabled={!category} onChange={(event) => resetAfterCore(event.target.value)}>
                <option value="">Select core</option>
                {cores.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </Field>
          )}

          <Field label={`${requiresCore ? "4" : "3"}. Size (mm)`}>
            <select className={inputClass} value={sizeId} required disabled={!category || (requiresCore && !core)} onChange={(event) => setSizeId(event.target.value)}>
              <option value="">Select size</option>
              {availableSizes.map((item) => (
                <option key={item.id} value={item.id}>{item.sizeMm} mm</option>
              ))}
            </select>
          </Field>
        </div>

        <input type="hidden" name="wireSizeId" value={sizeId} />

        {selectedSize && (
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">Selected product</p>
            <p className="mt-1 font-semibold text-slate-900">
              {selectedSize.materialName} <span className="text-slate-400">/</span> {selectedSize.categoryName}
              {selectedSize.coreLabel ? ` / ${selectedSize.coreLabel}` : ""}
              {" / "}{selectedSize.sizeMm} mm
            </p>
          </div>
        )}

        <div className="border-t border-slate-100 pt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-900">Stock quantity</h3>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">1 box = 90 metres</span>
          </div>

          <div className="mb-4 inline-flex rounded-xl bg-slate-100 p-1">
            <button type="button" onClick={() => setQuantityMode("boxes")} className={`rounded-lg px-4 py-2 text-sm font-medium ${quantityMode === "boxes" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"}`}>Boxes</button>
            <button type="button" onClick={() => setQuantityMode("loose")} className={`rounded-lg px-4 py-2 text-sm font-medium ${quantityMode === "loose" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600"}`}>Loose metres</button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {quantityMode === "boxes" ? (
              <Field label="Number of boxes">
                <input className={inputClass} name="boxCount" type="number" min="1" max="500" step="1" required value={boxCount} onChange={(event) => setBoxCount(event.target.value)} />
              </Field>
            ) : (
              <Field label="Loose quantity (metres)">
                <input className={inputClass} name="looseMeters" type="number" min="0.001" step="0.001" required value={looseMeters} onChange={(event) => setLooseMeters(event.target.value)} placeholder="Enter metres" />
              </Field>
            )}

            <Field label="Warehouse">
              <select className={inputClass} name="warehouseId" required defaultValue="">
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.name} ({warehouse.code})</option>)}
              </select>
            </Field>

            {entryMode === "receive" && (
              <Field label="Supplier (optional)">
                <select className={inputClass} name="supplierId" value={supplierId} onChange={(event) => setSupplierId(event.target.value)}>
                  <option value="">No supplier selected</option>
                  {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
                </select>
              </Field>
            )}
          </div>

          {quantityMode === "boxes" && <input type="hidden" name="quantityMode" value="boxes" />}
          {quantityMode === "loose" && <input type="hidden" name="quantityMode" value="loose" />}

          <div className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-white bg-slate-900`}>
            <div>
              <p className="text-sm text-slate-300">Total quantity being added</p>
              <p className="mt-1 text-xs text-slate-400">
                {quantityMode === "boxes" ? `${boxes || 0} box(es) × 90 metres` : "Loose cable length"}
              </p>
            </div>
            <p className="text-2xl font-bold tabular-nums">{metres.toLocaleString("en-IN", { maximumFractionDigits: 3 })} <span className="text-base font-medium text-slate-300">m</span></p>
          </div>
        </div>

        <Field label="Notes (optional)">
          <textarea className={inputClass} name="notes" rows={3} maxLength={1000} placeholder={entryMode === "manufacture" ? "Batch number, production date or manufacturing notes..." : "Invoice number, supplier reference or receipt notes..."} />
        </Field>

        {warehouses.length === 0 && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Create an active warehouse before adding stock.</p>}

        <div className="flex justify-end">
          <button type="submit" disabled={!selectedSize || !quantityValid || warehouses.length === 0} className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40">
            {entryMode === "manufacture" ? "Add Manufactured Stock" : "Receive Supplier Stock"}
          </button>
        </div>
      </form>
            </div>
            <style jsx global>{`
              @keyframes inventoryOverlayIn { from { opacity: 0; } to { opacity: 1; } }
              @keyframes inventoryPanelIn { from { opacity: 0; transform: translateY(24px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
              .inventory-modal-overlay { animation: inventoryOverlayIn 180ms ease-out both; }
              .inventory-modal-panel { animation: inventoryPanelIn 240ms cubic-bezier(.16,1,.3,1) both; }
              @media (prefers-reduced-motion: reduce) { .inventory-modal-overlay, .inventory-modal-panel { animation: none; } }
            `}</style>
          </div>
        </div>
      )}
    </>
  );
}
