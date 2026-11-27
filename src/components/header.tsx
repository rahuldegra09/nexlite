"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, Zap } from "lucide-react";
import nexlogo from "@/assets/nex logo.png";
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 h-[82px] border-b border-border bg-white max-[650px]:h-[70px]">
      <div className="mx-auto flex h-full w-[calc(100%-40px)] max-w-[1160px] items-center justify-between max-[650px]:w-[calc(100%-30px)]">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center  text-navy"
          onClick={closeMenu}
        >
          <div className="grid  place-items-center ">
            <Image
              src={nexlogo}
              alt="NEXLITE Wires & Cables"
              priority
              className="h-auto w-24 sm:w-28 md:w-32 lg:w-30 xl:w-32 object-contain"
            />
          </div>

          <span>
            <strong className="block text-[19px] tracking-[1px]">
              Nexlite
            </strong>
            <small className="mt-0.5 block text-[9px] tracking-[2px] text-muted">
              Wires & Cables
            </small>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="flex items-center gap-[34px] max-[650px]:hidden"
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[14px] font-semibold text-[#435367] transition-colors hover:text-orange"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Desktop Contact Button */}
        <div className="flex items-center gap-3 max-[650px]:hidden">
          <Link
            href="/contact"
            className="inline-flex min-h-11.75 items-center justify-center rounded-[5px] bg-orange px-[22px] text-[13px] font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#dc6220] max-[650px]:hidden"
          >
            Get in Touch
          </Link>
          <Link
            href="/admin/login"
            className="hidden md:inline-flex items-center justify-center rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Warehouse Login
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="hidden place-items-center border-0 bg-transparent text-navy max-[650px]:grid"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          <Menu size={26} />
        </button>
      </div>

      {/* Mobile Overlay */}
      <div
        onClick={closeMenu}
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 min-[651px]:hidden ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Mobile Slide-in Navigation */}
      <aside
        id="mobile-navigation"
        className={`fixed right-0 top-0 z-[70] flex h-dvh w-[82%] max-w-[340px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-in-out min-[651px]:hidden ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        {/* Drawer Header */}
        <div className="flex h-[70px] items-center justify-between border-b border-border px-5">
          <Link
            href="/"
            className="flex items-center gap-[10px] text-navy"
            onClick={closeMenu}
          >
            <div className="grid  place-items-center ">
              <Image
                src={nexlogo}
                alt="NEXLITE Wires & Cables"
                priority
                className="h-auto w-24 sm:w-26 md:w-28 lg:w-28 xl:w-30 object-contain"
              />
            </div>

            <span>
              <strong className="block text-[17px] tracking-[1px]">
                Nexlite
              </strong>
              <small className="block text-[8px] tracking-[2px] text-muted">
                wires & cables
              </small>
            </span>
          </Link>

          <button
            type="button"
            onClick={closeMenu}
            className="grid size-10 place-items-center rounded-full text-navy transition hover:bg-gray-100"
            aria-label="Close navigation menu"
          >
            <X size={25} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-1 flex-col gap-2 p-5">
          <span className="mb-3 text-[11px] font-bold tracking-[2px] text-gray-400">
            MENU
          </span>

          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              tabIndex={menuOpen ? 0 : -1}
              className="rounded-lg px-4 py-3.5 text-[15px] font-semibold text-[#435367] transition-colors hover:bg-orange/10 hover:text-orange"
            >
              {link.name}
            </Link>
          ))}
        </nav>
        <div className="px-5 pb-5">
          <Link
            href="/admin/login"
            onClick={() => setMenuOpen(false)}
            className="block  ml-14 rounded-lg bg-green-600 w-fit px-3 py-3 text-center font-semibold text-white transition hover:bg-green-700"
          >
            Warehouse Login
          </Link>
        </div>

        {/* Drawer Footer */}
        <div className="border-t border-border p-5">
          <Link
            href="/contact"
            onClick={closeMenu}
            tabIndex={menuOpen ? 0 : -1}
            className="flex min-h-12 w-full items-center justify-center rounded-[5px] bg-orange px-5 text-[14px] font-bold text-white transition hover:bg-[#dc6220]"
          >
            Get in Touch
          </Link>

          <p className="mt-4 text-center text-[11px] text-gray-400">
            Nexlite Wires & Cables
          </p>
        </div>
      </aside>
    </header>
  );
}
