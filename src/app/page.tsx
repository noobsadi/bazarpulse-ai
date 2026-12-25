"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import {
  calculatePricing,
  evaluateCodRiskTriage,
  extractBanglishAddress,
  formatBdt,
} from "@/lib/commerce-engine";
import { SEED_BUYER_PROFILES } from "@/lib/seed-data";
import { ProductArtwork } from "@/components/ProductArtwork";
import { RiskBadge, RuleChip } from "@/components/Badges";

const HERO_PRESETS = [
  {
    label: "Loyal Dhanmondi (COD > 5k)",
    address: "House 14, Road 9/A, Dhanmondi, Dhaka, Satmasjid Road er pashe",
    note: "Gate guard er kache call diben",
    buyerHash: "PH-SYN-1001",
    qty: 2,
    payment: "cod" as const,
  },
  {
    label: "Repeat RTO Mirpur (High Risk)",
    address: "Block C, Road 4, House 11, Mirpur 10, metro station er shamne",
    note: "Ajke bikal er moddhe lagbe",
    buyerHash: "PH-SYN-2044",
    qty: 1,
    payment: "cod" as const,
  },
  {
    label: "Incomplete Uttara (EDGE-01)",
    address: "Uttara Dhaka",
    note: "Call me",
    buyerHash: "PH-SYN-3092",
    qty: 1,
    payment: "cod" as const,
  },
];

