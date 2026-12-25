"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bot, CheckCircle2, ShieldAlert, ShoppingCart } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatBdt, runAgentAStorefrontAssistant } from "@/lib/commerce-engine";
import { ProductArtwork } from "@/components/ProductArtwork";
import { RuleChip } from "@/components/Badges";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { products, addToCart } = useStore();

  const product = products.find((p) => p.slug === slug) || products[0];
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [qty, setQty] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Agent A Buyer Q&A State
  const [question, setQuestion] = useState("What is the Dhaka delivery charge and return policy?");
  const [agentReply, setAgentReply] = useState(() =>
    runAgentAStorefrontAssistant(
      "What is the Dhaka delivery charge and return policy?",
      products,
      product.slug
    )
  );

  const activeVariant =
    product.variants.find((v) => v.id === variantId) || product.variants[0];
  const unitPrice = product.price_bdt + (activeVariant.price_delta_bdt || 0);

  const handleAddToCart = () => {
    const res = addToCart(product, activeVariant.id, qty);
    setFeedback(res.message);
  };

  const handleAskAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAgentReply(runAgentAStorefrontAssistant(question, products, product.slug));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-10">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B3B6F] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to catalog</span>
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Artwork & Highlights */}
        <div className="lg:col-span-6 space-y-4">
          <ProductArtwork product={product} />

          <div className="editorial-card p-5 space-y-3">
            <h2 className="font-serif text-lg font-semibold text-[#0F1A24]">
              Product specifications &amp; merchant guarantees
            </h2>
            <p className="text-sm text-[#3B4A5A] leading-relaxed">
              {product.description}
            </p>
            <ul className="space-y-2 pt-1">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-xs text-[#3B4A5A]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Purchase Panel & Agent A */}
        <div className="lg:col-span-6 space-y-6">
          <div className="editorial-panel p-6 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#526071]">
                {product.category} · Dispatch hub: {product.origin_hub}
              </p>
              <h1 className="mt-1 font-serif text-3xl font-semibold text-[#0F1A24]">
                {product.name}
              </h1>
              <p className="mt-1 text-sm text-[#4A5568]">{product.subtitle}</p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-serif text-3xl font-semibold text-[#0F1A24] tabular-nums">
                {formatBdt(unitPrice)}
              </span>
              {product.compare_at_bdt && (
                <span className="text-sm text-[#8A94A6] line-through tabular-nums">
                  {formatBdt(product.compare_at_bdt)}
                </span>
              )}
              <span className="text-xs text-[#526071]">
                {product.vat_applicable
                  ? "+7.5% VAT on discounted subtotal (RULE-02)"
                  : "0% VAT (Home/Handicraft exempt)"}
              </span>
            </div>

            {/* Variant Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#0F1A24]">Select size / variant</span>
                <span className="text-[#526071] tabular-nums">
                  SKU: {activeVariant.sku} · {activeVariant.available_qty} available (
                  {activeVariant.reserved_qty} reserved)
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setVariantId(v.id);
                      setQty(1);
                    }}
                    className={`rounded-md border px-3 py-2 text-xs font-medium ${
                      v.id === activeVariant.id
                        ? "border-[#1B3B6F] bg-[#1B3B6F] text-white"
                        : "border-[#D5DCE8] bg-white text-[#0F1A24] hover:bg-[#F7F6F2]"
                    }`}
                  >
                    {v.label} ({v.available_qty})
                  </button>
                ))}
              </div>
            </div>

            {/* Non-Returnable Disclosure (RULE-09) */}
            {!product.returnable && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#F0D3A1] bg-[#FDF3E3] p-3 text-xs text-[#92540B]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">Non-returnable item (RULE-09)</p>
                  <p>{product.non_returnable_reason}</p>
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center rounded-md border border-[#D5DCE8] bg-white">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-sm font-semibold text-[#0F1A24]"
                >
                  -
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQty((q) => Math.min(activeVariant.available_qty, q + 1))
                  }
                  className="px-3 py-2 text-sm font-semibold text-[#0F1A24]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={activeVariant.available_qty <= 0}
                onClick={handleAddToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B3B6F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142D57] disabled:opacity-50"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Add to cart · {formatBdt(unitPrice * qty)}</span>
              </button>
            </div>

            {feedback && (
              <div className="flex items-center justify-between rounded-md border border-[#BCE3D4] bg-[#E6F5EF] px-3 py-2 text-xs text-[#0E7C5B]">
                <span>{feedback}</span>
                <Link href="/checkout" className="font-semibold underline">
                  Proceed to checkout
                </Link>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2E5EC] text-xs text-[#4A5568]">
              <div>
                <p className="font-semibold text-[#0F1A24]">Shipping (RULE-01)</p>
                <p>Dhaka Metro BDT 70 · Suburbs 110 · Outside 130. Free &gt;= BDT 3,000.</p>
              </div>
              <div>
                <p className="font-semibold text-[#0F1A24]">Dispatch SLA (RULE-10)</p>
                <p>Confirmed before 4:00 PM BDT: same-day courier handoff.</p>
              </div>
            </div>
          </div>

          {/* Embedded Agent A Storefront Buyer Assistant */}
          <div className="editorial-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-[#1B3B6F]" />
                <h2 className="font-serif text-base font-semibold text-[#0F1A24]">
                  Ask Agent A (Storefront Buyer Assistant)
                </h2>
              </div>
              <span className="text-[11px] text-[#526071]">
                Retrieval-grounded · Zero API key required
              </span>
            </div>

            <form onSubmit={handleAskAgent} className="flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about COD > 5,000, VAT, stock, or returns..."
                className="flex-1 rounded-md border border-[#D5DCE8] bg-[#F7F6F2] px-3 py-2 text-xs text-[#0F1A24] focus:border-[#1B3B6F] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-[#0F1A24] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1B3B6F]"
              >
                Ask
              </button>
            </form>

            <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-3.5 space-y-2 text-xs">
              <p className="text-[#0F1A24] leading-relaxed">{agentReply.answer}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1">
                  {agentReply.rule_citations.map((r) => (
                    <RuleChip key={r} id={r} />
                  ))}
                </div>
                <span className="text-[11px] text-[#526071] tabular-nums">
                  Confidence {Math.round(agentReply.confidence * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
