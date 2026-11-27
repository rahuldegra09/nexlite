"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { createSale } from "./actions";

type Catalogue = {
  id: string;
  materialId: string;
  materialName: string;
  categoryId: string;
  categoryName: string;
  coreLabel: string | null;
  sizeMm: string;
};

type Customer = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
};

type Supplier = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
};

type Warehouse = {
  id: string;
  name: string;
  code: string;
};

type Availability = {
  wireSizeId: string;
  warehouseId: string;
  metres: number;
};

type SaleRecord = {
  id: string;
  invoiceNumber: string;
  buyerType: string;
  customerName: string;
  supplierName: string | null;
  saleDate: string;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: string;
  itemSummary: string;
  quantityMeters: number;
};

type ProductSale = {
  wireSizeId: string;
  name: string;
  quantityMeters: number;
  revenue: number;
};

type Metrics = {
  totalRevenue: number;
  invoiceCount: number;
  todayRevenue: number;
  todayCount: number;
  monthRevenue: number;
  pendingAmount: number;
  pendingCount: number;
};

type Props = {
  catalogue: Catalogue[];
  customers: Customer[];
  suppliers: Supplier[];
  warehouses: Warehouse[];
  availability: Availability[];
  sales: SaleRecord[];
  productSales: ProductSale[];
  metrics: Metrics;
};

type Line = {
  id: number;
  materialId: string;
  categoryId: string;
  coreLabel: string;
  wireSizeId: string;
  quantityMeters: string;
  unitPrice: string;
};

const input =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-100";

