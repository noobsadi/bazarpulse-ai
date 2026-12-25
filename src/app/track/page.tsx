"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Package, Search, Truck } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatBdt, getZoneLabel } from "@/lib/commerce-engine";
import { RiskBadge, RuleChip, StatusBadge } from "@/components/Badges";

export default function TrackPage() {
  const { orders } = useStore();
  const [query, setQuery] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.id || "");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.tracking_id.toLowerCase().includes(q) ||
        o.buyer_name.toLowerCase().includes(q)
    );
  }, [orders, query]);

  const activeOrder =
    orders.find((o) => o.id === selectedOrderId) || filtered[0] || orders[0];

  const steps = activeOrder
    ? [
        { label: "Order placed", done: true },
        { label: "AI address & COD triage", done: true },
        {
          label: "Confirmed & stock reserved (RULE-06)",
          done: ["confirmed", "dispatched", "delivered", "rto_returned"].includes(
            activeOrder.status
          ),
        },
        {
          label: `Courier handoff (${activeOrder.courier})`,
          done: ["dispatched", "delivered", "rto_returned"].includes(activeOrder.status),
        },
        {
          label:
            activeOrder.status === "rto_returned" ? "RTO returned" : "Delivered",
          done: ["delivered", "rto_returned"].includes(activeOrder.status),
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="border-b border-[#DCE1EA] pb-5">
        <h1 className="font-serif text-3xl font-semibold text-[#0F1A24]">
          Order tracking &amp; digital invoice
        </h1>
        <p className="mt-1 text-sm text-[#4A5568]">
          Lookup any synthetic demo order by order ID or Steadfast / Pathao / RedX tracking ID.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Order Picker */}
        <div className="lg:col-span-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ORD-2026-901 or BP-PTH..."
              className="w-full rounded-lg border border-[#D5DCE8] bg-white pl-9 pr-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {filtered.map((ord) => (
              <button
                key={ord.id}
                type="button"
                onClick={() => setSelectedOrderId(ord.id)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  activeOrder?.id === ord.id
                    ? "border-[#1B3B6F] bg-[#EEF2F8]"
                    : "border-[#E2E5EC] bg-white hover:bg-[#F7F6F2]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0F1A24] tabular-nums">
                    {ord.id}
                  </span>
                  <StatusBadge status={ord.status} />
                </div>
                <p className="mt-1 text-xs text-[#4A5568] truncate">{ord.buyer_name}</p>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#64748B] tabular-nums">
                  <span>{ord.tracking_id}</span>
                  <span className="font-semibold text-[#0F1A24]">
                    {formatBdt(ord.pricing.grand_total_bdt)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Invoice & Progress */}
        {activeOrder && (
          <div className="lg:col-span-8 editorial-panel p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E5EC] pb-4">
              <div>
                <p className="text-xs text-[#526071] tabular-nums">
                  Tracking ID: <strong>{activeOrder.tracking_id}</strong> · Manifest:{" "}
                  <strong>{activeOrder.manifest_batch}</strong>
                </p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#0F1A24]">
                  Invoice {activeOrder.id}
                </h2>
                <p className="text-xs text-[#526071]">{activeOrder.triage.sla_target}</p>
              </div>
              <div className="flex items-center gap-2">
                <RiskBadge level={activeOrder.triage.risk_level} />
                <StatusBadge status={activeOrder.status} />
              </div>
            </div>

            {/* Stepper */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {steps.map((s) => (
                <div
                  key={s.label}
                  className={`rounded-lg border p-2.5 text-xs ${
                    s.done
                      ? "border-[#BCE3D4] bg-[#E6F5EF] text-[#0E7C5B]"
                      : "border-[#E2E5EC] bg-[#F7F6F2] text-[#64748B]"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 mb-1" />
                  <p className="font-medium leading-snug">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Delivery & Payment Details */}
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-4 space-y-1">
                <p className="font-semibold text-[#0F1A24] flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-[#1B3B6F]" />
                  <span>Normalized delivery destination</span>
                </p>
                <p className="text-[#3B4A5A]">{activeOrder.address.normalized_address}</p>
                <p className="text-[#526071]">
                  Zone: {getZoneLabel(activeOrder.address.zone)} · Courier:{" "}
                  {activeOrder.courier}
                </p>
              </div>
              <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-4 space-y-1">
                <p className="font-semibold text-[#0F1A24] flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-[#1B3B6F]" />
                  <span>Payment &amp; buyer profile</span>
                </p>
                <p className="text-[#3B4A5A]">
                  {activeOrder.buyer_name} ({activeOrder.buyer_phone_hash})
                </p>
                <p className="text-[#526071] tabular-nums">
                  Method: {activeOrder.payment_method.replace(/_/g, " ").toUpperCase()} ·
                  Advance paid: {formatBdt(activeOrder.advance_paid_bdt)}
                </p>
              </div>
            </div>

            {/* Line Items */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E5EC] text-[#526071]">
                    <th className="py-2 font-medium">Item</th>
                    <th className="py-2 font-medium">SKU</th>
                    <th className="py-2 font-medium text-right">Qty</th>
                    <th className="py-2 font-medium text-right">Unit</th>
                    <th className="py-2 font-medium text-right">Line total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF0F4]">
                  {activeOrder.items.map((item) => (
                    <tr key={item.sku}>
                      <td className="py-2.5 font-medium text-[#0F1A24]">
                        {item.name} ({item.variant_label})
                      </td>
                      <td className="py-2.5 tabular-nums text-[#526071]">{item.sku}</td>
                      <td className="py-2.5 text-right tabular-nums">{item.qty}</td>
                      <td className="py-2.5 text-right tabular-nums">
                        {formatBdt(item.unit_price_bdt)}
                      </td>
                      <td className="py-2.5 text-right font-semibold tabular-nums">
                        {formatBdt(item.unit_price_bdt * item.qty)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#E2E5EC] pt-4">
              <div className="flex flex-wrap gap-1">
                {activeOrder.triage.triggered_rules.map((r) => (
                  <RuleChip key={r} id={r} />
                ))}
              </div>
              <dl className="w-64 space-y-1 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#526071]">Discount</dt>
                  <dd className="tabular-nums text-[#0E7C5B]">
                    -{formatBdt(activeOrder.pricing.discount_bdt)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#526071]">7.5% VAT</dt>
                  <dd className="tabular-nums">{formatBdt(activeOrder.pricing.vat_bdt)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#526071]">Shipping</dt>
                  <dd className="tabular-nums">
                    {activeOrder.pricing.free_shipping_applied
                      ? "Free"
                      : formatBdt(activeOrder.pricing.shipping_bdt)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#DCE1EA] pt-1.5 text-sm font-semibold">
                  <dt>Grand total</dt>
                  <dd className="tabular-nums">
                    {formatBdt(activeOrder.pricing.grand_total_bdt)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
