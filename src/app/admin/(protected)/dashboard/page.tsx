
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: number;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <p className="text-sm font-medium text-gray-500">{title}</p>

      <p className="mt-3 text-3xl font-semibold tracking-tight text-gray-900">
        {value.toLocaleString("en-IN")}
      </p>

      <p className="mt-2 text-xs text-gray-500">{description}</p>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div>
        <div className="h-4 w-20 rounded bg-gray-200" />
        <div className="mt-3 h-8 w-48 rounded bg-gray-200" />
        <div className="mt-3 h-4 w-72 rounded bg-gray-200" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl border border-gray-200 bg-white"
          />
        ))}
      </div>

      <div className="h-64 rounded-2xl border border-gray-200 bg-white" />
      <div className="h-64 rounded-2xl border border-gray-200 bg-white" />
    </div>
  );
}

async function DashboardContent() {
  const [
    materialCount,
    categoryCount,
    configurationCount,
    sizeCount,
    supplierCount,
    materials,
    recentSuppliers,
  ] = await Promise.all([
    prisma.wireMaterial.count(),

    prisma.wireCategory.count(),

    prisma.wireConfiguration.count(),

    prisma.wireSize.count(),

    prisma.supplier.count(),

    prisma.wireMaterial.findMany({
      orderBy: {
        sortOrder: "asc",
      },
      include: {
        _count: {
          select: {
            categories: true,
            suppliers: true,
          },
        },
      },
    }),

    prisma.supplier.findMany({
      take: 5,
      orderBy: {
        createdAt: "desc",
      },
      include: {
        suppliedMaterials: {
          include: {
            material: true,
          },
        },
      },
    }),
  ]);

  return (
    <div className="space-y-8">
      {/* Dashboard heading */}
      <section>
        <p className="text-sm font-medium text-gray-500">
          Overview
        </p>

        <h1 className="mt-1 text-2xl font-semibold text-gray-900">
          Dashboard
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Here's an overview of your wire catalogue and suppliers.
        </p>
      </section>

      {/* Statistics */}
      <section>
        <h2 className="mb-4 text-base font-semibold text-gray-800">
          Catalogue Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard
            title="Wire Materials"
            value={materialCount}
            description="Registered wire materials"
          />

          <StatCard
            title="Categories"
            value={categoryCount}
            description="Material categories"
          />

          <StatCard
            title="Configurations"
            value={configurationCount}
            description="Core configurations"
          />

          <StatCard
            title="Catalogue Sizes"
            value={sizeCount}
            description="Available size options"
          />

          <StatCard
            title="Suppliers"
            value={supplierCount}
            description="Registered suppliers"
          />
        </div>
      </section>

      {/* Material breakdown */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-gray-900">
            Material Breakdown
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Categories and supplier relationships for each material.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[500px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-500">
                <th className="pb-3 font-medium">Material</th>
                <th className="pb-3 font-medium">Categories</th>
                <th className="pb-3 font-medium">Suppliers</th>
              </tr>
            </thead>

            <tbody>
              {materials.map((material) => (
                <tr
                  key={material.id}
                  className="border-b border-gray-50 last:border-0"
                >
                  <td className="py-4 font-medium text-gray-900">
                    {material.name}
                  </td>

                  <td className="py-4 text-gray-600">
                    {material._count.categories}
                  </td>

                  <td className="py-4 text-gray-600">
                    {material._count.suppliers}
                  </td>
                </tr>
              ))}

              {materials.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="py-8 text-center text-gray-500"
                  >
                    No wire materials found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent suppliers */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-gray-900">
            Recent Suppliers
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Latest suppliers registered in the system.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-500">
                <th className="pb-3 font-medium">Supplier</th>
                <th className="pb-3 font-medium">Contact Person</th>
                <th className="pb-3 font-medium">Location</th>
                <th className="pb-3 font-medium">Materials</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {recentSuppliers.map((supplier) => (
                <tr
                  key={supplier.id}
                  className="border-b border-gray-50 last:border-0"
                >
                  <td className="py-4 font-medium text-gray-900">
                    {supplier.name}
                  </td>

                  <td className="py-4 text-gray-600">
                    {supplier.contactPerson || "—"}
                  </td>

                  <td className="py-4 text-gray-600">
                    {[supplier.city, supplier.state]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </td>

                  <td className="py-4 text-gray-600">
                    {supplier.suppliedMaterials
                      .map((item) => item.material.name)
                      .join(", ") || "—"}
                  </td>

                  <td className="py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        supplier.status === "ACTIVE"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {supplier.status}
                    </span>
                  </td>
                </tr>
              ))}

              {recentSuppliers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 text-center text-gray-500"
                  >
                    No suppliers found.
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

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