export default function HomePage() {
  const { products, orders, metrics, addToCart } = useStore();
  const [presetIdx, setPresetIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const activePreset = HERO_PRESETS[presetIdx];
  const sampleProduct = products[0];

  const livePreview = useMemo(() => {
    const address = extractBanglishAddress(activePreset.address, activePreset.note);
    const items = [
      {
        product_id: sampleProduct.id,
        slug: sampleProduct.slug,
        name: sampleProduct.name,
        category: sampleProduct.category,
        variant_id: sampleProduct.variants[0].id,
        variant_label: sampleProduct.variants[0].label,
        sku: sampleProduct.variants[0].sku,
        unit_price_bdt: sampleProduct.price_bdt,
        qty: activePreset.qty,
        vat_applicable: sampleProduct.vat_applicable,
        returnable: sampleProduct.returnable,
      },
    ];
    const pricing = calculatePricing(items, address.zone, "DHAKA10");
    const buyer =
      SEED_BUYER_PROFILES.find((b) => b.phone_hash === activePreset.buyerHash) ||
      SEED_BUYER_PROFILES[2];
    const triage = evaluateCodRiskTriage({
      items,
      pricing,
      address,
      paymentMethod: activePreset.payment,
      buyerProfile: buyer,
      placedHourBdt: 13,
      existingOrders: orders,
      products,
    });
    return { address, pricing, triage };
  }, [activePreset, sampleProduct, orders, products]);

  const featuredProducts = products.slice(0, 6);

  const handleQuickAdd = (productId: string) => {
    const p = products.find((item) => item.id === productId);
    if (!p) return;
    const res = addToCart(p, p.variants[0].id, 1);
    setToast(res.message);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-14">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#0E7C5B] bg-[#0F1A24] px-4 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Editorial Split Hero */}
      <section className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D5DCE8] bg-white px-3 py-1 text-xs font-medium text-[#1B3B6F]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Built for Dhaka SME &amp; F-Commerce Merchants (30–400 daily orders)</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-[#0F1A24] leading-[1.12]">
            Dhaka boutique commerce with instant COD risk triage.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#3B4A5A]">
            Shop curated Dhaka apparel, electronics, and handcrafted home goods — powered
            under the hood by BazarPulse AI. Every checkout normalizes Bangla/Banglish
            addresses, enforces deterministic VAT and zone shipping rules, and stops
            Return-to-Origin fake COD losses before courier handoff.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B3B6F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#142D57] transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Browse catalog</span>
            </Link>
            <Link
              href="/app"
              className="inline-flex items-center gap-2 rounded-lg border border-[#1B3B6F] bg-white px-5 py-3 text-sm font-semibold text-[#1B3B6F] hover:bg-[#EEF2F8] transition-colors"
            >
              <span>Open Merchant Ops</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/agents"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#3B4A5A] hover:text-[#1B3B6F]"
            >
              <span>Test AI Agents</span>
            </Link>
          </div>

          {/* Grounded Outcome Metrics */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#E2E5EC]">
            <div>
              <p className="text-xs text-[#526071]">COD RTO rate (Projection)</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-[#0E7C5B] tabular-nums">
                {metrics.currentRtoRatePct}%
              </p>
              <p className="text-[11px] text-[#64748B]">
                vs 22% Baseline Estimate
              </p>
            </div>
            <div>
              <p className="text-xs text-[#526071]">Order triage time</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-[#1B3B6F] tabular-nums">
                {metrics.avgTriageSeconds}s
              </p>
              <p className="text-[11px] text-[#64748B]">
                vs 5.0 min manual calls
              </p>
            </div>
            <div>
              <p className="text-xs text-[#526071]">Monthly margin saved</p>
              <p className="mt-1 font-serif text-2xl font-semibold text-[#0F1A24] tabular-nums">
                {formatBdt(metrics.projectedMonthlyMarginSavedBdt)}
              </p>
              <p className="text-[11px] text-[#64748B]">Projection · Synthetic Demo</p>
            </div>
          </div>
        </div>

        {/* Live Interactive Banglish COD Triage Preview */}
        <div className="lg:col-span-6 editorial-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E5EC] pb-3">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#0F1A24]">
                Live COD Risk &amp; Banglish Address Preview
              </h2>
              <p className="text-xs text-[#526071]">
                Switch scenarios to see Agent A + Agent B enforce RULE-01 through RULE-12
              </p>
            </div>
            <RiskBadge level={livePreview.triage.risk_level} />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {HERO_PRESETS.map((preset, idx) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setPresetIdx(idx)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  idx === presetIdx
                    ? "border-[#1B3B6F] bg-[#1B3B6F] text-white"
                    : "border-[#DCE1EA] bg-[#F7F6F2] text-[#3B4A5A] hover:bg-white"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-3.5 text-xs space-y-1.5">
            <p className="font-medium text-[#0F1A24]">
              Raw buyer input ({livePreview.address.language_detected}):
            </p>
            <p className="text-[#3B4A5A]">&ldquo;{activePreset.address}&rdquo;</p>
            <p className="text-[#526071]">Note: &ldquo;{activePreset.note}&rdquo;</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-[#E2E5EC] p-3">
              <p className="text-[#526071]">Agent A normalized address</p>
              <p className="mt-1 font-medium text-[#0F1A24]">
                {livePreview.address.normalized_address}
              </p>
              <p className="mt-1 text-[#0E7C5B] tabular-nums">
                Completeness: {livePreview.address.completeness_score}% · Confidence{" "}
                {Math.round(livePreview.address.confidence * 100)}%
              </p>
            </div>
            <div className="rounded-lg border border-[#E2E5EC] p-3">
              <p className="text-[#526071]">Agent B decision &amp; total</p>
              <p className="mt-1 font-medium text-[#0F1A24]">
                {livePreview.triage.recommended_action.replace(/_/g, " ")}
              </p>
              <p className="mt-1 text-[#1B3B6F] tabular-nums">
                Total: {formatBdt(livePreview.pricing.grand_total_bdt)} ·{" "}
                {livePreview.triage.courier_recommended}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-[#3B4A5A]">
            {livePreview.triage.rationale.map((line, i) => (
              <p key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B3B6F]" />
                <span>{line}</span>
              </p>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E5EC]">
            <div className="flex flex-wrap gap-1">
              {livePreview.triage.triggered_rules.slice(0, 6).map((r) => (
                <RuleChip key={r} id={r} />
              ))}
            </div>
            <Link
              href="/checkout"
              className="text-xs font-semibold text-[#1B3B6F] hover:underline"
            >
              Try live checkout
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Dhaka Catalog */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F1A24]">
              Curated Dhaka SME collections
            </h2>
            <p className="mt-1 text-sm text-[#4A5568]">
              Synthetic Demo Data · Free shipping automatically unlocked at BDT 3,000 (RULE-01)
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B3B6F] hover:underline"
          >
            <span>View all {products.length} products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => {
            const totalStock = product.variants.reduce(
              (sum, v) => sum + v.available_qty,
              0
            );
            return (
              <article
                key={product.id}
                className="editorial-card flex flex-col overflow-hidden"
              >
                <Link href={`/product/${product.slug}`} className="block p-3 pb-0">
                  <ProductArtwork product={product} compact />
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/product/${product.slug}`}
                      className="font-serif text-lg font-semibold text-[#0F1A24] hover:text-[#1B3B6F]"
                    >
                      {product.name}
                    </Link>
                  </div>
                  <p className="mt-1 text-xs text-[#526071] line-clamp-2">
                    {product.subtitle}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-[#F4F6FA] px-2 py-0.5 text-[#1B3B6F] font-medium">
                      {totalStock} in stock
                    </span>
                    {!product.returnable && (
                      <span className="rounded bg-[#FDF3E3] px-2 py-0.5 text-[#B4690E] font-medium">
                        Non-returnable (RULE-09)
                      </span>
                    )}
                    {product.vat_applicable ? (
                      <span className="text-[#64748B]">+7.5% VAT</span>
                    ) : (
                      <span className="text-[#0E7C5B]">0% VAT</span>
                    )}
                  </div>

                  <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#EEF0F4]">
                    <div>
                      <span className="text-base font-semibold text-[#0F1A24] tabular-nums">
                        {formatBdt(product.price_bdt)}
                      </span>
                      {product.compare_at_bdt && (
                        <span className="ml-2 text-xs text-[#8A94A6] line-through tabular-nums">
                          {formatBdt(product.compare_at_bdt)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product.id)}
                      className="rounded-md bg-[#1B3B6F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#142D57]"
                    >
                      Add to cart
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* End-to-End Dhaka Order-to-Dispatch Flow */}
      <section className="editorial-panel p-6 sm:p-8 space-y-6">
        <div className="max-w-2xl">
          <h2 className="font-serif text-2xl font-semibold text-[#0F1A24]">
            How every order moves from storefront to courier manifest
          </h2>
          <p className="mt-1 text-sm text-[#4A5568]">
            Explore all 12 public routes to test both the shopper storefront and the
            merchant risk workbench.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[#1B3B6F]">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="font-semibold text-sm">1. Bangla/Banglish Intake</h3>
            </div>
            <p className="text-xs text-[#4A5568] leading-relaxed">
              Agent A parses unstructured Dhaka, Savar, Gazipur, and division addresses,
              detects missing landmarks (EDGE-01), and calculates exact VAT and shipping.
            </p>
            <Link href="/checkout" className="inline-block text-xs font-semibold text-[#1B3B6F] hover:underline">
              Open Smart Checkout
            </Link>
          </div>

          <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[#0E7C5B]">
              <Clock className="h-5 w-5" />
              <h3 className="font-semibold text-sm">2. Deterministic COD Risk Gate</h3>
            </div>
            <p className="text-xs text-[#4A5568] leading-relaxed">
              Agent B scores repeat RTO buyers (RULE-04), COD orders over BDT 5,000
              (RULE-03), loyal buyer waivers (RULE-11), and 15-minute duplicates (EDGE-04).
            </p>
            <Link href="/triage" className="inline-block text-xs font-semibold text-[#1B3B6F] hover:underline">
              Open COD Triage Queue
            </Link>
          </div>

          <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-4 space-y-2">
            <div className="flex items-center gap-2 text-[#1B3B6F]">
              <Truck className="h-5 w-5" />
              <h3 className="font-semibold text-sm">3. Atomic Stock &amp; Courier Manifest</h3>
            </div>
            <p className="text-xs text-[#4A5568] leading-relaxed">
              Stock decrements only upon confirmation (RULE-06). Orders route to Pathao,
              Steadfast, or RedX manifests and log every decision with rule citations to /audit.
            </p>
            <Link href="/audit" className="inline-block text-xs font-semibold text-[#1B3B6F] hover:underline">
              Inspect Decision Audit Log
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
