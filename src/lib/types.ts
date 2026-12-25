export type Category = "Apparel" | "Electronics" | "Home Goods";

export type DeliveryZone = "dhaka_metro" | "dhaka_suburbs" | "outside_dhaka";

export type PaymentMethod =
  | "cod"
  | "bkash_sandbox"
  | "nagad_sandbox"
  | "card_sandbox";

export type CourierPartner = "Steadfast" | "Pathao" | "RedX";

export type OrderStatus =
  | "pending_triage"
  | "clarification_hold"
  | "advance_requested"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "rto_returned"
  | "cancelled";

export type RiskLevel = "low" | "medium" | "high";

export type RuleId =
  | "RULE-01"
  | "RULE-02"
  | "RULE-03"
  | "RULE-04"
  | "RULE-05"
  | "RULE-06"
  | "RULE-07"
  | "RULE-08"
  | "RULE-09"
  | "RULE-10"
  | "RULE-11"
  | "RULE-12"
  | "EDGE-01"
  | "EDGE-02"
  | "EDGE-03"
  | "EDGE-04";

export interface ProductVariant {
  id: string;
  label: string;
  sku: string;
  available_qty: number;
  reserved_qty: number;
  price_delta_bdt?: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: Category;
  price_bdt: number;
  compare_at_bdt?: number;
  vat_applicable: boolean;
  returnable: boolean;
  non_returnable_reason?: string;
  origin_hub: string;
  weight_grams: number;
  accent_hex: string;
  pattern: "jamdani" | "muslin" | "tech" | "brass" | "terracotta" | "denim";
  description: string;
  highlights: string[];
  variants: ProductVariant[];
}

export interface Coupon {
  code: string;
  description: string;
  discount_percent: number;
  effective_percent: number; // capped at 25% per RULE-02
  min_subtotal_bdt: number;
}

export interface BuyerProfile {
  phone_hash: string;
  display_label: string;
  typical_area: string;
  delivered_count: number;
  rto_count: number;
  return_rate: number; // 0 to 1
  is_loyal_waiver_eligible: boolean; // RULE-11: >= 5 delivered and 0 RTO
}

export interface CartItem {
  product_id: string;
  slug: string;
  name: string;
  category: Category;
  variant_id: string;
  variant_label: string;
  sku: string;
  unit_price_bdt: number;
  qty: number;
  vat_applicable: boolean;
  returnable: boolean;
  non_returnable_reason?: string;
}

export interface PricingBreakdown {
  item_subtotal_bdt: number;
  coupon_code: string | null;
  coupon_requested_percent: number;
  coupon_applied_percent: number;
  coupon_capped: boolean;
  discount_bdt: number;
  discounted_subtotal_bdt: number;
  vat_taxable_base_bdt: number;
  vat_bdt: number;
  shipping_zone: DeliveryZone;
  shipping_base_bdt: number;
  shipping_bdt: number;
  free_shipping_applied: boolean;
  grand_total_bdt: number;
  citations: RuleId[];
}

export interface AddressExtraction {
  raw_input: string;
  district: string | null;
  thana: string | null;
  road_house: string | null;
  landmark: string | null;
  zone: DeliveryZone;
  completeness_score: number; // 0-100
  is_complete: boolean;
  missing_fields: string[];
  normalized_address: string;
  language_detected: "Banglish" | "English" | "Bangla-Mixed";
  buyer_note_intent: string;
  confidence: number; // 0-1
  citations: RuleId[];
  engine_mode: "deterministic_fallback" | "llm_grounded";
}

export interface RiskTriageResult {
  risk_level: RiskLevel;
  risk_score: number; // 0-100
  recommended_action:
    | "auto_approve_dispatch"
    | "clarification_hold"
    | "request_10pct_advance"
    | "manual_merchant_review"
    | "block_auto_cod";
  auto_approve: boolean;
  require_advance_bdt: number;
  sla_target: "Same-day courier handoff (before 4:00 PM BDT)" | "Next-day courier handoff (after 4:00 PM BDT)";
  courier_recommended: CourierPartner;
  confidence: number; // 0-1
  triggered_rules: RuleId[];
  edge_flags: RuleId[];
  rationale: string[];
  engine_mode: "deterministic_fallback" | "llm_grounded";
  triage_duration_ms: number;
}

export interface Order {
  id: string;
  tracking_id: string;
  created_at: string;
  placed_hour_bdt: number; // 0-23 for RULE-10
  buyer_name: string;
  buyer_phone_hash: string;
  buyer_note: string;
  payment_method: PaymentMethod;
  advance_paid_bdt: number;
  items: CartItem[];
  pricing: PricingBreakdown;
  address: AddressExtraction;
  triage: RiskTriageResult;
  status: OrderStatus;
  courier: CourierPartner;
  manifest_batch: string;
  stock_reserved: boolean;
  non_returnable_items_present: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  order_id: string;
  actor: "Agent A (Storefront & Address)" | "Agent B (COD Risk Triage)" | "Commerce Rules Engine" | "Merchant Ops";
  action: string;
  risk_level: RiskLevel;
  confidence: number;
  rule_citations: RuleId[];
  summary: string;
  triage_duration_ms: number;
  engine_mode: "deterministic_fallback" | "llm_grounded";
}

export interface RuleDefinition {
  id: RuleId;
  title: string;
  category: "Pricing" | "COD Risk" | "Address & Fraud" | "Inventory & SLA" | "Edge Case";
  summary: string;
  threshold: string;
  enforcement: "Deterministic Code" | "AI + Deterministic Gate";
}

export interface AgentAChatResponse {
  query: string;
  answer: string;
  matched_products: { slug: string; name: string; price_bdt: number; returnable: boolean }[];
  rule_citations: RuleId[];
  confidence: number;
  engine_mode: "deterministic_fallback" | "llm_grounded";
  structured_json: Record<string, unknown>;
}