const inr = (value: number) =>
  `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const fmt = (value: number) =>
  value.toLocaleString("en-IN", {
    maximumFractionDigits: 3,
  });

const initialLine = (): Line => ({
  id: Date.now() + Math.random(),
  materialId: "",
  categoryId: "",
  coreLabel: "",
  wireSizeId: "",
  quantityMeters: "",
  unitPrice: "",
});

function StatTile({
  title,
  value,
  hint,
  accent,
  details,
}: {
  title: string;
  value: string;
  hint: string;
  accent: string;
  details: string[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="group relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
    >
      <button
        type="button"
        className="w-full text-left"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <span className={`h-2.5 w-2.5 rounded-full ${accent}`} />
        </div>

        <p className="mt-3 break-words text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          {value}
        </p>

        <p className="mt-2 text-xs text-slate-500">{hint}</p>
        <p className="mt-3 text-[11px] font-semibold text-indigo-600">
          Hover or tap for details ↗
        </p>
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:right-auto sm:w-80">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {title} details
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-400 sm:hidden"
              aria-label="Close details"
            >
              ✕
            </button>
          </div>

          {details.length > 0 ? (
            <ul className="max-h-56 space-y-2 overflow-y-auto">
              {details.slice(0, 12).map((detail, index) => (
                <li
                  key={index}
                  className="border-b border-slate-100 pb-2 text-xs leading-5 text-slate-700"
                >
                  {detail}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">
              No matching sales recorded in the database yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function SalesClient({
  catalogue,
  customers,
  suppliers,
  warehouses,
  availability,
  sales,
  productSales,
  metrics,
}: Props) {
  const [modal, setModal] = useState(false);
  const [buyerType, setBuyerType] = useState<
    "CUSTOMER" | "SUPPLIER" | "WALK_IN"
  >("WALK_IN");

  const [customerMode, setCustomerMode] = useState("walkin");
  const [supplierId, setSupplierId] = useState("");
  const [warehouseId, setWarehouseId] = useState(
    warehouses[0]?.id ?? ""
  );

  const [discount, setDiscount] = useState("0");
  const [amountPaid, setAmountPaid] = useState("0");

  const [lines, setLines] = useState<Line[]>([initialLine()]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const subtotal = lines.reduce((sum, line) => {
    const quantity = Number(line.quantityMeters) || 0;
    const rate = Number(line.unitPrice) || 0;

    return sum + Number((quantity * rate).toFixed(2));
  }, 0);

  const safeDiscount = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal - safeDiscount);
  const paid = Math.max(0, Number(amountPaid) || 0);
  const balance = Math.max(0, total - paid);

  const best = productSales[0];
  const least = productSales.length
    ? productSales[productSales.length - 1]
    : undefined;

  const todaySales = useMemo(() => {
    const today = new Date().toDateString();

    return sales.filter(
      (sale) => new Date(sale.saleDate).toDateString() === today
    );
  }, [sales]);

  const filteredSales = useMemo(() => {
    const query = search.toLowerCase();

    return sales.filter((sale) => {
      const matchesStatus =
        status === "ALL" || sale.paymentStatus === status;

      const matchesSearch = `${sale.invoiceNumber} ${sale.customerName} ${sale.supplierName ?? ""} ${sale.itemSummary}`
        .toLowerCase()
        .includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [sales, search, status]);

  const tileDetails = [
    [
      `Invoices: ${metrics.invoiceCount}`,
      ...sales
        .slice(0, 8)
        .map(
          (sale) =>
            `${sale.invoiceNumber} · ${sale.customerName} · ${inr(sale.totalAmount)}`
        ),
    ],
    best
      ? [
          `${best.name} · ${fmt(best.quantityMeters)} m · ${inr(best.revenue)}`,
        ]
      : [],
    least
      ? [
          `${least.name} · ${fmt(least.quantityMeters)} m · ${inr(least.revenue)}`,
        ]
      : [],
    [
      `Invoices today: ${metrics.todayCount}`,
      ...todaySales
        .slice(0, 8)
        .map(
          (sale) =>
            `${sale.invoiceNumber} · ${sale.customerName} · ${inr(sale.totalAmount)}`
        ),
    ],
    sales
      .filter((sale) => sale.balanceDue > 0)
      .slice(0, 10)
      .map(
        (sale) =>
          `${sale.invoiceNumber} · ${sale.customerName} · Due ${inr(sale.balanceDue)}`
      ),
    sales
      .filter((sale) => {
        const date = new Date(sale.saleDate);
        const now = new Date();

        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      })
      .slice(0, 10)
      .map(
        (sale) =>
          `${sale.invoiceNumber} · ${inr(sale.totalAmount)}`
      ),
  ];

  const itemsJson = JSON.stringify(
    lines.map((line) => ({
      wireSizeId: line.wireSizeId,
      quantityMeters: Number(line.quantityMeters),
      unitPrice: Number(line.unitPrice),
    }))
  );

  const addLine = () => {
    setLines((current) => [...current, initialLine()]);
  };

  const removeLine = (id: number) => {
    setLines((current) =>
      current.length > 1
        ? current.filter((line) => line.id !== id)
        : current
    );
  };

  const updateLine = (
    id: number,
    changes: Partial<Line>
  ) => {
    setLines((current) =>
      current.map((line) =>
        line.id === id ? { ...line, ...changes } : line
      )
    );
  };

  const resetForm = () => {
    setBuyerType("WALK_IN");
    setCustomerMode("walkin");
    setSupplierId("");
    setWarehouseId(warehouses[0]?.id ?? "");
    setDiscount("0");
    setAmountPaid("0");
    setLines([initialLine()]);
  };

  const openModal = () => {
    resetForm();
    setModal(true);
  };

  const selectedCustomerId =
    customerMode !== "new" && customerMode !== "walkin"
      ? customerMode
      : "";

  const lineHasInvalidData = lines.some(
    (line) =>
      !line.wireSizeId ||
      !(Number(line.quantityMeters) > 0) ||
      !(Number(line.unitPrice) >= 0)
  );

  const buyerIsInvalid =
    (buyerType === "CUSTOMER" &&
      customerMode === "walkin") ||
    (buyerType === "SUPPLIER" && !supplierId);

  const canSubmit =
    warehouses.length > 0 &&
    !lineHasInvalidData &&
    !buyerIsInvalid &&
    safeDiscount <= subtotal &&
    paid <= total;

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Business management
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Sales
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage invoices, customer sales, supplier sales and payments.
          </p>
        </div>

        <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
          Live database
        </span>
      </section>

      {/* Dashboard tiles */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatTile
          title="Total Sales"
          value={inr(metrics.totalRevenue)}
          hint={`${metrics.invoiceCount} invoices recorded`}
          accent="bg-indigo-500"
          details={tileDetails[0]}
        />

        <StatTile
          title="Highest Selling Wire"
          value={best ? `${fmt(best.quantityMeters)} m` : "—"}
          hint={best?.name ?? "No sales recorded"}
          accent="bg-emerald-500"
          details={tileDetails[1]}
        />

        <StatTile
          title="Lowest Selling Wire"
          value={least ? `${fmt(least.quantityMeters)} m` : "—"}
          hint={least?.name ?? "No sales recorded"}
          accent="bg-amber-500"
          details={tileDetails[2]}
        />

        <StatTile
          title="Today's Sales"
          value={inr(metrics.todayRevenue)}
          hint={`${metrics.todayCount} invoices today`}
          accent="bg-sky-500"
          details={tileDetails[3]}
        />

        <StatTile
          title="Pending Payments"
          value={inr(metrics.pendingAmount)}
          hint={`${metrics.pendingCount} invoices with balance`}
          accent="bg-rose-500"
          details={tileDetails[4]}
        />

        <StatTile
          title="This Month"
          value={inr(metrics.monthRevenue)}
          hint="Sales value for current month"
          accent="bg-violet-500"
          details={tileDetails[5]}
        />
      </section>

      {/* Sales register */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Sales operations
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">
            Sales register
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create invoices and automatically deduct stock using FIFO.
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
        >
          ＋ Add Sale
        </button>
      </section>

      {/* Sales history */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Sales records
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {sales.length} invoices from the database
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(200px,1fr)_160px]">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search invoice, buyer, wire..."
              className={input}
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className={input}
            >
              <option value="ALL">All payments</option>
              <option value="PAID">Paid</option>
              <option value="PARTIAL">Partially paid</option>
              <option value="UNPAID">Unpaid</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-5 py-3">Buyer</th>
                <th className="px-5 py-3">Buyer type</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Due</th>
                <th className="px-5 py-3">Payment</th>
              </tr>
            </thead>

            <tbody>
              {filteredSales.map((sale) => (
                <tr
                  key={sale.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-5 py-4 font-semibold text-indigo-700">
                    <Link
                      href={`/admin/sales/${sale.id}`}
                      className="hover:underline"
                    >
                      {sale.invoiceNumber}
                    </Link>
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {sale.customerName}
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {sale.buyerType.replaceAll("_", " ")}
                  </td>

                  <td className="max-w-xs truncate px-5 py-4 text-slate-500">
                    {sale.itemSummary}
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {new Date(sale.saleDate).toLocaleDateString("en-IN")}
                  </td>

                  <td className="px-5 py-4 font-medium">
                    {inr(sale.totalAmount)}
                  </td>

                  <td className="px-5 py-4">
                    {inr(sale.balanceDue)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        sale.paymentStatus === "PAID"
                          ? "bg-emerald-50 text-emerald-700"
                          : sale.paymentStatus === "PARTIAL"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {sale.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredSales.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-14 text-center text-sm text-slate-500"
                  >
                    No sales match this search. Add a sale to begin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add sale modal */}
      {modal && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModal(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sale-modal-title"
            className="max-h-[96dvh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-h-[92dvh] sm:max-w-4xl sm:rounded-3xl"
          >
            {/* Modal heading */}
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-4 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  New transaction
                </p>
                <h2
                  id="sale-modal-title"
                  className="mt-1 text-xl font-semibold text-slate-900"
                >
                  Create Sale
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Select a buyer, warehouse and wire items.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModal(false)}
                className="h-9 w-9 rounded-full border border-slate-200 text-xl text-slate-500"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <form action={createSale} className="space-y-6 p-4 sm:p-6">
              {/* Buyer type */}
              <section className="space-y-3">
                <h3 className="font-semibold text-slate-900">
                  Buyer information
                </h3>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    {
                      value: "CUSTOMER",
                      label: "Customer",
                      description: "Existing or new customer",
                    },
                    {
                      value: "SUPPLIER",
                      label: "Supplier",
                      description: "Sale to a registered supplier",
                    },
                    {
                      value: "WALK_IN",
                      label: "Walk-in",
                      description: "Unregistered buyer",
                    },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setBuyerType(
                          option.value as
                            | "CUSTOMER"
                            | "SUPPLIER"
                            | "WALK_IN"
                        );
                        setCustomerMode("walkin");
                        setSupplierId("");
                      }}
                      className={`rounded-xl border p-3 text-left transition ${
                        buyerType === option.value
                          ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <p className="text-sm font-semibold text-slate-800">
                        {option.label}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {option.description}
                      </p>
                    </button>
                  ))}
                </div>

                <input
                  type="hidden"
                  name="buyerType"
                  value={buyerType}
                />

                {buyerType === "CUSTOMER" && (
                  <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                    <label className="block space-y-2 text-sm font-medium text-slate-700">
                      Select customer
                      <select
                        name="customerId"
                        value={selectedCustomerId}
                        onChange={(event) =>
                          setCustomerMode(
                            event.target.value || "walkin"
                          )
                        }
                        className={input}
                      >
                        <option value="">Select existing customer</option>
                        {customers.map((customer) => (
                          <option
                            key={customer.id}
                            value={customer.id}
                          >
                            {customer.name}
                            {customer.phone
                              ? ` · ${customer.phone}`
                              : ""}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-slate-500">
                        Or create a new customer.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setCustomerMode(
                            customerMode === "new" ? "walkin" : "new"
                          )
                        }
                        className="text-xs font-semibold text-indigo-600"
                      >
                        {customerMode === "new"
                          ? "Cancel new customer"
                          : "＋ Add new customer"}
                      </button>
                    </div>

                    {customerMode === "new" && (
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          name="newCustomerName"
                          required
                          placeholder="Customer name"
                          className={input}
                        />
                        <input
                          name="newCustomerPhone"
                          placeholder="Phone"
                          className={input}
                        />
                        <input
                          name="newCustomerEmail"
                          type="email"
                          placeholder="Email"
                          className={input}
                        />
                      </div>
                    )}

                    {customerMode === "walkin" && (
                      <p className="text-xs text-rose-600">
                        Select an existing customer or add a new one to
                        continue.
                      </p>
                    )}
                  </div>
                )}

                {buyerType === "SUPPLIER" && (
                  <label className="block space-y-2 text-sm font-medium text-slate-700">
                    Select supplier
                    <select
                      name="supplierId"
                      required
                      value={supplierId}
                      onChange={(event) =>
                        setSupplierId(event.target.value)
                      }
                      className={input}
                    >
                      <option value="">Select supplier</option>
                      {suppliers.map((supplier) => (
                        <option
                          key={supplier.id}
                          value={supplier.id}
                        >
                          {supplier.name}
                          {supplier.phone
                            ? ` · ${supplier.phone}`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {buyerType === "WALK_IN" && (
                  <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                    This invoice will be recorded under Walk-in Customer.
                  </p>
                )}
              </section>

              {/* Warehouse */}
              <section>
                <label className="block space-y-2 text-sm font-medium text-slate-700">
                  Warehouse
                  <select
                    name="warehouseId"
                    required
                    value={warehouseId}
                    onChange={(event) =>
                      setWarehouseId(event.target.value)
                    }
                    className={input}
                  >
                    <option value="">Select warehouse</option>
                    {warehouses.map((warehouse) => (
                      <option
                        key={warehouse.id}
                        value={warehouse.id}
                      >
                        {warehouse.name} ({warehouse.code})
                      </option>
                    ))}
                  </select>
                </label>
              </section>

              {/* Wire items */}
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Wire items
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Select the catalogue size and enter the quantity.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addLine}
                    className="shrink-0 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    ＋ Add item
                  </button>
                </div>

                {lines.map((line, index) => {
                  const materialRows = [
                    ...new Map(
                      catalogue.map((item) => [
                        item.materialId,
                        item,
                      ])
                    ).values(),
                  ];

                  const categoryRows = [
                    ...new Map(
                      catalogue
                        .filter(
                          (item) =>
                            item.materialId === line.materialId
                        )
                        .map((item) => [
                          item.categoryId,
                          item,
                        ])
                    ).values(),
                  ];

                  const selectedCategoryRows = catalogue.filter(
                    (item) => item.categoryId === line.categoryId
                  );

                  const cores = [
                    ...new Set(
                      selectedCategoryRows
                        .map((item) => item.coreLabel)
                        .filter(
                          (core): core is string => Boolean(core)
                        )
                    ),
                  ];

                  const sizes = selectedCategoryRows.filter(
                    (item) =>
                      cores.length > 0
                        ? item.coreLabel === line.coreLabel
                        : !item.coreLabel
                  );

                  const selectedAvailability =
                    availability.find(
                      (item) =>
                        item.wireSizeId === line.wireSizeId &&
                        item.warehouseId === warehouseId
                    )?.metres ?? 0;

                  const lineTotal =
                    (Number(line.quantityMeters) || 0) *
                    (Number(line.unitPrice) || 0);

                  return (
                    <div
                      key={line.id}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm font-semibold text-slate-800">
                          Item {index + 1}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeLine(line.id)}
                          disabled={lines.length === 1}
                          className="text-xs font-medium text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="space-y-1.5 text-xs font-medium text-slate-600">
                          Material
                          <select
                            value={line.materialId}
                            onChange={(event) =>
                              updateLine(line.id, {
                                materialId: event.target.value,
                                categoryId: "",
                                coreLabel: "",
                                wireSizeId: "",
                              })
                            }
                            className={input}
                          >
                            <option value="">Select material</option>
                            {materialRows.map((item) => (
                              <option
                                key={item.materialId}
                                value={item.materialId}
                              >
                                {item.materialName}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1.5 text-xs font-medium text-slate-600">
                          Category
                          <select
                            value={line.categoryId}
                            disabled={!line.materialId}
                            onChange={(event) =>
                              updateLine(line.id, {
                                categoryId: event.target.value,
                                coreLabel: "",
                                wireSizeId: "",
                              })
                            }
                            className={input}
                          >
                            <option value="">Select category</option>
                            {categoryRows.map((item) => (
                              <option
                                key={item.categoryId}
                                value={item.categoryId}
                              >
                                {item.categoryName}
                              </option>
                            ))}
                          </select>
                        </label>

                        {cores.length > 0 && (
                          <label className="space-y-1.5 text-xs font-medium text-slate-600">
                            Core configuration
                            <select
                              value={line.coreLabel}
                              onChange={(event) =>
                                updateLine(line.id, {
                                  coreLabel: event.target.value,
                                  wireSizeId: "",
                                })
                              }
                              className={input}
                            >
                              <option value="">Select core</option>
                              {cores.map((core) => (
                                <option key={core} value={core}>
                                  {core}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}

                        <label className="space-y-1.5 text-xs font-medium text-slate-600">
                          Size (mm)
                          <select
                            value={line.wireSizeId}
                            disabled={
                              !line.categoryId ||
                              (cores.length > 0 && !line.coreLabel)
                            }
                            onChange={(event) =>
                              updateLine(line.id, {
                                wireSizeId: event.target.value,
                              })
                            }
                            className={input}
                          >
                            <option value="">Select size</option>
                            {sizes.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.sizeMm} mm
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1.5 text-xs font-medium text-slate-600">
                          Quantity (metres)
                          <input
                            type="number"
                            min="0.001"
                            step="0.001"
                            value={line.quantityMeters}
                            onChange={(event) =>
                              updateLine(line.id, {
                                quantityMeters: event.target.value,
                              })
                            }
                            className={input}
                            placeholder="e.g. 45"
                          />
                        </label>

                        <label className="space-y-1.5 text-xs font-medium text-slate-600">
                          Rate per metre (₹)
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.unitPrice}
                            onChange={(event) =>
                              updateLine(line.id, {
                                unitPrice: event.target.value,
                              })
                            }
                            className={input}
                            placeholder="Enter rate"
                          />
                        </label>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                        <span className="text-slate-500">
                          Available in selected warehouse
                        </span>

                        <strong
                          className={
                            selectedAvailability > 0
                              ? "text-emerald-700"
                              : "text-rose-600"
                          }
                        >
                          {fmt(selectedAvailability)} m
                        </strong>

                        <span className="font-semibold text-slate-800">
                          Line total: {inr(lineTotal)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </section>

              <input
                type="hidden"
                name="itemsJson"
                value={itemsJson}
              />

              {/* Payment and discount */}
              <section className="space-y-4">
                <h3 className="font-semibold text-slate-900">
                  Payment details
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700">
                    Discount (₹)
                    <input
                      name="discount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={discount}
                      onChange={(event) =>
                        setDiscount(event.target.value)
                      }
                      className={input}
                    />
                  </label>

                  <label className="space-y-2 text-sm font-medium text-slate-700">
                    Amount received (₹)
                    <input
                      name="amountPaid"
                      type="number"
                      min="0"
                      step="0.01"
                      value={amountPaid}
                      onChange={(event) =>
                        setAmountPaid(event.target.value)
                      }
                      className={input}
                    />
                  </label>

                  <label className="space-y-2 text-sm font-medium text-slate-700">
                    Payment method
                    <select name="paymentMethod" className={input}>
                      <option value="">Select method</option>
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="Bank Transfer">
                        Bank Transfer
                      </option>
                      <option value="Card">Card</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </label>

                  <label className="space-y-2 text-sm font-medium text-slate-700">
                    Notes
                    <textarea
                      name="notes"
                      rows={2}
                      maxLength={1000}
                      className={input}
                      placeholder="Optional invoice notes"
                    />
                  </label>
                </div>
              </section>

              {/* Invoice summary */}
              <section className="rounded-2xl bg-slate-950 p-4 text-white">
                <div className="flex justify-between text-sm text-slate-300">
                  <span>Subtotal</span>
                  <span>{inr(subtotal)}</span>
                </div>

                <div className="mt-2 flex justify-between text-sm text-slate-300">
                  <span>Discount</span>
                  <span>− {inr(safeDiscount)}</span>
                </div>

                <div className="mt-3 flex justify-between border-t border-white/10 pt-3 text-lg font-semibold">
                  <span>Grand total</span>
                  <span>{inr(total)}</span>
                </div>

                <div className="mt-2 flex justify-between text-sm text-slate-300">
                  <span>Amount received</span>
                  <span>{inr(paid)}</span>
                </div>

                <div className="mt-2 flex justify-between text-sm font-semibold text-amber-300">
                  <span>Balance due</span>
                  <span>{inr(balance)}</span>
                </div>
              </section>

              {warehouses.length === 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  Create an active warehouse before recording sales.
                </p>
              )}

              {catalogue.length === 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  No wire catalogue sizes are available. Add catalogue
                  sizes before recording a sale.
                </p>
              )}

              {buyerType === "SUPPLIER" && suppliers.length === 0 && (
                <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  No active suppliers are available.
                </p>
              )}

              {/* Actions */}
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    !canSubmit ||
                    catalogue.length === 0 ||
                    (buyerType === "SUPPLIER" && suppliers.length === 0)
                  }
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Create invoice & deduct stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}