"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useStore } from "@/lib/store-context";
import {
  calculatePricing,
  evaluateCodRiskTriage,
  extractBanglishAddress,
  formatBdt,
  getZoneLabel,
} from "@/lib/commerce-engine";
import { Order, PaymentMethod } from "@/lib/types";
import { RiskBadge, RuleChip, StatusBadge } from "@/components/Badges";

export default function CheckoutPage() {
  const { cart, orders, products, buyerProfiles, placeOrder } = useStore();

  const [buyerPhoneHash, setBuyerPhoneHash] = useState(buyerProfiles[0].phone_hash);
  const [buyerName, setBuyerName] = useState(buyerProfiles[0].display_label);
  const [rawAddress, setRawAddress] = useState(
    "House 18, Road 7, Sector 4, Uttara, Dhaka, Rajlokkhi Complex er pashe"
  );
  const [buyerNote, setBuyerNote] = useState(
    "Gate guard er kache call diben please"
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [couponCode, setCouponCode] = useState("DHAKA10");
  const [placedHourBdt, setPlacedHourBdt] = useState<number>(13);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  const selectedProfile =
    buyerProfiles.find((b) => b.phone_hash === buyerPhoneHash) || buyerProfiles[0];

  const liveAddress = useMemo(
    () => extractBanglishAddress(rawAddress, buyerNote),
    [rawAddress, buyerNote]
  );

  const livePricing = useMemo(
    () => calculatePricing(cart, liveAddress.zone, couponCode),
    [cart, liveAddress.zone, couponCode]
  );

  const liveTriage = useMemo(
    () =>
      evaluateCodRiskTriage({
        items: cart,
        pricing: livePricing,
        address: liveAddress,
        paymentMethod,
        buyerProfile: selectedProfile,
        placedHourBdt,
        existingOrders: orders,
        products,
      }),
    [
      cart,
      livePricing,
      liveAddress,
      paymentMethod,
      selectedProfile,
      placedHourBdt,
      orders,
      products,
    ]
  );

  const handleProfileChange = (hash: string) => {
    setBuyerPhoneHash(hash);
    const prof = buyerProfiles.find((b) => b.phone_hash === hash);
    if (prof) setBuyerName(prof.display_label);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = placeOrder({
      buyerName,
      buyerPhoneHash,
      rawAddress,
      buyerNote,
      paymentMethod,
      couponCode,
      placedHourBdt,
    });
    if (!res.ok) {
      setError(res.error || "Unable to place order.");
      return;
    }
    if (res.order) {
      setCreatedOrder(res.order);
    }
  };

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 space-y-6">
        <div className="editorial-panel p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#0E7C5B]">
              <CheckCircle2 className="h-6 w-6" />
              <h1 className="font-serif text-2xl font-semibold text-[#0F1A24]">
                Order submitted — {createdOrder.id}
              </h1>
            </div>
            <StatusBadge status={createdOrder.status} />
          </div>

          <p className="text-sm text-[#4A5568]">
            Tracking ID: <strong className="tabular-nums text-[#0F1A24]">{createdOrder.tracking_id}</strong>{" "}
            · Courier: <strong>{createdOrder.courier}</strong> · SLA:{" "}
            <strong>{createdOrder.triage.sla_target}</strong>
          </p>

          <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0F1A24]">
                Agent B Risk Triage Outcome
              </span>
              <RiskBadge level={createdOrder.triage.risk_level} />
            </div>
            {createdOrder.triage.rationale.map((r, i) => (
              <p key={i} className="text-[#3B4A5A]">
                • {r}
              </p>
            ))}
            <div className="flex flex-wrap gap-1 pt-1">
              {createdOrder.triage.triggered_rules.map((r) => (
                <RuleChip key={r} id={r} />
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/track?id=${createdOrder.tracking_id}`}
              className="rounded-lg bg-[#1B3B6F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#142D57]"
            >
              Track order &amp; invoice
            </Link>
            <Link
              href="/triage"
              className="rounded-lg border border-[#1B3B6F] px-4 py-2.5 text-sm font-semibold text-[#1B3B6F] hover:bg-[#EEF2F8]"
            >
              Open Merchant Triage Queue
            </Link>
            <Link
              href="/audit"
              className="rounded-lg border border-[#DCE1EA] px-4 py-2.5 text-sm font-medium text-[#3B4A5A] hover:bg-[#F7F6F2]"
            >
              View audit log entry
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-8">
      <div className="border-b border-[#DCE1EA] pb-5">
        <h1 className="font-serif text-3xl font-semibold text-[#0F1A24]">
          Smart checkout (COD &amp; prepaid sandbox)
        </h1>
        <p className="mt-1 text-sm text-[#4A5568]">
          Zero payment wall · Synthetic Demo Data. Test Bangla/Banglish addresses, loyal
          buyer waivers (RULE-11), repeat RTO blocks (RULE-04), and prepaid fast-track (RULE-08).
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="editorial-panel p-8 text-center space-y-3">
          <p className="font-serif text-xl font-semibold">Your cart is empty</p>
          <p className="text-sm text-[#526071]">
            Add at least one SKU from the catalog to test live checkout triage.
          </p>
          <Link
            href="/shop"
            className="inline-block rounded-lg bg-[#1B3B6F] px-4 py-2 text-sm font-semibold text-white"
          >
            Go to catalog
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
          {/* Left Checkout Form */}
          <div className="lg:col-span-7 space-y-6">
            <div className="editorial-panel p-6 space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#0F1A24]">
                1. Synthetic buyer profile (zero real PII)
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-[#0F1A24] mb-1">
                    Select synthetic buyer history to simulate COD risk rules
                  </label>
                  <select
                    value={buyerPhoneHash}
                    onChange={(e) => handleProfileChange(e.target.value)}
                    className="w-full rounded-md border border-[#D5DCE8] bg-white px-3 py-2 text-xs"
                  >
                    {buyerProfiles.map((bp) => (
                      <option key={bp.phone_hash} value={bp.phone_hash}>
                        {bp.phone_hash} — {bp.display_label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-[#0F1A24] mb-1">
                      Synthetic buyer name
                    </label>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-[#0F1A24] mb-1">
                      Simulated order time (BDT · RULE-10 SLA)
                    </label>
                    <select
                      value={placedHourBdt}
                      onChange={(e) => setPlacedHourBdt(Number(e.target.value))}
                      className="w-full rounded-md border border-[#D5DCE8] bg-white px-3 py-2 text-xs"
                    >
                      <option value={13}>1:00 PM BDT (Before 4:00 PM — Same-day handoff)</option>
                      <option value={18}>6:00 PM BDT (After 4:00 PM — Next-day handoff)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="editorial-panel p-6 space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#0F1A24]">
                2. Unstructured Bangla / Banglish delivery address
              </h2>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() =>
                    setRawAddress(
                      "House 14, Road 9/A, Dhanmondi, Dhaka, Satmasjid Road er pashe"
                    )
                  }
                  className="rounded border border-[#D5DCE8] bg-[#F7F6F2] px-2 py-1 hover:bg-white"
                >
                  Dhanmondi Metro
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRawAddress("DEPZ Gate 2, Ashulia Road, Building 5, Savar")
                  }
                  className="rounded border border-[#D5DCE8] bg-[#F7F6F2] px-2 py-1 hover:bg-white"
                >
                  Savar Suburb
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRawAddress(
                      "House 22, CDA Avenue, Agrabad, Chattogram, Hotel Agrabad er piche"
                    )
                  }
                  className="rounded border border-[#D5DCE8] bg-[#F7F6F2] px-2 py-1 hover:bg-white"
                >
                  Chattogram (Outside Dhaka)
                </button>
                <button
                  type="button"
                  onClick={() => setRawAddress("Mirpur Dhaka")}
                  className="rounded border border-[#F0D3A1] bg-[#FDF3E3] px-2 py-1 text-[#B4690E]"
                >
                  Test Incomplete (EDGE-01)
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-[#0F1A24] mb-1">
                    Delivery address (Banglish or English)
                  </label>
                  <textarea
                    rows={3}
                    value={rawAddress}
                    onChange={(e) => setRawAddress(e.target.value)}
                    className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#0F1A24] mb-1">
                    Checkout note (Agent A classifies delivery intent)
                  </label>
                  <input
                    type="text"
                    value={buyerNote}
                    onChange={(e) => setBuyerNote(e.target.value)}
                    className="w-full rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="editorial-panel p-6 space-y-4">
              <h2 className="font-serif text-lg font-semibold text-[#0F1A24]">
                3. Payment method &amp; coupon
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                {(
                  [
                    ["cod", "Cash on Delivery (COD)", "Subject to RULE-03 & RULE-04"],
                    ["bkash_sandbox", "bKash Prepaid (Sandbox)", "Fast-tracks under RULE-08"],
                    ["nagad_sandbox", "Nagad Prepaid (Sandbox)", "Fast-tracks under RULE-08"],
                    ["card_sandbox", "Visa/Mastercard (Sandbox)", "Fast-tracks under RULE-08"],
                  ] as const
                ).map(([val, label, sub]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setPaymentMethod(val)}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      paymentMethod === val
                        ? "border-[#1B3B6F] bg-[#EEF2F8]"
                        : "border-[#DCE1EA] bg-white hover:bg-[#F7F6F2]"
                    }`}
                  >
                    <p className="font-semibold text-[#0F1A24]">{label}</p>
                    <p className="text-[11px] text-[#526071]">{sub}</p>
                  </button>
                ))}
              </div>

              <div className="text-xs">
                <label className="block font-medium text-[#0F1A24] mb-1">
                  Coupon code (Optional: DHAKA10, FESTIVE15, FLASH25, OVER35)
                </label>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="w-full sm:w-64 rounded-md border border-[#D5DCE8] px-3 py-2 text-xs"
                />
              </div>

              {cart.some((i) => !i.returnable) && (
                <div className="flex items-start gap-2 rounded-md border border-[#F0D3A1] bg-[#FDF3E3] p-3 text-xs text-[#92540B]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    RULE-09 Disclosure: Your cart includes a non-returnable hygiene or
                    perishable SKU.
                  </span>
                </div>
              )}

              {error && (
                <div className="rounded-md border border-[#EFC2C4] bg-[#FBEAEA] p-3 text-xs text-[#B8292F]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#1B3B6F] px-5 py-3 text-sm font-semibold text-white hover:bg-[#142D57]"
              >
                Place synthetic demo order · {formatBdt(livePricing.grand_total_bdt)}
              </button>
            </div>
          </div>

          {/* Right Live AI Address & COD Risk Preview */}
          <div className="lg:col-span-5 space-y-5">
            <div className="editorial-panel p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold text-[#0F1A24]">
                  Live Agent A &amp; B pre-flight
                </h2>
                <RiskBadge level={liveTriage.risk_level} />
              </div>

              <div className="rounded-lg border border-[#E2E5EC] bg-[#F7F6F2] p-3.5 text-xs space-y-1.5">
                <p className="font-semibold text-[#0F1A24]">
                  Agent A Address Extraction ({liveAddress.language_detected})
                </p>
                <p className="text-[#3B4A5A]">{liveAddress.normalized_address}</p>
                <p className="text-[#526071]">
                  Zone: <strong>{getZoneLabel(liveAddress.zone)}</strong> · Completeness:{" "}
                  <strong className="tabular-nums">{liveAddress.completeness_score}%</strong>
                </p>
                <p className="text-[#526071]">
                  Note intent: <strong>{liveAddress.buyer_note_intent}</strong>
                </p>
              </div>

              <div className="rounded-lg border border-[#E2E5EC] p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0F1A24]">
                    Agent B Triage Forecast
                  </span>
                  <span className="tabular-nums font-semibold text-[#1B3B6F]">
                    Risk score {liveTriage.risk_score}/100
                  </span>
                </div>
                <p className="text-[#3B4A5A]">
                  Action:{" "}
                  <strong>{liveTriage.recommended_action.replace(/_/g, " ")}</strong> ·
                  Courier: <strong>{liveTriage.courier_recommended}</strong>
                </p>
                {liveTriage.require_advance_bdt > 0 && (
                  <p className="font-medium text-[#B4690E] tabular-nums">
                    Required 10% advance: {formatBdt(liveTriage.require_advance_bdt)}
                  </p>
                )}
                <ul className="space-y-1 text-[#4A5568]">
                  {liveTriage.rationale.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-1 pt-1">
                  {liveTriage.triggered_rules.map((r) => (
                    <RuleChip key={r} id={r} />
                  ))}
                </div>
              </div>

              {/* Compact Pricing */}
              <dl className="space-y-1.5 border-t border-[#E2E5EC] pt-3 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#4A5568]">Items ({cart.reduce((s, i) => s + i.qty, 0)})</dt>
                  <dd className="tabular-nums">{formatBdt(livePricing.item_subtotal_bdt)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4A5568]">Discount</dt>
                  <dd className="text-[#0E7C5B] tabular-nums">
                    -{formatBdt(livePricing.discount_bdt)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4A5568]">7.5% VAT</dt>
                  <dd className="tabular-nums">{formatBdt(livePricing.vat_bdt)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#4A5568]">Shipping</dt>
                  <dd className="tabular-nums">
                    {livePricing.free_shipping_applied
                      ? "Free"
                      : formatBdt(livePricing.shipping_bdt)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#DCE1EA] pt-2 text-sm font-semibold">
                  <dt>Grand total</dt>
                  <dd className="tabular-nums">{formatBdt(livePricing.grand_total_bdt)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
