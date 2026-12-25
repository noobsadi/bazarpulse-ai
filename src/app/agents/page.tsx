"use client";

import React, { useState } from "react";
import { Bot, Play } from "lucide-react";
import { SEED_BUYER_PROFILES, SEED_PRODUCTS } from "@/lib/seed-data";
import { PaymentMethod } from "@/lib/types";
import { RiskBadge, RuleChip } from "@/components/Badges";

const TEST_SCENARIOS = [
  {
    name: "Repeat RTO Buyer (RULE-04 Block)",
    rawAddress: "Block C, Road 4, House 11, Mirpur 10, Shawrapara metro station er shamne",
    buyerNote: "Ajke bikal er moddhe urgent lagbe",
    buyerPhoneHash: "PH-SYN-2044",
    paymentMethod: "cod" as PaymentMethod,
    couponCode: "DHAKA10",
    qty: 1,
  },
  {
    name: "Loyal Buyer COD > 5,000 (RULE-11 Waiver)",
    rawAddress: "House 14, Road 9/A, Dhanmondi, Dhaka, Satmasjid Road er pashe",
    buyerNote: "Gate guard er kache call diben",
    buyerPhoneHash: "PH-SYN-1001",
    paymentMethod: "cod" as PaymentMethod,
    couponCode: "OVER35",
    qty: 3,
  },
  {
    name: "Incomplete Address (EDGE-01 Hold)",
    rawAddress: "Gazipur",
    buyerNote: "Phone korben",
    buyerPhoneHash: "PH-SYN-3092",
    paymentMethod: "cod" as PaymentMethod,
    couponCode: "",
    qty: 1,
  },
  {
    name: "Prepaid bKash Fast-Track (RULE-08)",
    rawAddress: "House 22, CDA Avenue, Agrabad, Chattogram, Hotel Agrabad er piche",
    buyerNote: "Fragile lamp pack carefully",
    buyerPhoneHash: "PH-SYN-5209",
    paymentMethod: "bkash_sandbox" as PaymentMethod,
    couponCode: "FESTIVE15",
    qty: 2,
  },
];

