"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { calculatePricing, formatBdt } from "@/lib/commerce-engine";
import { SEED_COUPONS } from "@/lib/seed-data";
import { DeliveryZone } from "@/lib/types";
import { RuleChip } from "@/components/Badges";

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart } = useStore();
  const [zone, setZone] = useState<DeliveryZone>("dhaka_metro");
  const [couponInput, setCouponInput] = useState("DHAKA10");

  const pricing = useMemo(
    () => calculatePricing(cart, zone, couponInput),
    [cart, zone, couponInput]
  );

  const freeShippingGap = Math.max(0, 3000 - pricing.item_subtotal_bdt);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#0F1A24]">
            Shopping cart
          </h1>
          <p className="mt-1 text-sm text-[#4A5568]">
            Live deterministic pricing engine enforcing RULE-01 (zone shipping) and RULE-02
            (coupon first, 25% cap, 7.5% VAT second, shipping last).
          </p>
        </div>
        <Link
          href="/shop"
          className="text-sm font-semibold text-[#1B3B6F] hover:underline"
        >
          Continue shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="editorial-panel p-10 text-center space-y-4">
          <h2 className="font-serif text-xl font-semibold">Your cart is empty</h2>
          <p className="text-sm text-[#526071]">
            Add synthetic Dhaka SME catalog items to test VAT, coupon capping, and COD risk triage.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B3B6F] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse catalog
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="lg:col-span-7 space-y-4">
            {/* Free shipping banner */}
            <div className="rounded-lg border border-[#C5D5EE] bg-[#EEF2F8] px-4 py-3 text-xs text-[#1B3B6F]">
              {freeShippingGap === 0 ? (
                <p className="font-semibold">
                  Free shipping unlocked! Item subtotal is &gt;= BDT 3,000 (RULE-01).
                </p>
              ) : (
                <p>
                  Add <strong className="tabular-nums">{formatBdt(freeShippingGap)}</strong> more
                  in items to unlock Free Shipping across all 8 divisions (RULE-01).
                </p>
              )}
            </div>

            {cart.map((item) => (
              <div
                key={item.sku}
                className="editorial-card p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <Link
                    href={`/product/${item.slug}`}
                    className="font-serif text-base font-semibold text-[#0F1A24] hover:text-[#1B3B6F]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#526071]">
                    Variant: {item.variant_label} · SKU: {item.sku} ·{" "}
                    {item.vat_applicable ? "7.5% VAT" : "0% VAT"}
                  </p>
                  {!item.returnable && (
                    <p className="text-[11px] font-medium text-[#B4690E]">
                      Non-returnable hygiene/perishable item (RULE-09)
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center rounded-md border border-[#D5DCE8]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.sku, item.qty - 1)}
                      className="px-2.5 py-1 text-sm font-semibold"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-medium tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.sku, item.qty + 1)}
                      className="px-2.5 py-1 text-sm font-semibold"
                    >
                      +
                    </button>
                  </div>

                  <div className="w-24 text-right font-semibold text-sm tabular-nums">
                    {formatBdt(item.unit_price_bdt * item.qty)}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.sku)}
                    className="text-[#64748B] hover:text-[#B8292F]"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="editorial-panel p-6 space-y-5">
              <h2 className="font-serif text-xl font-semibold text-[#0F1A24]">
                Pricing breakdown
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-[#0F1A24] mb-1">
                    Delivery zone estimator (RULE-01)
                  </label>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value as DeliveryZone)}
                    className="w-full rounded-md border border-[#D5DCE8] bg-white px-3 py-2 text-xs"
                  >
                    <option value="dhaka_metro">Inside Dhaka Metro (BDT 70)</option>
                    <option value="dhaka_suburbs">
                      Dhaka Suburbs — Savar/Gazipur/Narayanganj (BDT 110)
                    </option>
                    <option value="outside_dhaka">
                      Outside Dhaka — All 8 Divisions (BDT 130)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-[#0F1A24] mb-1">
                    Coupon code (RULE-02 · max 25% cap, 1 per order)
                  </label>
                  <div className="flex gap-1.5 flex-wrap mb-1.5">
                    {SEED_COUPONS.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setCouponInput(c.code)}
                        className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                          couponInput.toUpperCase() === c.code
                            ? "border-[#1B3B6F] bg-[#EEF2F8] text-[#1B3B6F]"
                            : "border-[#DCE1EA] text-[#4A5568]"
                        }`}
                      >
                        {c.code} ({c.discount_percent}%)
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code"
                    className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
                  />
                  {pricing.coupon_capped && (
                    <p className="mt-1 text-[11px] font-medium text-[#B4690E]">
                      Requested {pricing.coupon_requested_percent}% capped to 25% per RULE-02.
                    </p>
                  )}
                </div>
              </div>

              <dl className="space-y-2 border-t border-[#E2E5EC] pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#4A5568]">Item subtotal</dt>
                  <dd className="font-medium tabular-nums">
                    {formatBdt(pricing.item_subtotal_bdt)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4A5568]">
                    Coupon discount ({pricing.coupon_code || "None"} · {pricing.coupon_applied_percent}%)
                  </dt>
                  <dd className="font-medium text-[#0E7C5B] tabular-nums">
                    -{formatBdt(pricing.discount_bdt)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4A5568]">
                    7.5% VAT (on {formatBdt(pricing.vat_taxable_base_bdt)} taxable base)
                  </dt>
                  <dd className="font-medium tabular-nums">{formatBdt(pricing.vat_bdt)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4A5568]">Courier shipping</dt>
                  <dd className="font-medium tabular-nums">
                    {pricing.free_shipping_applied ? (
                      <span className="text-[#0E7C5B]">Free (RULE-01)</span>
                    ) : (
                      formatBdt(pricing.shipping_bdt)
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#DCE1EA] pt-3 text-base font-semibold">
                  <dt>Grand total</dt>
                  <dd className="tabular-nums">{formatBdt(pricing.grand_total_bdt)}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-1">
                {pricing.citations.map((r) => (
                  <RuleChip key={r} id={r} />
                ))}
              </div>

              <Link
                href="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B3B6F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#142D57]"
              >
                <span>Proceed to smart checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
