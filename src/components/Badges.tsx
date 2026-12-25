import React from "react";
import { OrderStatus, RiskLevel, RuleId } from "@/lib/types";

export function RiskBadge({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    low: "bg-[#E6F5EF] text-[#0E7C5B] border-[#BCE3D4]",
    medium: "bg-[#FDF3E3] text-[#B4690E] border-[#F0D3A1]",
    high: "bg-[#FBEAEA] text-[#B8292F] border-[#EFC2C4]",
  };
  const labels: Record<RiskLevel, string> = {
    low: "Low risk",
    medium: "Medium risk",
    high: "High risk",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${styles[level]}`}
    >
      {labels[level]}
    </span>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<OrderStatus, { label: string; cls: string }> = {
    pending_triage: {
      label: "Pending triage",
      cls: "bg-[#FBEAEA] text-[#B8292F] border-[#EFC2C4]",
    },
    clarification_hold: {
      label: "Address hold",
      cls: "bg-[#FDF3E3] text-[#B4690E] border-[#F0D3A1]",
    },
    advance_requested: {
      label: "10% advance needed",
      cls: "bg-[#FDF3E3] text-[#B4690E] border-[#F0D3A1]",
    },
    confirmed: {
      label: "Confirmed",
      cls: "bg-[#EBF1FA] text-[#1B3B6F] border-[#C5D5EE]",
    },
    dispatched: {
      label: "Dispatched",
      cls: "bg-[#EBF1FA] text-[#1B3B6F] border-[#C5D5EE]",
    },
    delivered: {
      label: "Delivered",
      cls: "bg-[#E6F5EF] text-[#0E7C5B] border-[#BCE3D4]",
    },
    rto_returned: {
      label: "RTO returned",
      cls: "bg-[#FBEAEA] text-[#B8292F] border-[#EFC2C4]",
    },
    cancelled: {
      label: "Cancelled",
      cls: "bg-[#F1F3F6] text-[#4A5568] border-[#D8DEE9]",
    },
  };
  const item = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${item.cls}`}
    >
      {item.label}
    </span>
  );
}

export function RuleChip({ id }: { id: RuleId }) {
  const isEdge = id.startsWith("EDGE");
  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
        isEdge
          ? "border-[#F0D3A1] bg-[#FDF3E3] text-[#B4690E]"
          : "border-[#D5DCE8] bg-[#F4F6FA] text-[#1B3B6F]"
      }`}
    >
      {id}
    </span>
  );
}
