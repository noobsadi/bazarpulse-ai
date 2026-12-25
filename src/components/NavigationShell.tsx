"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  Box,
  ClipboardCheck,
  FileSearch,
  LayoutDashboard,
  Menu,
  Scale,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store-context";

const STOREFRONT_LINKS = [
  { href: "/", label: "Home", icon: Store },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/cart", label: "Cart", icon: ShoppingCart },
  { href: "/checkout", label: "Checkout", icon: ClipboardCheck },
  { href: "/track", label: "Track", icon: Truck },
];

const OPS_LINKS = [
  { href: "/app", label: "Ops Command", icon: LayoutDashboard },
  { href: "/triage", label: "COD Triage", icon: ShieldAlert },
  { href: "/inventory", label: "Inventory", icon: Box },
  { href: "/agents", label: "AI Agents", icon: Bot },
  { href: "/rules", label: "Rules", icon: Scale },
  { href: "/audit", label: "Audit Log", icon: FileSearch },
];

export function NavigationShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { cartCount, metrics } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0F1A24]">
      {/* Honest Demo & Fallback Banner */}
      <div className="border-b border-[#D9DFEA] bg-[#1B3B6F] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs">
          <p className="font-medium">
            BazarPulse AI · Synthetic Demo Data · All revenue &amp; savings figures are Projections
          </p>
          <p className="text-white/85">
            Public Access (Zero Login / Payment Wall) · Deterministic Rule &amp; Retrieval Engine Active
          </p>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-[#E2E5EC] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1B3B6F] font-serif text-lg font-bold text-white">
              B
            </span>
            <div>
              <span className="block font-serif text-lg font-semibold leading-tight text-[#0F1A24]">
                BazarPulse AI
              </span>
              <span className="block text-[11px] text-[#526071]">
                Dhaka SME Commerce &amp; COD Risk Ops
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
            <div className="flex items-center gap-0.5 rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-1">
              {STOREFRONT_LINKS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-white text-[#1B3B6F] shadow-sm"
                        : "text-[#3B4A5A] hover:text-[#0F1A24]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.href === "/cart" && cartCount > 0 && (
                      <span className="rounded-full bg-[#1B3B6F] px-1.5 py-0.2 text-[10px] font-semibold text-white tabular-nums">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="mx-1 h-5 w-px bg-[#D5DCE8]" />

            <div className="flex items-center gap-0.5 rounded-lg border border-[#D5DCE8] bg-[#EEF2F8] p-1">
              {OPS_LINKS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#1B3B6F] text-white"
                        : "text-[#1B3B6F] hover:bg-white/70"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.href === "/triage" && metrics.pendingTriageCount > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-semibold tabular-nums ${
                          active
                            ? "bg-white text-[#1B3B6F]"
                            : "bg-[#B8292F] text-white"
                        }`}
                      >
                        {metrics.pendingTriageCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/cart"
              className="flex items-center gap-1.5 rounded-md border border-[#E2E5EC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F1A24]"
            >
              <ShoppingCart className="h-4 w-4 text-[#1B3B6F]" />
              <span className="tabular-nums">{cartCount}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-md border border-[#E2E5EC] bg-white p-2 text-[#0F1A24]"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#E2E5EC] bg-white px-4 py-4 lg:hidden">
            <p className="mb-2 text-xs font-semibold text-[#526071]">Storefront</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {STOREFRONT_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium ${
                      isActive(item.href)
                        ? "border-[#1B3B6F] bg-[#EEF2F8] text-[#1B3B6F]"
                        : "border-[#E2E5EC] text-[#0F1A24]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <p className="mb-2 text-xs font-semibold text-[#526071]">Merchant Operations</p>
            <div className="grid grid-cols-2 gap-2">
              {OPS_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium ${
                      isActive(item.href)
                        ? "border-[#1B3B6F] bg-[#1B3B6F] text-white"
                        : "border-[#E2E5EC] text-[#0F1A24]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Editorial Footer */}
      <footer className="mt-16 border-t border-[#DCE1EA] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <p className="font-serif text-lg font-semibold text-[#0F1A24]">
                BazarPulse AI
              </p>
              <p className="mt-2 max-w-md text-sm text-[#4A5568]">
                Built for independent Dhaka SME and F-Commerce merchants fulfilling 30 to 400
                daily orders. Combines an editorial storefront with deterministic COD risk triage
                (RULE-01 to RULE-12) and Bangla/Banglish address normalization.
              </p>
              <p className="mt-3 text-xs text-[#64748B]">
                All catalog items, buyer phone-hashes, and orders are Synthetic Demo Data. All
                courier savings and margin recovery numbers are Projections.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#0F1A24]">Storefront Routes</p>
              <ul className="mt-2.5 space-y-1.5 text-sm text-[#4A5568]">
                <li><Link href="/" className="hover:text-[#1B3B6F]">Storefront Home (/)</Link></li>
                <li><Link href="/shop" className="hover:text-[#1B3B6F]">Catalog Explorer (/shop)</Link></li>
                <li><Link href="/product/dhaka-jamdani-festive-panjabi" className="hover:text-[#1B3B6F]">Product Detail (/product/[slug])</Link></li>
                <li><Link href="/cart" className="hover:text-[#1B3B6F]">Shopping Cart (/cart)</Link></li>
                <li><Link href="/checkout" className="hover:text-[#1B3B6F]">Smart Checkout (/checkout)</Link></li>
                <li><Link href="/track" className="hover:text-[#1B3B6F]">Order Tracking (/track)</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#0F1A24]">Merchant Ops Routes</p>
              <ul className="mt-2.5 space-y-1.5 text-sm text-[#4A5568]">
                <li><Link href="/app" className="hover:text-[#1B3B6F]">Ops Command (/app)</Link></li>
                <li><Link href="/triage" className="hover:text-[#1B3B6F]">COD Risk Triage (/triage)</Link></li>
                <li><Link href="/inventory" className="hover:text-[#1B3B6F]">Inventory &amp; Manifests (/inventory)</Link></li>
                <li><Link href="/agents" className="hover:text-[#1B3B6F]">Agent A &amp; B Harness (/agents)</Link></li>
                <li><Link href="/rules" className="hover:text-[#1B3B6F]">Commerce Rules (/rules)</Link></li>
                <li><Link href="/audit" className="hover:text-[#1B3B6F]">Decision Audit Log (/audit)</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
