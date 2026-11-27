import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PrintInvoiceButton from "@/app/admin/(protected)/sales/[id]/print-invoice-button";

function money(value: number) {
  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function InvoiceSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-8 w-48 rounded bg-slate-200" />
      <div className="h-96 rounded-2xl bg-slate-200" />
    </div>
  );
}

async function InvoiceContent({ id }: { id: string }) {
  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      customer: true,
      supplier: true,
      createdBy: true,
      items: {
        include: {
          wireSize: {
            include: {
              configuration: {
                include: {
                  category: {
                    include: {
                      material: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
      stockMovements: {
        include: {
          inventoryUnit: true,
          fromWarehouse: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!sale) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <Link
            href="/admin/sales"
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            ← Back to Sales
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">
            Invoice {sale.invoiceNumber}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Invoice details and stock deduction records
          </p>
        </div>

        <PrintInvoiceButton />
      </div>

      <article
        id="invoice-print"
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 print:border-0 print:p-0 print:shadow-none"
      >
        <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row">
          <div>
            <h2 className="text-2xl font-bold tracking-wide text-slate-900">
              NEXAN
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Wires & Cables
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tax Invoice / Sales Invoice
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {sale.invoiceNumber}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {new Date(sale.saleDate).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        <div className="grid gap-6 border-b border-slate-200 py-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Buyer
            </p>
            <p className="mt-2 font-semibold text-slate-900">
              {sale.customerName}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {sale.customerPhone || "No phone recorded"}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Buyer type: {sale.buyerType.replaceAll("_", " ")}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Invoice information
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Payment status:{" "}
              <strong className="text-slate-900">
                {sale.paymentStatus}
              </strong>
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Payment method: {sale.paymentMethod || "Not specified"}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Created by: {sale.createdBy?.name || "Admin"}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto py-6">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Wire details</th>
                <th className="px-3 py-3 text-right">Quantity</th>
                <th className="px-3 py-3 text-right">Rate / metre</th>
                <th className="px-3 py-3 text-right">Amount</th>
              </tr>
            </thead>

            <tbody>
              {sale.items.map((item, index) => {
                const category = item.wireSize.configuration.category;
                const material = category.material;
                const core = item.wireSize.configuration.coreLabel;

                return (
                  <tr key={item.id} className="border-b border-slate-100">
                    <td className="px-3 py-4">{index + 1}</td>
                    <td className="px-3 py-4">
                      <p className="font-medium text-slate-900">
                        {material.name} · {category.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {core ? `${core} · ` : ""}
                        {item.wireSize.sizeMm.toString()} mm
                      </p>
                    </td>
                    <td className="px-3 py-4 text-right">
                      {Number(item.quantityMeters).toLocaleString("en-IN", {
                        maximumFractionDigits: 3,
                      })}{" "}
                      m
                    </td>
                    <td className="px-3 py-4 text-right">
                      {money(Number(item.unitPrice))}
                    </td>
                    <td className="px-3 py-4 text-right font-medium">
                      {money(Number(item.lineTotal))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="ml-auto max-w-sm space-y-3 border-t border-slate-200 pt-5">
          <div className="flex justify-between text-sm text-slate-500">
            <span>Subtotal</span>
            <span>{money(Number(sale.subtotal))}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-500">
            <span>Discount</span>
            <span>− {money(Number(sale.discount))}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
            <span>Total</span>
            <span>{money(Number(sale.totalAmount))}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-600">
            <span>Amount received</span>
            <span>{money(Number(sale.amountPaid))}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold text-rose-600">
            <span>Balance due</span>
            <span>{money(Number(sale.balanceDue))}</span>
          </div>
        </div>

        {sale.notes && (
          <div className="mt-8 border-t border-slate-200 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Notes
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
              {sale.notes}
            </p>
          </div>
        )}

        <div className="mt-10 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          Thank you for your business.
        </div>
      </article>

      {/* Stock deduction details */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print:hidden">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-semibold text-slate-900">
            Stock deduction history
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Physical inventory units from which this invoice deducted cable.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Unit code</th>
                <th className="px-5 py-3">Movement</th>
                <th className="px-5 py-3">Warehouse</th>
                <th className="px-5 py-3">Quantity deducted</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {sale.stockMovements.map((movement) => (
                <tr key={movement.id} className="border-t border-slate-100">
                  <td className="px-5 py-4 font-medium text-slate-800">
                    {movement.inventoryUnit.unitCode}
                  </td>
                  <td className="px-5 py-4 text-rose-600">
                    {movement.movementType}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {movement.fromWarehouse?.name || "—"}
                  </td>
                  <td className="px-5 py-4 font-medium">
                    {Number(movement.quantityMeters).toLocaleString("en-IN", {
                      maximumFractionDigits: 3,
                    })}{" "}
                    m
                  </td>
                  <td className="px-5 py-4 text-slate-500">
                    {new Date(movement.createdAt).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
              {sale.stockMovements.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    No stock movement records are linked to this invoice.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default async function SaleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense fallback={<InvoiceSkeleton />}>
      <InvoiceContent id={id} />
    </Suspense>
  );
}