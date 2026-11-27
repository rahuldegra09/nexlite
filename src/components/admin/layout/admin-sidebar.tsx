
"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import nexlogo from "@/assets/nex logo.png";
import {
  LayoutDashboard,
  Package,
  CreditCardReader,
  Truck,
  ShoppingCart,
  PackageCheck,
  MapPin,
  ChartNoAxesCombined,
  Wallet,
  Users,
  ChevronLeft,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";

type Props = {
  collapsed: boolean;
  mobileOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
};

const navigation: {
  label: string;
  href: string;
  icon: LucideIcon;
  active?: boolean;
}[] = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  { label: "Inventory", href: "/admin/inventory", icon: Package },
  { label: "Suppliers", href: "/admin/suppliers", icon: Truck },
  { label: "Sale", href: "/admin/sales", icon: CreditCardReader},
  { label: "Purchase Orders", href: "/admin/purchase-orders", icon: ShoppingCart },
  { label: "Reports", href: "#", icon: ChartNoAxesCombined },
  { label: "Cash Flow", href: "#", icon: Wallet },
  { label: "Customers", href: "#", icon: Users },
];

export default function AdminSidebar({
  collapsed,
  mobileOpen,
  onToggle,
  onClose,
}: Props) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#f8f9fc] border-r border-slate-200 transition-all duration-300
          ${collapsed ? "lg:w-[76px]" : "lg:w-[250px]"}
          w-[250px]
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0`}
      >
        {/* BRAND */}
        <div className="h-[76px] flex items-center justify-between px-5 border-b border-slate-200/70">
          <Link
            href="/admin/dashboard"
            onClick={onClose}
            className="flex items-center gap-3 min-w-0"
          >
            <div className=" rounded-xl  flex items-center justify-center ">
              <Image
              src={nexlogo}
              alt="NEXLITE Wires & Cables"
              priority
              className="h-auto w-24 sm:w-28 md:w-32 lg:w-30 xl:w-30 object-contain"
            />
            </div>

            {!collapsed && (
              <span className="text-[21px] font-bold tracking-tight text-slate-950">
                Nexlite 
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-200"
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {!collapsed && (
            <p className="px-3 mb-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
              WAREHOUSE MANAGEMENT
            </p>
          )}

          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              const disabled = item.href === "#";

              const classes = `flex items-center gap-3 rounded-lg px-3 py-3 text-[13px] font-medium transition-all
                ${
                  active
                    ? "bg-white text-indigo-700 border border-slate-200 shadow-sm"
                    : "text-slate-500 hover:bg-white hover:text-slate-900"
                }
                ${disabled ? "opacity-80 cursor-not-allowed" : ""}`;

              const content = (
                <>
                  <Icon
                    size={18}
                    strokeWidth={active ? 2.2 : 1.8}
                    className="shrink-0"
                  />
                  {!collapsed && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      {active && (
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                      )}
                    </>
                  )}
                </>
              );

              return disabled ? (
                <div
                  key={item.label}
                  className={classes}
                  title={collapsed ? `${item.label} — Coming soon` : undefined}
                  aria-disabled="true"
                >
                  {content}
                </div>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  title={collapsed ? item.label : undefined}
                  className={classes}
                >
                  {content}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* COLLAPSE */}
        <div className="hidden lg:block p-3 border-t border-slate-200/70">
          <button
            type="button"
            onClick={onToggle}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 transition"
          >
            {collapsed ? (
              <Menu size={18} />
            ) : (
              <>
                <ChevronLeft size={17} />
                <span className="text-xs">Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
