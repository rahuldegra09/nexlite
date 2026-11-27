import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import SalesClient from "./sales-client";

function SalesSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-48 rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl bg-slate-200" />
        ))}
      </div>
      <div className="h-96 rounded-2xl bg-slate-200" />
    </div>
  );
}

async function SalesContent() {
  const [
    wireSizes,
    customers,
    suppliers,
    warehouses,
    inventoryUnits,
    saleRows,
  ] = await Promise.all([
    prisma.wireSize.findMany({
      orderBy: [
        {
          configuration: {
            category: {
              material: { sortOrder: "asc" },
            },
          },
        },
        { sortOrder: "asc" },
      ],
      include: {
        configuration: {
          include: {
            category: {
              include: { material: true },
            },
          },
        },
      },
    }),

    prisma.customer.findMany({
      orderBy: { name: "asc" },
    }),

    prisma.supplier.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
    }),

    prisma.warehouse.findMany({
      where: { status: "ACTIVE" },
      orderBy: { name: "asc" },
    }),

    prisma.inventoryUnit.findMany({
      where: {
        status: "ACTIVE",
        remainingLengthMeters: { gt: 0 },
      },
      select: {
        wireSizeId: true,
        warehouseId: true,
        remainingLengthMeters: true,
      },
    }),

    prisma.sale.findMany({
      orderBy: { saleDate: "desc" },
      include: {
        supplier: true,
        items: {
          include: {
            wireSize: {
              include: {
                configuration: {
                  include: {
                    category: {
                      include: { material: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
  ]);

  const catalogue = wireSizes.map((size) => {
    const category = size.configuration.category;
    const material = category.material;

    return {
      id: size.id,
      materialId: material.id,
      materialName: material.name,
      categoryId: category.id,
      categoryName: category.name,
      coreLabel: size.configuration.coreLabel,
      sizeMm: size.sizeMm.toString(),
    };
  });

  const availabilityMap = new Map<string, number>();

  for (const unit of inventoryUnits) {
    const key = `${unit.wireSizeId}:${unit.warehouseId}`;
    availabilityMap.set(
      key,
      (availabilityMap.get(key) ?? 0) +
        Number(unit.remainingLengthMeters)
    );
  }

  const availability = [...availabilityMap.entries()].map(
    ([key, metres]) => {
      const [wireSizeId, warehouseId] = key.split(":");

      return { wireSizeId, warehouseId, metres };
    }
  );

  const sales = saleRows.map((sale) => {
    const itemSummary = sale.items
      .map((item) => {
        const category = item.wireSize.configuration.category;
        const core = item.wireSize.configuration.coreLabel
          ? ` · ${item.wireSize.configuration.coreLabel}`
          : "";

        return `${category.material.name} / ${category.name}${core} / ${item.wireSize.sizeMm.toString()} mm`;
      })
      .join("; ");

    const quantityMeters = sale.items.reduce(
      (sum, item) => sum + Number(item.quantityMeters),
      0
    );

    return {
      id: sale.id,
      invoiceNumber: sale.invoiceNumber,
      buyerType: sale.buyerType,
      customerName: sale.customerName,
      supplierName: sale.supplier?.name ?? null,
      saleDate: sale.saleDate.toISOString(),
      totalAmount: Number(sale.totalAmount),
      amountPaid: Number(sale.amountPaid),
      balanceDue: Number(sale.balanceDue),
      paymentStatus: sale.paymentStatus,
      itemSummary,
      quantityMeters,
    };
  });

  const productMap = new Map<
    string,
    {
      wireSizeId: string;
      name: string;
      quantityMeters: number;
      revenue: number;
    }
  >();

  for (const sale of saleRows) {
    for (const item of sale.items) {
      const category = item.wireSize.configuration.category;
      const core = item.wireSize.configuration.coreLabel
        ? ` · ${item.wireSize.configuration.coreLabel}`
        : "";

      const name = `${category.material.name} / ${category.name}${core} / ${item.wireSize.sizeMm.toString()} mm`;

      const current = productMap.get(item.wireSizeId) ?? {
        wireSizeId: item.wireSizeId,
        name,
        quantityMeters: 0,
        revenue: 0,
      };

      current.quantityMeters += Number(item.quantityMeters);
      current.revenue += Number(item.lineTotal);

      productMap.set(item.wireSizeId, current);
    }
  }

  const productSales = [...productMap.values()].sort(
    (a, b) => b.quantityMeters - a.quantityMeters
  );

  const now = new Date();

  const todayRows = saleRows.filter(
    (sale) => sale.saleDate.toDateString() === now.toDateString()
  );

  const monthRows = saleRows.filter(
    (sale) =>
      sale.saleDate.getMonth() === now.getMonth() &&
      sale.saleDate.getFullYear() === now.getFullYear()
  );

  const metrics = {
    totalRevenue: saleRows.reduce(
      (sum, sale) => sum + Number(sale.totalAmount),
      0
    ),
    invoiceCount: saleRows.length,
    todayRevenue: todayRows.reduce(
      (sum, sale) => sum + Number(sale.totalAmount),
      0
    ),
    todayCount: todayRows.length,
    monthRevenue: monthRows.reduce(
      (sum, sale) => sum + Number(sale.totalAmount),
      0
    ),
    pendingAmount: saleRows.reduce(
      (sum, sale) => sum + Number(sale.balanceDue),
      0
    ),
    pendingCount: saleRows.filter(
      (sale) => Number(sale.balanceDue) > 0
    ).length,
  };

  return (
    <SalesClient
      catalogue={catalogue}
      customers={customers.map((customer) => ({
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
      }))}
      suppliers={suppliers.map((supplier) => ({
        id: supplier.id,
        name: supplier.name,
        phone: supplier.phone,
        email: supplier.email,
      }))}
      warehouses={warehouses.map((warehouse) => ({
        id: warehouse.id,
        name: warehouse.name,
        code: warehouse.code,
      }))}
      availability={availability}
      sales={sales}
      productSales={productSales}
      metrics={metrics}
    />
  );
}

export default function SalesPage() {
  return (
    <Suspense fallback={<SalesSkeleton />}>
      <SalesContent />
    </Suspense>
  );
}