export default function AgentsHarnessPage() {
  // Agent B Triage State
  const [rawAddress, setRawAddress] = useState(TEST_SCENARIOS[0].rawAddress);
  const [buyerNote, setBuyerNote] = useState(TEST_SCENARIOS[0].buyerNote);
  const [buyerPhoneHash, setBuyerPhoneHash] = useState(TEST_SCENARIOS[0].buyerPhoneHash);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    TEST_SCENARIOS[0].paymentMethod
  );
  const [couponCode, setCouponCode] = useState(TEST_SCENARIOS[0].couponCode);
  const [qty, setQty] = useState(TEST_SCENARIOS[0].qty);
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageJson, setTriageJson] = useState<Record<string, unknown> | null>(null);

  // Agent A Storefront Chat State
  const [buyerQuery, setBuyerQuery] = useState(
    "If I order 2 Jamdani Panjabis to Uttara with coupon OVER35, what is the VAT, shipping, and COD advance policy?"
  );
  const [agentALoading, setAgentALoading] = useState(false);
  const [agentAJson, setAgentAJson] = useState<Record<string, unknown> | null>(null);

  const runTriageApi = async (override?: (typeof TEST_SCENARIOS)[number]) => {
    const payload = override || {
      rawAddress,
      buyerNote,
      buyerPhoneHash,
      paymentMethod,
      couponCode,
      qty,
    };
    setTriageLoading(true);
    try {
      const sample = SEED_PRODUCTS[0];
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawAddress: payload.rawAddress,
          buyerNote: payload.buyerNote,
          buyerPhoneHash: payload.buyerPhoneHash,
          paymentMethod: payload.paymentMethod,
          couponCode: payload.couponCode || null,
          items: [
            {
              product_id: sample.id,
              slug: sample.slug,
              name: sample.name,
              category: sample.category,
              variant_id: sample.variants[0].id,
              variant_label: sample.variants[0].label,
              sku: sample.variants[0].sku,
              unit_price_bdt: sample.price_bdt,
              qty: payload.qty,
              vat_applicable: true,
              returnable: true,
            },
          ],
        }),
      });
      const data = await res.json();
      setTriageJson(data);
    } finally {
      setTriageLoading(false);
    }
  };

  const runAgentAApi = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAgentALoading(true);
    try {
      const res = await fetch("/api/agent-a", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: buyerQuery,
          activeProductSlug: "dhaka-jamdani-festive-panjabi",
        }),
      });
      const data = await res.json();
      setAgentAJson(data);
    } finally {
      setAgentALoading(false);
    }
  };

  const applyPreset = (s: (typeof TEST_SCENARIOS)[number]) => {
    setRawAddress(s.rawAddress);
    setBuyerNote(s.buyerNote);
    setBuyerPhoneHash(s.buyerPhoneHash);
    setPaymentMethod(s.paymentMethod);
    setCouponCode(s.couponCode);
    setQty(s.qty);
    runTriageApi(s);
  };

  const triageObj = triageJson?.triage as
    | {
        risk_level: "low" | "medium" | "high";
        risk_score: number;
        triggered_rules: string[];
        confidence: number;
        recommended_action: string;
      }
    | undefined;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="border-b border-[#DCE1EA] pb-5">
        <h1 className="font-serif text-3xl font-semibold text-[#0F1A24]">
          Dual-Agent AI Harness (Agent A &amp; Agent B)
        </h1>
        <p className="mt-1 text-sm text-[#4A5568]">
          Zero external API keys required. Both live endpoints (<code>/api/agent-a</code> and{" "}
          <code>/api/triage</code>) run our deterministic rule-and-retrieval-grounded engine
          returning structured JSON, rule citations, and confidence scores.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Agent B: Address Extraction + COD Risk Triage API */}
        <section className="editorial-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#1B3B6F]" />
              <h2 className="font-serif text-xl font-semibold text-[#0F1A24]">
                Agent B · COD Risk &amp; Address API
              </h2>
            </div>
            <span className="rounded bg-[#E6F5EF] px-2 py-0.5 text-[11px] font-medium text-[#0E7C5B]">
              POST /api/triage
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TEST_SCENARIOS.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => applyPreset(s)}
                className="rounded border border-[#D5DCE8] bg-[#F7F6F2] px-2.5 py-1 text-[11px] font-medium text-[#1B3B6F] hover:bg-white"
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Raw Bangla/Banglish Address</label>
              <textarea
                rows={2}
                value={rawAddress}
                onChange={(e) => setRawAddress(e.target.value)}
                className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium mb-1">Synthetic Buyer Profile</label>
                <select
                  value={buyerPhoneHash}
                  onChange={(e) => setBuyerPhoneHash(e.target.value)}
                  className="w-full rounded-md border border-[#D5DCE8] bg-white px-2.5 py-2 text-xs"
                >
                  {SEED_BUYER_PROFILES.map((b) => (
                    <option key={b.phone_hash} value={b.phone_hash}>
                      {b.phone_hash} ({b.rto_count} RTO)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full rounded-md border border-[#D5DCE8] bg-white px-2.5 py-2 text-xs"
                >
                  <option value="cod">COD</option>
                  <option value="bkash_sandbox">bKash Sandbox (Prepaid)</option>
                  <option value="nagad_sandbox">Nagad Sandbox (Prepaid)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium mb-1">Coupon Code</label>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Qty (BDT 2,850/unit)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => runTriageApi()}
              disabled={triageLoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B3B6F] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#142D57]"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{triageLoading ? "Running Agent B..." : "Run Agent B Triage"}</span>
            </button>
          </div>

          {triageObj && (
            <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <RiskBadge level={triageObj.risk_level} />
                <span className="tabular-nums font-medium text-[#1B3B6F]">
                  Score {triageObj.risk_score}/100 · Confidence{" "}
                  {Math.round(triageObj.confidence * 100)}%
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {triageObj.triggered_rules.map((r) => (
                  <RuleChip key={r} id={r as never} />
                ))}
              </div>
            </div>
          )}

          <pre className="max-h-72 overflow-auto rounded-lg bg-[#0F1A24] p-3.5 text-[11px] text-[#E2E8F0]">
            {triageJson
              ? JSON.stringify(triageJson, null, 2)
              : "// Click a preset or Run Agent B Triage to inspect structured JSON output"}
          </pre>
        </section>

        {/* Agent A: Storefront Buyer Q&A API */}
        <section className="editorial-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#0E7C5B]" />
              <h2 className="font-serif text-xl font-semibold text-[#0F1A24]">
                Agent A · Storefront Buyer Q&amp;A API
              </h2>
            </div>
            <span className="rounded bg-[#E6F5EF] px-2 py-0.5 text-[11px] font-medium text-[#0E7C5B]">
              POST /api/agent-a
            </span>
          </div>

          <form onSubmit={runAgentAApi} className="space-y-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Shopper Question</label>
              <textarea
                rows={3}
                value={buyerQuery}
                onChange={(e) => setBuyerQuery(e.target.value)}
                className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                "What is the delivery fee to Savar and Chattogram?",
                "Can I return the Sundarban Raw Honey jar?",
                "Do I need 10% advance for a BDT 6,500 COD order?",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setBuyerQuery(q)}
                  className="rounded border border-[#D5DCE8] bg-[#F7F6F2] px-2.5 py-1 text-[11px] text-[#3B4A5A] hover:bg-white"
                >
                  {q}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={agentALoading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0E7C5B] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0B6247]"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{agentALoading ? "Running Agent A..." : "Run Agent A Query"}</span>
            </button>
          </form>

          {agentAJson && (
            <div className="rounded-lg border border-[#BCE3D4] bg-[#E6F5EF] p-3.5 text-xs text-[#0F1A24] space-y-2">
              <p className="leading-relaxed">{String(agentAJson.answer || "")}</p>
              <div className="flex flex-wrap gap-1">
                {((agentAJson.rule_citations as string[]) || []).map((r) => (
                  <RuleChip key={r} id={r as never} />
                ))}
              </div>
            </div>
          )}

          <pre className="max-h-72 overflow-auto rounded-lg bg-[#0F1A24] p-3.5 text-[11px] text-[#E2E8F0]">
            {agentAJson
              ? JSON.stringify(agentAJson, null, 2)
              : "// Click Run Agent A Query to inspect grounded JSON response"}
          </pre>
        </section>
      </div>
    </div>
  );
}
