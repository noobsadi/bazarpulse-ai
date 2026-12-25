"use client";

import React, { useMemo, useState } from "react";
import { Download, PackageCheck, Truck } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatBdt } from "@/lib/commerce-engine";
import { CourierPartner } from "@/lib/types";
import { StatusBadge } from "@/components/Badges";

export default function InventoryPage() {
  const { products, orders } = useStore();
  const [selectedCourier, setSelectedCourier] = useState<"All" | CourierPartner>("All");
  const [copied, setCopied] = useState(false);

  const manifestOrders = useMemo(() => {
    const ready = orders.filter((o) =>
      ["confirmed", "dispatched"].includes(o.status)
    );
    if (selectedCourier === "All") return ready;
    return ready.filter((o) => o.courier === selectedCourier);
  }, [orders, selectedCourier]);

  const csvManifest = useMemo(() => {
    const header = "OrderID,TrackingID,Courier,BuyerName,NormalizedAddress,COD_Due_BDT,SLA";
    const rows = manifestOrders.map((o) => {
      const codDue =
        o.payment_method === "cod"
          ? Math.max(0, o.pricing.grand_total_bdt - o.advance_paid_bdt)
          : 0;
      return `"${o.id}","${o.tracking_id}","${o.courier}","${o.buyer_name}","${o.address.normalized_address}",${codDue},"${o.triage.sla_target}"`;
    });
    return [header, ...rows].join("\n");
  }, [manifestOrders]);

  const handleCopyCsv = async () => {
    try {
      await navigator.clipboard.writeText(csvManifest);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-10">
      <div className="border-b border-[#DCE1EA] pb-5">
        <h1 className="font-serif text-3xl font-semibold text-[#0F1A24]">
          Inventory &amp; courier manifest hub
        </h1>
        <p className="mt-1 text-sm text-[#4A5568]">
          Atomic stock reservation (RULE-06) prevents flash-sale overselling. Confirmed
          parcels auto-format for Steadfast, Pathao, and RedX manifests (RULE-12).
        </p>
      </div>

      {/* Atomic SKU Inventory Table */}
      <section className="editorial-panel p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#0F1A24] flex items-center gap-2">
            <PackageCheck className="h-5 w-5 text-[#1B3B6F]" />
            <span>Live SKU stock ledger (RULE-06)</span>
          </h2>
          <span className="text-xs text-[#526071]">
            Synthetic Demo Data · Decrements atomically on order confirmation
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E5EC] text-[#526071]">
                <th className="py-2 pr-3 font-medium">Product &amp; Hub</th>
                <th className="py-2 pr-3 font-medium">Variant / SKU</th>
                <th className="py-2 pr-3 font-medium text-right">Unit Price</th>
                <th className="py-2 pr-3 font-medium text-right">Available</th>
                <th className="py-2 pr-3 font-medium text-right">Reserved</th>
                <th className="py-2 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F4]">
              {products.flatMap((prod) =>
                prod.variants.map((v) => {
                  const low = v.available_qty <= 5;
                  return (
                    <tr key={v.sku}>
                      <td className="py-2.5 pr-3">
                        <p className="font-medium text-[#0F1A24]">{prod.name}</p>
                        <p className="text-[11px] text-[#64748B]">{prod.origin_hub}</p>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="font-medium text-[#0F1A24]">{v.label}</span>
                        <span className="ml-2 text-[11px] text-[#64748B] tabular-nums">
                          {v.sku}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">
                        {formatBdt(prod.price_bdt + (v.price_delta_bdt || 0))}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">
                        {v.available_qty}
                      </td>
                      <td className="py-2.5 pr-3 text-right text-[#1B3B6F] tabular-nums">
                        {v.reserved_qty}
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[11px] font-medium ${
                            v.available_qty === 0
                              ? "bg-[#FBEAEA] text-[#B8292F]"
                              : low
                              ? "bg-[#FDF3E3] text-[#B4690E]"
                              : "bg-[#E6F5EF] text-[#0E7C5B]"
                          }`}
                        >
                          {v.available_qty === 0
                            ? "Sold out"
                            : low
                            ? "Low stock"
                            : "Healthy"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Steadfast / Pathao / RedX Manifest Builder */}
      <section className="editorial-panel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#0F1A24] flex items-center gap-2">
              <Truck className="h-5 w-5 text-[#0E7C5B]" />
              <span>Steadfast / Pathao / RedX Courier Manifest (RULE-12)</span>
            </h2>
            <p className="text-xs text-[#526071]">
              Only confirmed or dispatched orders with reserved stock appear in the courier
              manifest.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Pathao", "Steadfast", "RedX"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCourier(c)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                  selectedCourier === c
                    ? "bg-[#1B3B6F] text-white"
                    : "bg-[#F7F6F2] text-[#3B4A5A]"
                }`}
              >
                {c}
              </button>
            ))}
            <button
              type="button"
              onClick={handleCopyCsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#1B3B6F] bg-white px-3 py-1.5 text-xs font-semibold text-[#1B3B6F] hover:bg-[#EEF2F8]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{copied ? "Copied CSV" : "Copy CSV Manifest"}</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E5EC] text-[#526071]">
                <th className="py-2 pr-3 font-medium">Order / Tracking</th>
                <th className="py-2 pr-3 font-medium">Courier</th>
                <th className="py-2 pr-3 font-medium">Normalized Address</th>
                <th className="py-2 pr-3 font-medium text-right">COD Collect</th>
                <th className="py-2 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F4]">
              {manifestOrders.map((o) => {
                const codDue =
                  o.payment_method === "cod"
                    ? Math.max(0, o.pricing.grand_total_bdt - o.advance_paid_bdt)
                    : 0;
                return (
                  <tr key={o.id}>
                    <td className="py-2.5 pr-3 tabular-nums">
                      <p className="font-semibold text-[#0F1A24]">{o.id}</p>
                      <p className="text-[11px] text-[#64748B]">{o.tracking_id}</p>
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-[#1B3B6F]">{o.courier}</td>
                    <td className="py-2.5 pr-3 text-[#3B4A5A]">
                      {o.address.normalized_address}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">
                      {formatBdt(codDue)}
                    </td>
                    <td className="py-2.5 text-right">
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
