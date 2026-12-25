"use client";

import React, { useMemo, useState } from "react";
import { FileSearch, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { formatBdt } from "@/lib/commerce-engine";
import { RiskBadge, RuleChip } from "@/components/Badges";

export default function AuditLogPage() {
  const { auditLogs, metrics } = useStore();
  const [riskFilter, setRiskFilter] = useState<"all" | "low" | "medium" | "high">("all");
  const [ruleSearch, setRuleSearch] = useState("");

  const filteredLogs = useMemo(() => {
    const q = ruleSearch.trim().toUpperCase();
    return auditLogs.filter((entry) => {
      if (riskFilter !== "all" && entry.risk_level !== riskFilter) return false;
      if (
        q &&
        !entry.order_id.toUpperCase().includes(q) &&
        !entry.rule_citations.some((r) => r.includes(q)) &&
        !entry.action.toUpperCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [auditLogs, riskFilter, ruleSearch]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="border-b border-[#DCE1EA] pb-5">
        <h1 className="font-serif text-3xl font-semibold text-[#0F1A24]">
          Decision audit log &amp; RTO impact tracker
        </h1>
        <p className="mt-1 text-sm text-[#4A5568]">
          Immutable record of every Agent A, Agent B, and Merchant Ops decision with rule
          citations, confidence scores, and triage latency. Synthetic Demo Data.
        </p>
      </div>

      {/* Goal Progress Strip */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="editorial-panel p-5 space-y-2">
          <p className="text-xs font-medium text-[#526071]">
            Success metric 1 · COD RTO Rate (Projection)
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-semibold text-[#0E7C5B] tabular-nums">
              {metrics.currentRtoRatePct}%
            </span>
            <span className="text-xs text-[#64748B]">
              down from 22.0% Baseline Estimate (target &lt;= 9.0%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#E2E5EC] overflow-hidden">
            <div
              className="h-full bg-[#0E7C5B]"
              style={{ width: `${Math.min(100, (metrics.currentRtoRatePct / 22) * 100)}%` }}
            />
          </div>
        </div>

        <div className="editorial-panel p-5 space-y-2">
          <p className="text-xs font-medium text-[#526071]">
            Success metric 2 · Order Triage Latency
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-semibold text-[#1B3B6F] tabular-nums">
              {metrics.avgTriageSeconds}s
            </span>
            <span className="text-xs text-[#64748B]">
              down from 5.0 min (300s) manual calls (target &lt; 30s)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#E2E5EC] overflow-hidden">
            <div
              className="h-full bg-[#1B3B6F]"
              style={{ width: `${Math.min(100, (metrics.avgTriageSeconds / 30) * 100)}%` }}
            />
          </div>
        </div>

        <div className="editorial-panel p-5 space-y-2">
          <p className="text-xs font-medium text-[#526071]">
            Projected Courier Savings (Monthly Projection)
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-3xl font-semibold text-[#0F1A24] tabular-nums">
              {formatBdt(metrics.projectedCourierSavedBdt)}
            </span>
            <span className="text-xs text-[#64748B]">
              at BDT 70–130 saved per prevented RTO
            </span>
          </div>
          <p className="text-xs text-[#0E7C5B] flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{auditLogs.length} audited decisions logged</span>
          </p>
        </div>
      </div>

      {/* Filters & Log Table */}
      <div className="editorial-panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileSearch className="h-4 w-4 text-[#1B3B6F]" />
            <h2 className="font-serif text-lg font-semibold text-[#0F1A24]">
              Audited decisions ({filteredLogs.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["all", "low", "medium", "high"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setRiskFilter(lvl)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  riskFilter === lvl
                    ? "bg-[#1B3B6F] text-white"
                    : "bg-[#F7F6F2] text-[#3B4A5A]"
                }`}
              >
                {lvl === "all" ? "All risks" : `${lvl} risk`}
              </button>
            ))}
            <input
              type="text"
              value={ruleSearch}
              onChange={(e) => setRuleSearch(e.target.value)}
              placeholder="Filter RULE-04, EDGE-01, ORD-..."
              className="rounded-md border border-[#D5DCE8] px-3 py-1 text-xs w-56"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E5EC] text-[#526071]">
                <th className="py-2 pr-3 font-medium">Audit ID / Order</th>
                <th className="py-2 pr-3 font-medium">Actor &amp; Action</th>
                <th className="py-2 pr-3 font-medium">Summary</th>
                <th className="py-2 pr-3 font-medium">Citations</th>
                <th className="py-2 pr-3 font-medium">Risk &amp; Confidence</th>
                <th className="py-2 font-medium text-right">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F4]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="align-top">
                  <td className="py-3 pr-3 tabular-nums">
                    <p className="font-semibold text-[#0F1A24]">{log.order_id}</p>
                    <p className="text-[11px] text-[#64748B]">{log.id}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <p className="font-medium text-[#1B3B6F]">{log.actor}</p>
                    <p className="text-[#0F1A24]">{log.action}</p>
                  </td>
                  <td className="py-3 pr-3 max-w-xs text-[#3B4A5A]">{log.summary}</td>
                  <td className="py-3 pr-3">
                    <div className="flex flex-wrap gap-1 max-w-[170px]">
                      {log.rule_citations.map((r) => (
                        <RuleChip key={r} id={r} />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-3 space-y-1">
                    <RiskBadge level={log.risk_level} />
                    <p className="text-[11px] text-[#526071] tabular-nums">
                      Conf: {Math.round(log.confidence * 100)}%
                    </p>
                  </td>
                  <td className="py-3 text-right tabular-nums text-[#526071]">
                    {(log.triage_duration_ms / 1000).toFixed(2)}s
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
