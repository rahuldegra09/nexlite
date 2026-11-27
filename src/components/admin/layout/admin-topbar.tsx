
"use client";

import { useState } from "react";
import { Bell, Menu, Search, ChevronDown, UserCircle } from "lucide-react";
import LogoutButton from "@/components/admin/logout-button";

type Props = {
  userName: string;
  userRole: string;
  onMenuClick: () => void;
};

export default function AdminTopbar({
  userName,
  userRole,
  onMenuClick,
}: Props) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const initials =
    userName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "N";

  return (
    <header className="sticky top-0 z-30 h-[76px] bg-[#f0f1f7]/95 backdrop-blur border-b border-white">
      <div className="h-full px-4 sm:px-6 xl:px-7 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-white"
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>

          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 truncate">
            Hey {userName.split(" ")[0]} 👋, welcome back!
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* SEARCH */}
          <div className="hidden sm:flex items-center gap-2 h-10 w-52 lg:w-64 px-3 bg-white rounded-full border border-slate-200/70">
            <Search size={16} className="text-slate-400 shrink-0" />
            <input
              type="search"
              placeholder="Search Products / SKU..."
              aria-label="Search products or SKU"
              className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-slate-400"
            />
          </div>

          {/* NOTIFICATIONS */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationOpen((value) => !value);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              className="relative w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-700 hover:bg-slate-100"
            >
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>

            {notificationOpen && (
              <div className="absolute right-0 top-12 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-4">
                <p className="text-sm font-semibold">Notifications</p>
                <p className="text-xs text-slate-500 mt-2">
                  Inventory notifications will appear here when connected.
                </p>
              </div>
            )}
          </div>

          {/* PROFILE */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((value) => !value);
                setNotificationOpen(false);
              }}
              className="flex items-center gap-2 rounded-full hover:bg-white p-1"
            >
              <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold">
                {initials}
              </div>
              <ChevronDown size={15} className="hidden sm:block text-slate-500" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-12 w-60 bg-white border border-slate-200 rounded-xl shadow-xl p-3">
                <div className="flex items-center gap-3 px-2 py-2 border-b border-slate-100 mb-2">
                  <UserCircle size={28} className="text-slate-400" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{userName}</p>
                    <p className="text-xs text-slate-500">{userRole}</p>
                  </div>
                </div>
                <LogoutButton />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
