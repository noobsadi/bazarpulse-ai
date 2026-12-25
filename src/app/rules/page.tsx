"use client";

import React, { useMemo, useState } from "react";
import { MERCHANT_RULES, SEED_PRODUCTS } from "@/lib/seed-data";
import { calculatePricing, formatBdt } from "@/lib/commerce-engine";
import { DeliveryZone } from "@/lib/types";
import { RuleChip } from "@/components/Badges";

export default function RulesEnginePage() {
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  // Interactive RULE-01 & RULE-02 simulator
  const [simSubtotal, setSimSubtotal] = useState(3200);
  const [simZone, setSimZone] = useState<DeliveryZone>("dhaka_suburbs");
  const [simCoupon, setSimCoupon] = useState("OVER35");

  const simPricing = useMemo(() => {
    const sample = SEED_PRODUCTS[0];
    return calculatePricing(
      [
        {
          product_id: sample.id,
          slug: sample.slug,
          name: "Simulated Apparel Subtotal",
          category: "Apparel",
          variant_id: "sim",
          variant_label: "Std",
          sku: "SIM-01",
          unit_price_bdt: simSubtotal,
          qty: 1,
          vat_applicable: true,
          returnable: true,
        },
      ],
      simZone,
      simCoupon
    );
  }, [simSubtotal, simZone, simCoupon]);

  const categories = ["All", "Pricing", "COD Risk", "Address & Fraud", "Inventory & SLA", "Edge Case"];
  const visibleRules =
    categoryFilter === "All"
      ? MERCHANT_RULES
      : MERCHANT_RULES.filter((r) => r.category === categoryFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-10">
      <div className="border-b border-[#DCE1EA] pb-5">
        <h1 className="font-serif text-3xl font-semibold text-[#0F1A24]">
          Deterministic commerce &amp; COD risk rules
        </h1>
        <p className="mt-1 text-sm text-[#4A5568]">
          Every rule below is enforced directly in code (<code>src/lib/commerce-engine.ts</code>)
          and cited across Checkout, Triage, AI Agents, and the Audit Log.
        </p>
      </div>

      {/* Interactive Pricing & Rule Simulator */}
      <section className="editorial-panel p-6 space-y-5">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#0F1A24]">
            Interactive RULE-01 &amp; RULE-02 calculator
          </h2>
          <p className="text-xs text-[#526071]">
            Verify coupon capping (max 25%), discount-before-VAT math (7.5%), and free shipping
            at BDT 3,000.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3 text-xs">
          <div>
            <label className="block font-medium mb-1">Apparel Item Subtotal (BDT)</label>
            <input
              type="number"
              min={100}
              step={100}
              value={simSubtotal}
              onChange={(e) => setSimSubtotal(Number(e.target.value) || 0)}
              className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Delivery Zone (RULE-01)</label>
            <select
              value={simZone}
              onChange={(e) => setSimZone(e.target.value as DeliveryZone)}
              className="w-full rounded-md border border-[#D5DCE8] bg-white px-3 py-2 text-xs"
            >
              <option value="dhaka_metro">Inside Dhaka Metro (BDT 70)</option>
              <option value="dhaka_suburbs">Dhaka Suburbs (BDT 110)</option>
              <option value="outside_dhaka">Outside Dhaka (BDT 130)</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Coupon (try OVER35 to test 25% cap)</label>
            <select
              value={simCoupon}
              onChange={(e) => setSimCoupon(e.target.value)}
              className="w-full rounded-md border border-[#D5DCE8] bg-white px-3 py-2 text-xs"
            >
              <option value="">None (0%)</option>
              <option value="DHAKA10">DHAKA10 (10%)</option>
              <option value="FESTIVE15">FESTIVE15 (15%)</option>
              <option value="FLASH25">FLASH25 (25%)</option>
              <option value="OVER35">OVER35 (35% requested -&gt; capped to 25%)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-5 rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-4 text-xs tabular-nums">
          <div>
            <p className="text-[#526071]">1. Subtotal</p>
            <p className="mt-1 font-semibold text-sm">{formatBdt(simPricing.item_subtotal_bdt)}</p>
          </div>
          <div>
            <p className="text-[#526071]">
              2. Discount ({simPricing.coupon_applied_percent}%)
            </p>
            <p className="mt-1 font-semibold text-sm text-[#0E7C5B]">
              -{formatBdt(simPricing.discount_bdt)}
            </p>
            {simPricing.coupon_capped && (
              <p className="text-[10px] text-[#B4690E]">Capped from 35%</p>
            )}
          </div>
          <div>
            <p className="text-[#526071]">3. 7.5% VAT</p>
            <p className="mt-1 font-semibold text-sm">{formatBdt(simPricing.vat_bdt)}</p>
          </div>
          <div>
            <p className="text-[#526071]">4. Shipping</p>
            <p className="mt-1 font-semibold text-sm">
              {simPricing.free_shipping_applied
                ? "Free (>= 3,000)"
                : formatBdt(simPricing.shipping_bdt)}
            </p>
          </div>
          <div>
            <p className="text-[#526071]">Grand Total</p>
            <p className="mt-1 font-serif text-lg font-semibold text-[#1B3B6F]">
              {formatBdt(simPricing.grand_total_bdt)}
            </p>
          </div>
        </div>
      </section>

      {/* Rules Directory */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                categoryFilter === cat
                  ? "bg-[#1B3B6F] text-white"
                  : "bg-white border border-[#DCE1EA] text-[#3B4A5A]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleRules.map((rule) => (
            <article key={rule.id} className="editorial-card p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <RuleChip id={rule.id} />
                  <h3 className="font-serif text-base font-semibold text-[#0F1A24]">
                    {rule.title}
                  </h3>
                </div>
                <span className="text-[11px] font-medium text-[#526071]">
                  {rule.enforcement}
                </span>
              </div>
              <p className="text-xs text-[#3B4A5A] leading-relaxed">{rule.summary}</p>
              <p className="text-[11px] font-medium text-[#1B3B6F] tabular-nums">
                Threshold: {rule.threshold}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
