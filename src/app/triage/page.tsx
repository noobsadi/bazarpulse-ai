"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatBdt } from "@/lib/commerce-engine";
import { RiskBadge, RuleChip, StatusBadge } from "@/components/Badges";

export default function TriageWorkbenchPage() {
  const {
    orders,
    approveOrder,
    markAdvancePaidAndApprove,
    resolveAddressHold,
    cancelOrder,
  } = useStore();

  const [addressEdits, setAddressEdits] = useState<Record<string, string>>({});

  const heldOrders = orders.filter((o) =>
    ["pending_triage", "clarification_hold", "advance_requested"].includes(o.status)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1EA] pb-5">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#0F1A24]">
            COD risk &amp; human approval workbench
          </h1>
          <p className="mt-1 text-sm text-[#4A5568]">
            Orders paused by RULE-03 (&gt; BDT 5,000 COD), RULE-04 (Repeat RTO), RULE-05 /
            EDGE-01 (Incomplete address), or RULE-07 / EDGE-04 (Duplicate velocity).
          </p>
        </div>
        <Link
          href="/checkout"
          className="rounded-lg border border-[#1B3B6F] bg-white px-4 py-2 text-xs font-semibold text-[#1B3B6F] hover:bg-[#EEF2F8]"
        >
          Simulate new checkout order
        </Link>
      </div>

      {heldOrders.length === 0 ? (
        <div className="editorial-panel p-10 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#0E7C5B]" />
          <h2 className="font-serif text-2xl font-semibold text-[#0F1A24]">
            Triage queue clear
          </h2>
          <p className="text-sm text-[#526071]">
            All held COD orders have been resolved. Place a repeat-RTO or incomplete-address
            order in Checkout to test another hold.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link
              href="/checkout"
              className="rounded-lg bg-[#1B3B6F] px-4 py-2 text-xs font-semibold text-white"
            >
              Test in Checkout
            </Link>
            <Link
              href="/audit"
              className="rounded-lg border border-[#DCE1EA] px-4 py-2 text-xs font-medium text-[#3B4A5A]"
            >
              View Audit Log
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {heldOrders.map((order) => {
            const editVal =
              addressEdits[order.id] ??
              (order.status === "clarification_hold"
                ? `${order.address.raw_input}, Sector 7, Road 12, House 9, Near Azampur Bus Stand`
                : order.address.raw_input);

            return (
              <article key={order.id} className="editorial-panel p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E5EC] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-serif text-xl font-semibold text-[#0F1A24] tabular-nums">
                        {order.id}
                      </h2>
                      <RiskBadge level={order.triage.risk_level} />
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-xs text-[#526071]">
                      {order.buyer_name} ({order.buyer_phone_hash}) · Total:{" "}
                      <strong className="text-[#0F1A24] tabular-nums">
                        {formatBdt(order.pricing.grand_total_bdt)}
                      </strong>{" "}
                      · Risk Score:{" "}
                      <strong className="tabular-nums">{order.triage.risk_score}/100</strong>
                    </p>
                  </div>
                  <span className="text-xs text-[#526071] tabular-nums">
                    AI triage latency: {(order.triage.triage_duration_ms / 1000).toFixed(2)}s
                  </span>
                </div>

                <div className="grid gap-4 md:grid-cols-2 text-xs">
                  <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-4 space-y-2">
                    <p className="font-semibold text-[#0F1A24] flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4 text-[#B8292F]" />
                      <span>Agent B Risk Findings</span>
                    </p>
                    <ul className="space-y-1.5 text-[#3B4A5A]">
                      {order.triage.rationale.map((r, i) => (
                        <li key={i}>• {r}</li>
                      ))}
                    </ul>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {order.triage.triggered_rules.map((r) => (
                        <RuleChip key={r} id={r} />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E2E5EC] p-4 space-y-2">
                    <p className="font-semibold text-[#0F1A24]">
                      Agent A Address Extraction ({order.address.language_detected})
                    </p>
                    <p className="text-[#3B4A5A]">
                      Raw: &ldquo;{order.address.raw_input}&rdquo;
                    </p>
                    <p className="text-[#0F1A24] font-medium">
                      Normalized: {order.address.normalized_address}
                    </p>
                    <p className="text-[#526071]">
                      Note intent: {order.address.buyer_note_intent} · Completeness:{" "}
                      <strong className="tabular-nums">
                        {order.address.completeness_score}%
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Address Clarification Form for EDGE-01 */}
                {order.status === "clarification_hold" && (
                  <div className="rounded-lg border border-[#F0D3A1] bg-[#FDF3E3] p-4 space-y-2 text-xs">
                    <p className="font-semibold text-[#92540B]">
                      EDGE-01 Address Clarification — enter verified road/house or landmark
                      after calling buyer:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={editVal}
                        onChange={(e) =>
                          setAddressEdits((prev) => ({
                            ...prev,
                            [order.id]: e.target.value,
                          }))
                        }
                        className="flex-1 min-w-[240px] rounded-md border border-[#E0B973] bg-white px-3 py-2 text-xs text-[#0F1A24]"
                      />
                      <button
                        type="button"
                        onClick={() => resolveAddressHold(order.id, editVal)}
                        className="rounded-md bg-[#0E7C5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B6247]"
                      >
                        Re-verify address &amp; confirm
                      </button>
                    </div>
                  </div>
                )}

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E2E5EC]">
                  {order.triage.require_advance_bdt > 0 && (
                    <button
                      type="button"
                      onClick={() => markAdvancePaidAndApprove(order.id)}
                      className="rounded-lg bg-[#0E7C5B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B6247]"
                    >
                      Verify 10% bKash Sandbox Advance (
                      {formatBdt(order.triage.require_advance_bdt)}) &amp; Confirm
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      approveOrder(
                        order.id,
                        "Merchant reviewer manually approved COD after verification"
                      )
                    }
                    className="rounded-lg bg-[#1B3B6F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#142D57]"
                  >
                    Approve &amp; reserve stock (RULE-06)
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      cancelOrder(
                        order.id,
                        "Cancelled in triage workbench to prevent RTO courier loss"
                      )
                    }
                    className="rounded-lg border border-[#EFC2C4] bg-white px-4 py-2 text-xs font-semibold text-[#B8292F] hover:bg-[#FBEAEA]"
                  >
                    Cancel &amp; prevent RTO
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
