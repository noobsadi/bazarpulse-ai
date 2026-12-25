import assert from "node:assert/strict";
import {
  calculatePricing,
  evaluateCodRiskTriage,
  extractBanglishAddress,
  runAgentAStorefrontAssistant,
} from "../src/lib/commerce-engine";
import {
  SEED_BUYER_PROFILES,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from "../src/lib/seed-data";

console.log("Running BazarPulse AI deterministic commerce & COD risk engine tests...");

const panjabi = SEED_PRODUCTS[0];
const honey = SEED_PRODUCTS[7];

const onePanjabi = [
  {
    product_id: panjabi.id,
    slug: panjabi.slug,
    name: panjabi.name,
    category: panjabi.category,
    variant_id: panjabi.variants[0].id,
    variant_label: panjabi.variants[0].label,
    sku: panjabi.variants[0].sku,
    unit_price_bdt: panjabi.price_bdt, // 2850
    qty: 1,
    vat_applicable: true,
    returnable: true,
  },
];

// 1. RULE-01: Zone shipping & free shipping threshold
const pMetro = calculatePricing(onePanjabi, "dhaka_metro", null);
assert.equal(pMetro.shipping_bdt, 70, "RULE-01 Dhaka Metro should be BDT 70");
const pSuburb = calculatePricing(onePanjabi, "dhaka_suburbs", null);
assert.equal(pSuburb.shipping_bdt, 110, "RULE-01 Suburbs should be BDT 110");
const pOutside = calculatePricing(onePanjabi, "outside_dhaka", null);
assert.equal(pOutside.shipping_bdt, 130, "RULE-01 Outside Dhaka should be BDT 130");

const twoPanjabi = [{ ...onePanjabi[0], qty: 2 }]; // 5700 >= 3000
const pFree = calculatePricing(twoPanjabi, "outside_dhaka", null);
assert.equal(pFree.shipping_bdt, 0, "RULE-01 Subtotal >= 3000 should be Free Shipping");
assert.equal(pFree.free_shipping_applied, true);

// 2. RULE-02: Coupon 25% cap, discount before 7.5% VAT, shipping last
const pCapped = calculatePricing(onePanjabi, "dhaka_metro", "OVER35");
assert.equal(pCapped.coupon_applied_percent, 25, "RULE-02 must cap 35% coupon at 25%");
assert.equal(pCapped.coupon_capped, true);
const expectedDiscount = Math.round(2850 * 0.25); // 713
const expectedDiscounted = 2850 - expectedDiscount; // 2137
const expectedVat = Math.round(expectedDiscounted * 0.075); // 160
assert.equal(pCapped.discount_bdt, expectedDiscount);
assert.equal(pCapped.vat_bdt, expectedVat);
assert.equal(pCapped.grand_total_bdt, expectedDiscounted + expectedVat + 70);

// 3. RULE-05 & EDGE-01: Banglish address extraction
const completeAddr = extractBanglishAddress(
  "House 14, Road 9/A, Dhanmondi, Dhaka, Satmasjid Road er pashe",
  "Gate guard er kache call diben"
);
assert.equal(completeAddr.is_complete, true);
assert.equal(completeAddr.zone, "dhaka_metro");
assert.equal(completeAddr.language_detected, "Banglish");

const incompleteAddr = extractBanglishAddress("Uttara Dhaka", "Call me");
assert.equal(incompleteAddr.is_complete, false);
assert.ok(incompleteAddr.citations.includes("EDGE-01"));

// 4. RULE-03 & RULE-11: COD > 5,000 regular vs loyal waiver
const loyalBuyer = SEED_BUYER_PROFILES[0]; // 7 delivered, 0 RTO
const regularBuyer = SEED_BUYER_PROFILES[3]; // 3 delivered, 0 RTO
const pricingOver5k = calculatePricing(twoPanjabi, "dhaka_metro", null); // > 5000

const loyalTriage = evaluateCodRiskTriage({
  items: twoPanjabi,
  pricing: pricingOver5k,
  address: completeAddr,
  paymentMethod: "cod",
  buyerProfile: loyalBuyer,
  placedHourBdt: 13,
  existingOrders: [],
  products: SEED_PRODUCTS,
});
assert.equal(loyalTriage.auto_approve, true, "RULE-11 should waive advance for loyal buyer <= 10,000");
assert.ok(loyalTriage.triggered_rules.includes("RULE-11"));

const regularTriage = evaluateCodRiskTriage({
  items: twoPanjabi,
  pricing: pricingOver5k,
  address: completeAddr,
  paymentMethod: "cod",
  buyerProfile: regularBuyer,
  placedHourBdt: 13,
  existingOrders: [],
  products: SEED_PRODUCTS,
});
assert.equal(regularTriage.recommended_action, "request_10pct_advance", "RULE-03 should request 10% advance");
assert.ok(regularTriage.require_advance_bdt > 0);

// 5. RULE-04 & RULE-08: Repeat RTO blocked on COD, fast-tracked on Prepaid
const repeatRtoBuyer = SEED_BUYER_PROFILES[1]; // 3 RTOs
const rtoCodTriage = evaluateCodRiskTriage({
  items: onePanjabi,
  pricing: pMetro,
  address: completeAddr,
  paymentMethod: "cod",
  buyerProfile: repeatRtoBuyer,
  placedHourBdt: 13,
  existingOrders: [],
  products: SEED_PRODUCTS,
});
assert.equal(rtoCodTriage.risk_level, "high");
assert.equal(rtoCodTriage.recommended_action, "block_auto_cod");
assert.ok(rtoCodTriage.triggered_rules.includes("RULE-04"));

const rtoPrepaidTriage = evaluateCodRiskTriage({
  items: onePanjabi,
  pricing: pMetro,
  address: completeAddr,
  paymentMethod: "bkash_sandbox",
  buyerProfile: repeatRtoBuyer,
  placedHourBdt: 13,
  existingOrders: [],
  products: SEED_PRODUCTS,
});
assert.equal(rtoPrepaidTriage.auto_approve, true, "RULE-08 prepaid should fast-track");
assert.ok(rtoPrepaidTriage.triggered_rules.includes("RULE-08"));

// 6. RULE-07 & EDGE-04: High-velocity duplicate check within 15 mins
const recentOrder = {
  ...SEED_ORDERS[0],
  buyer_phone_hash: regularBuyer.phone_hash,
  created_at: new Date().toISOString(),
  items: onePanjabi,
};
const dupTriage = evaluateCodRiskTriage({
  items: onePanjabi,
  pricing: pMetro,
  address: completeAddr,
  paymentMethod: "cod",
  buyerProfile: regularBuyer,
  placedHourBdt: 17, // Also checks RULE-10 next-day SLA
  existingOrders: [recentOrder],
  products: SEED_PRODUCTS,
});
assert.ok(dupTriage.edge_flags.includes("EDGE-04"), "RULE-07 must flag EDGE-04 duplicate");
assert.equal(dupTriage.auto_approve, false);
assert.match(dupTriage.sla_target, /Next-day/, "RULE-10 after 4pm must target next-day");

// 7. RULE-09 & Agent A storefront Q&A
const agentARes = runAgentAStorefrontAssistant(
  "Can I return the honey jar and what is shipping to Dhaka?",
  SEED_PRODUCTS,
  honey.slug
);
assert.ok(agentARes.rule_citations.includes("RULE-09"));
assert.ok(agentARes.rule_citations.includes("RULE-01"));
assert.equal(agentARes.engine_mode, "deterministic_fallback");

console.log("All 7 deterministic rule & agent assertions passed!");
