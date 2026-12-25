"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { Category } from "@/lib/types";
import { formatBdt } from "@/lib/commerce-engine";
import { ProductArtwork } from "@/components/ProductArtwork";

const CATEGORIES: ("All" | Category)[] = ["All", "Apparel", "Electronics", "Home Goods"];

export default function ShopPage() {
  const { products, addToCart } = useStore();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | Category>("All");
  const [returnableOnly, setReturnableOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">("featured");
  const [selectedVariantByProduct, setSelectedVariantByProduct] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (returnableOnly && !p.returnable) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.subtitle.toLowerCase().includes(q) &&
        !p.origin_hub.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price_bdt - b.price_bdt);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price_bdt - a.price_bdt);
    }
    return list;
  }, [products, search, category, returnableOnly, sortBy]);

  const handleAdd = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const vId = selectedVariantByProduct[productId] || product.variants[0].id;
    const res = addToCart(product, vId, 1);
    setToast(res.message);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#0E7C5B] bg-[#0F1A24] px-4 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F1A24]">
            Storefront catalog
          </h1>
          <p className="mt-1.5 text-sm text-[#4A5568]">
            Synthetic Demo Data · {products.length} Dhaka SME SKUs across Apparel, Electronics,
            and Home Goods. Live stock protected by RULE-06.
          </p>
        </div>
        <Link
          href="/cart"
          className="rounded-lg border border-[#1B3B6F] bg-white px-4 py-2 text-xs font-semibold text-[#1B3B6F] hover:bg-[#EEF2F8]"
        >
          View shopping cart
        </Link>
      </div>

      {/* Filters */}
      <div className="editorial-card p-4 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-[#1B3B6F] text-white"
                  : "bg-[#F7F6F2] text-[#3B4A5A] hover:bg-[#EEF2F8]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Jamdani, PowerBank, Dhaka..."
              className="rounded-md border border-[#D5DCE8] bg-white pl-8 pr-3 py-1.5 text-xs text-[#0F1A24] focus:border-[#1B3B6F] focus:outline-none w-56"
            />
          </div>

          <label className="flex items-center gap-1.5 text-xs text-[#3B4A5A] cursor-pointer">
            <input
              type="checkbox"
              checked={returnableOnly}
              onChange={(e) => setReturnableOnly(e.target.checked)}
              className="rounded border-[#CBD5E1]"
            />
            <span>7-day returnable only</span>
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-md border border-[#D5DCE8] bg-white px-2.5 py-1.5 text-xs text-[#0F1A24]"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to high</option>
            <option value="price_desc">Price: High to low</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => {
          const activeVariantId =
            selectedVariantByProduct[product.id] || product.variants[0].id;
          const activeVariant =
            product.variants.find((v) => v.id === activeVariantId) ||
            product.variants[0];
          const unitPrice = product.price_bdt + (activeVariant.price_delta_bdt || 0);

          return (
            <article
              key={product.id}
              className="editorial-card flex flex-col overflow-hidden"
            >
              <Link href={`/product/${product.slug}`} className="block p-3 pb-0">
                <ProductArtwork product={product} compact />
              </Link>
              <div className="flex flex-1 flex-col p-4 space-y-3">
                <div>
                  <Link
                    href={`/product/${product.slug}`}
                    className="font-serif text-lg font-semibold text-[#0F1A24] hover:text-[#1B3B6F]"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-[#526071]">{product.subtitle}</p>
                </div>

                {/* Variant Picker */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-medium text-[#526071]">
                    Select variant ({activeVariant.available_qty} available · SKU {activeVariant.sku})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() =>
                          setSelectedVariantByProduct((prev) => ({
                            ...prev,
                            [product.id]: v.id,
                          }))
                        }
                        className={`rounded border px-2 py-1 text-[11px] font-medium ${
                          v.id === activeVariant.id
                            ? "border-[#1B3B6F] bg-[#EEF2F8] text-[#1B3B6F]"
                            : "border-[#DCE1EA] text-[#3B4A5A] hover:bg-[#F7F6F2]"
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {product.returnable ? (
                    <span className="rounded bg-[#E6F5EF] px-2 py-0.5 text-[#0E7C5B]">
                      7-day return (RULE-09)
                    </span>
                  ) : (
                    <span className="rounded bg-[#FDF3E3] px-2 py-0.5 text-[#B4690E]">
                      Non-returnable hygiene/perishable
                    </span>
                  )}
                  <span className="rounded bg-[#F4F6FA] px-2 py-0.5 text-[#3B4A5A]">
                    {product.vat_applicable ? "7.5% VAT" : "0% VAT"}
                  </span>
                </div>

                <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-[#EEF0F4]">
                  <div>
                    <span className="text-base font-semibold text-[#0F1A24] tabular-nums">
                      {formatBdt(unitPrice)}
                    </span>
                    {product.compare_at_bdt && (
                      <span className="ml-1.5 text-xs text-[#8A94A6] line-through tabular-nums">
                        {formatBdt(product.compare_at_bdt)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/product/${product.slug}`}
                      className="rounded-md border border-[#DCE1EA] px-2.5 py-1.5 text-xs font-medium text-[#3B4A5A] hover:bg-[#F7F6F2]"
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      disabled={activeVariant.available_qty <= 0}
                      onClick={() => handleAdd(product.id)}
                      className="rounded-md bg-[#1B3B6F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#142D57] disabled:opacity-50"
                    >
                      {activeVariant.available_qty > 0 ? "Add to cart" : "Out of stock"}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="editorial-card p-10 text-center space-y-2">
          <p className="font-serif text-lg font-semibold">No matching products found</p>
          <p className="text-sm text-[#526071]">
            Clear your search or category filter to view all 12 Dhaka SME catalog items.
          </p>
        </div>
      )}
    </div>
  );
}
