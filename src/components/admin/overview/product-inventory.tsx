
import { PackageSearch } from "lucide-react";

export default function ProductInventory() {
  return (
    <section className="bg-white rounded-2xl shadow-sm border border-white overflow-hidden">
      <div className="px-5 py-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-bold text-slate-950">
            Product Inventory
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Overview of warehouse products
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-400 bg-white cursor-not-allowed"
          >
            Filter
          </button>

          <button
            type="button"
            disabled
            className="px-3 py-2 text-xs font-medium rounded-full border border-slate-200 text-slate-400 cursor-not-allowed"
          >
            See All
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead>
            <tr className="bg-[#f7f8fb] border-y border-slate-200">
              {[
                "Product",
                "Material",
                "Category",
                "Core",
                "Size",
                "Available Stock",
                "Status",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-4 py-3 text-[11px] font-semibold text-slate-500 whitespace-nowrap"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            <tr>
              <td colSpan={8} className="px-4 py-14 text-center">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                    <PackageSearch size={23} className="text-slate-400" />
                  </div>

                  <p className="text-sm font-semibold text-slate-700 mt-3">
                    No inventory records to display
                  </p>

                  <p className="text-xs text-slate-400 mt-1 max-w-sm">
                    Your actual wire products, core configurations, sizes and
                    stock levels will appear here when we connect the
                    inventory module.
                  </p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3 border-t border-slate-100 flex justify-between items-center">
        <p className="text-xs text-slate-400">
          Inventory records will be loaded from your database.
        </p>
        <p className="text-xs text-slate-400">0 records</p>
      </div>
    </section>
  );
}
