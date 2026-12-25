"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  ShieldAlert,
  TrendingDown,
  Truck,
} from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatBdt } from "@/lib/commerce-engine";
import { RiskBadge, RuleChip, StatusBadge } from "@/components/Badges";

export default function MerchantOpsPage() {
  const {
    orders,
    metrics,
    approveOrder,
    markAdvancePaidAndApprove,
    dispatchOrder,
    markDelivered,
    markRtoReturned,
    cancelOrder,
    resetDemoData,
  } = useStore();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const visibleOrders =
    statusFilter === "all"
      ? orders
      : statusFilter === "holds"
      ? orders.filter((o) =>
          ["pending_triage", "clarification_hold", "advance_requested"].includes(o.status)
        )
      : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0F1A24]">
            Merchant Operations Command
          </h1>
          <p className="mt-1 text-sm text-[#4A5568]">
            Synthetic Demo Data · Live COD RTO reduction &amp; dispatch SLA tracking for
            Dhaka SME merchants.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/triage"
            className="rounded-lg bg-[#1B3B6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142D57]"
          >
            Review {metrics.pendingTriageCount} held order(s)
          </Link>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5DCE8] bg-white px-3 py-2 text-xs font-medium text-[#3B4A5A] hover:bg-[#F7F6F2]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset demo data</span>
          </button>
        </div>
      </div>

      {/* KPI Scorecard */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="editorial-panel p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#526071]">
            <span>COD RTO rate (Projection)</span>
            <TrendingDown className="h-4 w-4 text-[#0E7C5B]" />
          </div>
          <p className="font-serif text-3xl font-semibold text-[#0E7C5B] tabular-nums">
            {metrics.currentRtoRatePct}%
          </p>
          <p className="text-xs text-[#526071]">
            Baseline Estimate: 22.0% · Target: &lt;= 9.0%
          </p>
        </div>

        <div className="editorial-panel p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#526071]">
            <span>Order-to-dispatch triage</span>
            <Clock className="h-4 w-4 text-[#1B3B6F]" />
          </div>
          <p className="font-serif text-3xl font-semibold text-[#1B3B6F] tabular-nums">
            {metrics.avgTriageSeconds}s
          </p>
          <p className="text-xs text-[#526071]">
            Baseline: 5.0 min (300s) · Target: &lt; 30s
          </p>
        </div>

        <div className="editorial-panel p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#526071]">
            <span>Orders awaiting human gate</span>
            <ShieldAlert className="h-4 w-4 text-[#B4690E]" />
          </div>
          <p className="font-serif text-3xl font-semibold text-[#B4690E] tabular-nums">
            {metrics.pendingTriageCount}
          </p>
          <p className="text-xs text-[#526071]">
            {metrics.autoApprovedCount} of {metrics.totalOrders} auto-approved
          </p>
        </div>

        <div className="editorial-panel p-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#526071]">
            <span>Monthly margin saved (Projection)</span>
            <CheckCircle2 className="h-4 w-4 text-[#0E7C5B]" />
          </div>
          <p className="font-serif text-3xl font-semibold text-[#0F1A24] tabular-nums">
            {formatBdt(metrics.projectedMonthlyMarginSavedBdt)}
          </p>
          <p className="text-xs text-[#526071]">
            Includes {formatBdt(metrics.projectedCourierSavedBdt)} courier fee savings
          </p>
        </div>
      </div>

      {/* Live Order Management Table */}
      <div className="editorial-panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-semibold text-[#0F1A24]">
            Live order queue &amp; dispatch actions
          </h2>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              ["all", "All orders"],
              ["holds", "Held / Needs review"],
              ["confirmed", "Confirmed"],
              ["dispatched", "Dispatched"],
              ["delivered", "Delivered"],
              ["rto_returned", "RTO returned"],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={`rounded-md px-2.5 py-1 font-medium ${
                  statusFilter === val
                    ? "bg-[#1B3B6F] text-white"
                    : "bg-[#F7F6F2] text-[#3B4A5A] hover:bg-[#EEF2F8]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E5EC] text-[#526071]">
                <th className="py-2.5 pr-3 font-medium">Order / Buyer</th>
                <th className="py-2.5 pr-3 font-medium">Destination &amp; Courier</th>
                <th className="py-2.5 pr-3 font-medium">Total &amp; Payment</th>
                <th className="py-2.5 pr-3 font-medium">Risk &amp; Rules</th>
                <th className="py-2.5 pr-3 font-medium">Status</th>
                <th className="py-2.5 font-medium text-right">Ops Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F4]">
              {visibleOrders.map((order) => (
                <tr key={order.id} className="align-top">
                  <td className="py-3 pr-3">
                    <Link
                      href={`/track?id=${order.tracking_id}`}
                      className="font-semibold text-[#1B3B6F] hover:underline tabular-nums"
                    >
                      {order.id}
                    </Link>
                    <p className="text-[#0F1A24]">{order.buyer_name}</p>
                    <p className="text-[11px] text-[#64748B] tabular-nums">
                      {order.buyer_phone_hash}
                    </p>
                  </td>
                  <td className="py-3 pr-3 max-w-[220px]">
                    <p className="text-[#0F1A24] line-clamp-2">
                      {order.address.normalized_address}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#526071] flex items-center gap-1">
                      <Truck className="h-3 w-3" />
                      <span>
                        {order.courier} · {order.tracking_id}
                      </span>
                    </p>
                  </td>
                  <td className="py-3 pr-3 tabular-nums">
                    <p className="font-semibold text-[#0F1A24]">
                      {formatBdt(order.pricing.grand_total_bdt)}
                    </p>
                    <p className="text-[11px] text-[#526071]">
                      {order.payment_method.replace(/_/g, " ").toUpperCase()}
                    </p>
                    {order.advance_paid_bdt > 0 && (
                      <p className="text-[11px] text-[#0E7C5B]">
                        Paid: {formatBdt(order.advance_paid_bdt)}
                      </p>
                    )}
                  </td>
                  <td className="py-3 pr-3 space-y-1">
                    <RiskBadge level={order.triage.risk_level} />
                    <div className="flex flex-wrap gap-1 max-w-[180px]">
                      {order.triage.triggered_rules.slice(0, 3).map((r) => (
                        <RuleChip key={r} id={r} />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <StatusBadge status={order.status} />
                    <p className="mt-1 text-[11px] text-[#64748B]">
                      {order.stock_reserved ? "Stock reserved" : "Stock unreserved"}
                    </p>
                  </td>
                  <td className="py-3 text-right">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {(order.status === "pending_triage" ||
                        order.status === "advance_requested") && (
                        <>
                          <button
                            type="button"
                            onClick={() => markAdvancePaidAndApprove(order.id)}
                            className="rounded bg-[#0E7C5B] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0B6247]"
                          >
                            Verify 10% Advance
                          </button>
                          <button
                            type="button"
                            onClick={() => approveOrder(order.id)}
                            className="rounded border border-[#1B3B6F] px-2 py-1 text-[11px] font-semibold text-[#1B3B6F]"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => cancelOrder(order.id)}
                            className="rounded border border-[#EFC2C4] px-2 py-1 text-[11px] font-medium text-[#B8292F]"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {order.status === "clarification_hold" && (
                        <Link
                          href="/triage"
                          className="rounded bg-[#B4690E] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Clarify address
                        </Link>
                      )}
                      {order.status === "confirmed" && (
                        <button
                          type="button"
                          onClick={() => dispatchOrder(order.id)}
                          className="rounded bg-[#1B3B6F] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#142D57]"
                        >
                          Dispatch courier
                        </button>
                      )}
                      {order.status === "dispatched" && (
                        <>
                          <button
                            type="button"
                            onClick={() => markDelivered(order.id)}
                            className="rounded bg-[#0E7C5B] px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            Mark delivered
                          </button>
                          <button
                            type="button"
                            onClick={() => markRtoReturned(order.id)}
                            className="rounded border border-[#EFC2C4] px-2 py-1 text-[11px] font-medium text-[#B8292F]"
                          >
                            Log RTO
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
