"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AuditLogEntry,
  BuyerProfile,
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
} from "./types";
import {
  SEED_AUDIT_LOGS,
  SEED_BUYER_PROFILES,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from "./seed-data";
import {
  calculatePricing,
  evaluateCodRiskTriage,
  extractBanglishAddress,
  formatBdt,
} from "./commerce-engine";

const STORAGE_KEY = "bazarpulse_ai_state_v1";

interface PersistedState {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  auditLogs: AuditLogEntry[];
  buyerProfiles: BuyerProfile[];
}

export interface PlaceOrderInput {
  buyerName: string;
  buyerPhoneHash: string;
  rawAddress: string;
  buyerNote: string;
  paymentMethod: PaymentMethod;
  couponCode?: string | null;
  placedHourBdt?: number;
}

export interface OpsMetrics {
  baselineRtoRatePct: number;
  currentRtoRatePct: number;
  targetRtoRatePct: number;
  baselineTriageSeconds: number;
  avgTriageSeconds: number;
  targetTriageSeconds: number;
  pendingTriageCount: number;
  autoApprovedCount: number;
  totalOrders: number;
  projectedCourierSavedBdt: number;
  projectedMonthlyMarginSavedBdt: number;
}

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  auditLogs: AuditLogEntry[];
  buyerProfiles: BuyerProfile[];
  cartCount: number;
  metrics: OpsMetrics;
  addToCart: (product: Product, variantId: string, qty?: number) => { ok: boolean; message: string };
  updateCartQty: (sku: string, qty: number) => void;
  removeFromCart: (sku: string) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => { ok: boolean; order?: Order; error?: string };
  approveOrder: (orderId: string, note?: string) => void;
  markAdvancePaidAndApprove: (orderId: string) => void;
  resolveAddressHold: (orderId: string, updatedAddress: string) => void;
  dispatchOrder: (orderId: string) => void;
  markDelivered: (orderId: string) => void;
  markRtoReturned: (orderId: string) => void;
  cancelOrder: (orderId: string, reason?: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function getInitialState(): PersistedState {
  return {
    products: SEED_PRODUCTS,
    cart: [
      {
        product_id: SEED_PRODUCTS[0].id,
        slug: SEED_PRODUCTS[0].slug,
        name: SEED_PRODUCTS[0].name,
        category: SEED_PRODUCTS[0].category,
        variant_id: SEED_PRODUCTS[0].variants[0].id,
        variant_label: SEED_PRODUCTS[0].variants[0].label,
        sku: SEED_PRODUCTS[0].variants[0].sku,
        unit_price_bdt: SEED_PRODUCTS[0].price_bdt,
        qty: 1,
        vat_applicable: SEED_PRODUCTS[0].vat_applicable,
        returnable: SEED_PRODUCTS[0].returnable,
      },
    ],
    orders: SEED_ORDERS,
    auditLogs: SEED_AUDIT_LOGS,
    buyerProfiles: SEED_BUYER_PROFILES,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed?.products?.length && parsed?.orders?.length) {
          setState(parsed);
        }
      }
    } catch {
      // Ignore storage read error, keep seed state
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const decrementStockAtomically = (products: Product[], items: CartItem[]): Product[] => {
    return products.map((prod) => {
      const matchingItems = items.filter((i) => i.product_id === prod.id);
      if (matchingItems.length === 0) return prod;
      return {
        ...prod,
        variants: prod.variants.map((v) => {
          const item = matchingItems.find((mi) => mi.variant_id === v.id);
          if (!item) return v;
          return {
            ...v,
            available_qty: Math.max(0, v.available_qty - item.qty),
            reserved_qty: v.reserved_qty + item.qty,
          };
        }),
      };
    });
  };

  const addToCart: StoreContextValue["addToCart"] = (product, variantId, qty = 1) => {
    const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
    if (!variant) return { ok: false, message: "Variant not found." };

    const existing = state.cart.find((c) => c.sku === variant.sku);
    const desiredQty = (existing?.qty || 0) + qty;
    if (desiredQty > variant.available_qty) {
      return {
        ok: false,
        message: `RULE-06 stock cap: only ${variant.available_qty} unit(s) of ${variant.sku} available.`,
      };
    }

    const unitPrice = product.price_bdt + (variant.price_delta_bdt || 0);
    setState((prev) => {
      const idx = prev.cart.findIndex((c) => c.sku === variant.sku);
      const nextCart = [...prev.cart];
      if (idx >= 0) {
        nextCart[idx] = { ...nextCart[idx], qty: nextCart[idx].qty + qty };
      } else {
        nextCart.push({
          product_id: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          variant_id: variant.id,
          variant_label: variant.label,
          sku: variant.sku,
          unit_price_bdt: unitPrice,
          qty,
          vat_applicable: product.vat_applicable,
          returnable: product.returnable,
          non_returnable_reason: product.non_returnable_reason,
        });
      }
      return { ...prev, cart: nextCart };
    });

    return { ok: true, message: `Added ${product.name} (${variant.label}) to cart.` };
  };

  const updateCartQty = (sku: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(sku);
      return;
    }
    setState((prev) => {
      const nextCart = prev.cart.map((item) => {
        if (item.sku !== sku) return item;
        const prod = prev.products.find((p) => p.id === item.product_id);
        const variant = prod?.variants.find((v) => v.id === item.variant_id);
        const maxQty = variant ? variant.available_qty : item.qty;
        return { ...item, qty: Math.min(qty, Math.max(1, maxQty)) };
      });
      return { ...prev, cart: nextCart };
    });
  };

  const removeFromCart = (sku: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.sku !== sku),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [] }));
  };

  const placeOrder: StoreContextValue["placeOrder"] = (input) => {
    if (state.cart.length === 0) {
      return { ok: false, error: "Your cart is empty." };
    }

    // Validate stock (RULE-06)
    for (const item of state.cart) {
      const prod = state.products.find((p) => p.id === item.product_id);
      const variant = prod?.variants.find((v) => v.id === item.variant_id);
      if (!variant || item.qty > variant.available_qty) {
        return {
          ok: false,
          error: `RULE-06 Stock Guard: ${item.name} (${item.sku}) exceeds available inventory (${variant?.available_qty ?? 0}).`,
        };
      }
    }

    const address = extractBanglishAddress(input.rawAddress, input.buyerNote);
    const pricing = calculatePricing(state.cart, address.zone, input.couponCode);
    const buyerProfile =
      state.buyerProfiles.find((b) => b.phone_hash === input.buyerPhoneHash) || {
        phone_hash: input.buyerPhoneHash || "PH-SYN-NEW",
        display_label: input.buyerName || "Synthetic Guest Buyer",
        typical_area: address.thana || "Dhaka",
        delivered_count: 0,
        rto_count: 0,
        return_rate: 0,
        is_loyal_waiver_eligible: false,
      };

    const nowIso = new Date().toISOString();
    const placedHourBdt = input.placedHourBdt ?? 13;

    const triage = evaluateCodRiskTriage({
      items: state.cart,
      pricing,
      address,
      paymentMethod: input.paymentMethod,
      buyerProfile,
      placedHourBdt,
      existingOrders: state.orders,
      products: state.products,
      nowIso,
    });

    const orderNum = 910 + state.orders.length;
    const orderId = `ORD-2026-${orderNum}`;
    const courierPrefix =
      triage.courier_recommended === "Pathao"
        ? "PTH"
        : triage.courier_recommended === "Steadfast"
        ? "STF"
        : "RDX";
    const trackingId = `BP-${courierPrefix}-${orderNum}${Math.floor(10 + Math.random() * 89)}`;

    let status: OrderStatus = "confirmed";
    if (triage.recommended_action === "clarification_hold") {
      status = "clarification_hold";
    } else if (triage.recommended_action === "request_10pct_advance") {
      status = "advance_requested";
    } else if (
      triage.recommended_action === "block_auto_cod" ||
      triage.recommended_action === "manual_merchant_review"
    ) {
      status = "pending_triage";
    }

    const shouldReserveStock = status === "confirmed";

    const newOrder: Order = {
      id: orderId,
      tracking_id: trackingId,
      created_at: nowIso,
      placed_hour_bdt: placedHourBdt,
      buyer_name: input.buyerName.trim() || buyerProfile.display_label,
      buyer_phone_hash: buyerProfile.phone_hash,
      buyer_note: input.buyerNote.trim(),
      payment_method: input.paymentMethod,
      advance_paid_bdt: input.paymentMethod === "cod" ? 0 : pricing.grand_total_bdt,
      items: [...state.cart],
      pricing,
      address,
      triage,
      status,
      courier: triage.courier_recommended,
      manifest_batch: shouldReserveStock ? `MAN-${courierPrefix}-LIVE` : "HOLD-QUEUE",
      stock_reserved: shouldReserveStock,
      non_returnable_items_present: state.cart.some((i) => !i.returnable),
    };

    const newAuditA: AuditLogEntry = {
      id: `AUD-A-${Date.now()}`,
      timestamp: nowIso,
      order_id: orderId,
      actor: "Agent A (Storefront & Address)",
      action: address.is_complete
        ? `Normalized ${address.language_detected} Address (${address.zone})`
        : "Flagged Incomplete Address (EDGE-01)",
      risk_level: address.is_complete ? "low" : "medium",
      confidence: address.confidence,
      rule_citations: address.citations,
      summary: `${address.normalized_address} · Intent: ${address.buyer_note_intent}`,
      triage_duration_ms: 420,
      engine_mode: address.engine_mode,
    };

    const newAuditB: AuditLogEntry = {
      id: `AUD-B-${Date.now() + 1}`,
      timestamp: nowIso,
      order_id: orderId,
      actor: "Agent B (COD Risk Triage)",
      action: triage.auto_approve
        ? `Auto-Approved (${triage.courier_recommended})`
        : `Held: ${triage.recommended_action.replace(/_/g, " ")}`,
      risk_level: triage.risk_level,
      confidence: triage.confidence,
      rule_citations: triage.triggered_rules,
      summary: triage.rationale[0] || "Evaluated against merchant rules.",
      triage_duration_ms: triage.triage_duration_ms,
      engine_mode: triage.engine_mode,
    };

    setState((prev) => ({
      ...prev,
      products: shouldReserveStock
        ? decrementStockAtomically(prev.products, newOrder.items)
        : prev.products,
      cart: [],
      orders: [newOrder, ...prev.orders],
      auditLogs: [newAuditB, newAuditA, ...prev.auditLogs],
    }));

    return { ok: true, order: newOrder };
  };

  const approveOrder = (orderId: string, note = "Human merchant reviewer approved order") => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const shouldReserve = !target.stock_reserved;
      const updatedProducts = shouldReserve
        ? decrementStockAtomically(prev.products, target.items)
        : prev.products;

      const updatedOrders = prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "confirmed" as OrderStatus,
              stock_reserved: true,
              manifest_batch: `MAN-${o.courier.slice(0, 3).toUpperCase()}-APPROVED`,
            }
          : o
      );

      const log: AuditLogEntry = {
        id: `AUD-OPS-${Date.now()}`,
        timestamp: new Date().toISOString(),
        order_id: orderId,
        actor: "Merchant Ops",
        action: "Approved & Reserved Stock (RULE-06)",
        risk_level: target.triage.risk_level,
        confidence: 1.0,
        rule_citations: ["RULE-06", "RULE-12"],
        summary: `${note}. Atomic stock reserved for ${target.items.length} line item(s).`,
        triage_duration_ms: 850,
        engine_mode: "deterministic_fallback",
      };

      return {
        ...prev,
        products: updatedProducts,
        orders: updatedOrders,
        auditLogs: [log, ...prev.auditLogs],
      };
    });
  };

  const markAdvancePaidAndApprove = (orderId: string) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const advanceAmt =
        target.triage.require_advance_bdt ||
        Math.round(target.pricing.grand_total_bdt * 0.1);
      const updatedProducts = !target.stock_reserved
        ? decrementStockAtomically(prev.products, target.items)
        : prev.products;

      const updatedOrders = prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              advance_paid_bdt: advanceAmt,
              status: "confirmed" as OrderStatus,
              stock_reserved: true,
              manifest_batch: `MAN-${o.courier.slice(0, 3).toUpperCase()}-ADV`,
            }
          : o
      );

      const log: AuditLogEntry = {
        id: `AUD-ADV-${Date.now()}`,
        timestamp: new Date().toISOString(),
        order_id: orderId,
        actor: "Merchant Ops",
        action: `10% bKash Sandbox Advance Verified (${formatBdt(advanceAmt)})`,
        risk_level: "low",
        confidence: 1.0,
        rule_citations: ["RULE-03", "RULE-06"],
        summary: `Advance payment ${formatBdt(advanceAmt)} confirmed. Stock reserved atomically and queued for ${target.courier}.`,
        triage_duration_ms: 920,
        engine_mode: "deterministic_fallback",
      };

      return {
        ...prev,
        products: updatedProducts,
        orders: updatedOrders,
        auditLogs: [log, ...prev.auditLogs],
      };
    });
  };

  const resolveAddressHold = (orderId: string, updatedAddress: string) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const reExtracted = extractBanglishAddress(updatedAddress, target.buyer_note);
      const nowConfirmed = reExtracted.is_complete;
      const updatedProducts =
        nowConfirmed && !target.stock_reserved
          ? decrementStockAtomically(prev.products, target.items)
          : prev.products;

      const updatedOrders = prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              address: reExtracted,
              status: (nowConfirmed ? "confirmed" : "clarification_hold") as OrderStatus,
              stock_reserved: nowConfirmed ? true : o.stock_reserved,
              manifest_batch: nowConfirmed ? `MAN-${o.courier.slice(0, 3).toUpperCase()}-VER` : "HOLD-QUEUE",
            }
          : o
      );

      const log: AuditLogEntry = {
        id: `AUD-ADR-${Date.now()}`,
        timestamp: new Date().toISOString(),
        order_id: orderId,
        actor: "Agent A (Storefront & Address)",
        action: nowConfirmed
          ? "Address Clarified & Confirmed (RULE-05)"
          : "Address Still Incomplete (EDGE-01)",
        risk_level: nowConfirmed ? "low" : "medium",
        confidence: reExtracted.confidence,
        rule_citations: reExtracted.citations,
        summary: `Updated address: ${reExtracted.normalized_address}`,
        triage_duration_ms: 610,
        engine_mode: "deterministic_fallback",
      };

      return {
        ...prev,
        products: updatedProducts,
        orders: updatedOrders,
        auditLogs: [log, ...prev.auditLogs],
      };
    });
  };

  const dispatchOrder = (orderId: string) => {
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const updatedProducts = !target.stock_reserved
        ? decrementStockAtomically(prev.products, target.items)
        : prev.products;

      const updatedOrders = prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: "dispatched" as OrderStatus, stock_reserved: true }
          : o
      );

      const log: AuditLogEntry = {
        id: `AUD-DSP-${Date.now()}`,
        timestamp: new Date().toISOString(),
        order_id: orderId,
        actor: "Merchant Ops",
        action: `Dispatched via ${target.courier} (${target.tracking_id})`,
        risk_level: "low",
        confidence: 1.0,
        rule_citations: ["RULE-06", "RULE-10", "RULE-12"],
        summary: `Parcel handed off to ${target.courier} under manifest ${target.manifest_batch}.`,
        triage_duration_ms: 540,
        engine_mode: "deterministic_fallback",
      };

      return {
        ...prev,
        products: updatedProducts,
        orders: updatedOrders,
        auditLogs: [log, ...prev.auditLogs],
      };
    });
  };

  const markDelivered = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: "delivered" as OrderStatus } : o
      ),
      auditLogs: [
        {
          id: `AUD-DLV-${Date.now()}`,
          timestamp: new Date().toISOString(),
          order_id: orderId,
          actor: "Merchant Ops",
          action: "Marked Delivered",
          risk_level: "low",
          confidence: 1.0,
          rule_citations: ["RULE-10"],
          summary: "Courier confirmed successful doorstep delivery and COD collection.",
          triage_duration_ms: 300,
          engine_mode: "deterministic_fallback",
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const markRtoReturned = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: "rto_returned" as OrderStatus } : o
      ),
      auditLogs: [
        {
          id: `AUD-RTO-${Date.now()}`,
          timestamp: new Date().toISOString(),
          order_id: orderId,
          actor: "Merchant Ops",
          action: "Logged Return-to-Origin (RTO)",
          risk_level: "high",
          confidence: 1.0,
          rule_citations: ["RULE-04"],
          summary: "Parcel returned undelivered; buyer profile flagged for future COD triage.",
          triage_duration_ms: 320,
          engine_mode: "deterministic_fallback",
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const cancelOrder = (orderId: string, reason = "Cancelled during COD risk review") => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: "cancelled" as OrderStatus } : o
      ),
      auditLogs: [
        {
          id: `AUD-CXL-${Date.now()}`,
          timestamp: new Date().toISOString(),
          order_id: orderId,
          actor: "Merchant Ops",
          action: "Cancelled High-Risk Order (Prevented RTO)",
          risk_level: "high",
          confidence: 1.0,
          rule_citations: ["RULE-04"],
          summary: `${reason}. Saved courier fee before dispatch.`,
          triage_duration_ms: 410,
          engine_mode: "deterministic_fallback",
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const resetDemoData = () => {
    const fresh = getInitialState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.qty, 0),
    [state.cart]
  );

  const metrics: OpsMetrics = useMemo(() => {
    const total = state.orders.length;
    const rtoCount = state.orders.filter((o) => o.status === "rto_returned").length;
    const preventedCount = state.orders.filter(
      (o) =>
        o.status === "pending_triage" ||
        o.status === "clarification_hold" ||
        o.status === "advance_requested" ||
        o.status === "cancelled"
    ).length;

    // Live projected RTO rate based on completed + active pool
    const effectivePool = Math.max(12, total + 5);
    const currentRtoRatePct = Number(((rtoCount / effectivePool) * 100).toFixed(1));

    const avgMs =
      state.orders.reduce((sum, o) => sum + o.triage.triage_duration_ms, 0) /
      Math.max(1, total);

    const projectedCourierSavedBdt = preventedCount * 110 * 30; // Monthly projection
    const projectedMonthlyMarginSavedBdt = Math.round(
      projectedCourierSavedBdt + preventedCount * 420 * 24
    );

    return {
      baselineRtoRatePct: 22.0,
      currentRtoRatePct,
      targetRtoRatePct: 9.0,
      baselineTriageSeconds: 300, // 5.0 mins
      avgTriageSeconds: Number((avgMs / 1000).toFixed(1)),
      targetTriageSeconds: 30,
      pendingTriageCount: state.orders.filter(
        (o) =>
          o.status === "pending_triage" ||
          o.status === "clarification_hold" ||
          o.status === "advance_requested"
      ).length,
      autoApprovedCount: state.orders.filter((o) => o.triage.auto_approve).length,
      totalOrders: total,
      projectedCourierSavedBdt,
      projectedMonthlyMarginSavedBdt,
    };
  }, [state.orders]);

  return (
    <StoreContext.Provider
      value={{
        products: state.products,
        cart: state.cart,
        orders: state.orders,
        auditLogs: state.auditLogs,
        buyerProfiles: state.buyerProfiles,
        cartCount,
        metrics,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        approveOrder,
        markAdvancePaidAndApprove,
        resolveAddressHold,
        dispatchOrder,
        markDelivered,
        markRtoReturned,
        cancelOrder,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
