
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import InventoryEntryForms from "./inventory-entry-forms";
import StockViews from "./stock-views";

function InventorySkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex items-center justify-between">
        <div className="h-10 w-48 rounded-lg bg-slate-200" />
        <div className="h-11 w-32 rounded-xl bg-slate-200" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-36 rounded-2xl bg-slate-200" />
        ))}
      </div>

      <div className="h-96 rounded-3xl bg-slate-200" />
    </div>
  );
}

async function InventoryContent() {
  const [
    inventoryUnits,
    wireSizes,
    warehouses,
    suppliers,
    saleMovements,
  ] = await Promise.all([
    prisma.inventoryUnit.findMany({
      orderBy: [{ createdAt: "desc" }],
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
        warehouse: true,
        supplier: true,
      },
    }),
    

    prisma.wireSize.findMany({
      orderBy: [
        {
          configuration: {
            category: {
              material: {
                sortOrder: "asc",
              },
            },
          },
        },
        {
          sortOrder: "asc",
        },
      ],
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
    }),

    prisma.warehouse.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
    }),

    prisma.supplier.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
    }),

    // Read the SALE deductions already created by the Sales module.
    // This query does not create any stock movement.
    prisma.stockMovement.findMany({
      where: { movementType: "SALE" },
      orderBy: { createdAt: "desc" },
      include: {
        sale: {
          select: {
            id: true,
            invoiceNumber: true,
            saleDate: true,
            customerName: true,
          },
        },
      },
    }),
  ]);

  const catalogue = wireSizes.map((size) => ({
    id: size.id,
    materialName: size.configuration.category.material.name,
    categoryName: size.configuration.category.name,
    coreLabel: size.configuration.coreLabel,
    sizeMm: size.sizeMm.toString(),
  }));

  const saleDeductionsByUnit = new Map<string, {
    id: string;
    quantityMeters: number;
    createdAt: string;
    saleId: string | null;
    invoiceNumber: string;
    customerName: string;
  }[]>();

  for (const movement of saleMovements) {
    // Keep the sale visible even if an older sale row was saved without its
    // Sale relation. New sales should have saleId and invoiceNumber populated.
    const invoiceNumber = movement.sale?.invoiceNumber ?? movement.referenceNumber;
    if (!invoiceNumber) continue;

    const current = saleDeductionsByUnit.get(movement.inventoryUnitId) ?? [];
    current.push({
      id: movement.id,
      quantityMeters: Number(movement.quantityMeters),
      createdAt: movement.createdAt.toISOString(),
      saleId: movement.sale?.id ?? movement.saleId ?? null,
      invoiceNumber,
      customerName: movement.sale?.customerName ?? "Customer",
    });
    saleDeductionsByUnit.set(movement.inventoryUnitId, current);
  }

  const stockRecords = inventoryUnits.map((unit) => {
    const category = unit.wireSize.configuration.category;

    return {
      id: unit.id,
      unitCode: unit.unitCode,
      unitType: unit.unitType,

      initialMeters: Number(unit.initialLengthMeters),
      remainingMeters: Number(unit.remainingLengthMeters),

      status: unit.status,
      createdAt: unit.createdAt.toISOString(),

      materialName: category.material.name,
      categoryName: category.name,

      coreLabel: unit.wireSize.configuration.coreLabel,
      sizeMm: unit.wireSize.sizeMm.toString(),

      warehouseName: unit.warehouse.name,
      supplierName: unit.supplier?.name ?? null,
      saleDeductions: saleDeductionsByUnit.get(unit.id) ?? [],
    };
  });

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Warehouse Management
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Inventory
          </h1>

          <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
            Monitor cable stock, material-wise quantities, core and size
            variations, and individual stock records.
          </p>
        </div>

        {/* ADD STOCK — TOP RIGHT */}
        <div className="flex shrink-0 items-center gap-3">
          {wireSizes.length > 0 && (
            <InventoryEntryForms
              catalogue={catalogue}
              warehouses={warehouses.map((item) => ({
                id: item.id,
                name: item.name,
                code: item.code,
              }))}
              suppliers={suppliers.map((item) => ({
                id: item.id,
                name: item.name,
              }))}
            />
          )}
        </div>
      </section>

      {wireSizes.length === 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
          No cable sizes found in the catalogue. Please check your Copper
          and Aluminium catalogue data.
        </div>
      )}

      <StockViews
        records={stockRecords}
        catalogue={catalogue}
      />
    </div>
  );
}

export default function InventoryPage() {
  return (
    <Suspense fallback={<InventorySkeleton />}>
      <InventoryContent />
    </Suspense>
  );
}
