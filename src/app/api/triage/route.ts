import { NextRequest, NextResponse } from "next/server";
import {
  calculatePricing,
  evaluateCodRiskTriage,
  extractBanglishAddress,
} from "@/lib/commerce-engine";
import {
  SEED_BUYER_PROFILES,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from "@/lib/seed-data";
import { CartItem, PaymentMethod } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawAddress: string = body.rawAddress || "";
    const buyerNote: string = body.buyerNote || "";
    const paymentMethod: PaymentMethod = body.paymentMethod || "cod";
    const couponCode: string | null = body.couponCode || null;
    const placedHourBdt: number =
      typeof body.placedHourBdt === "number" ? body.placedHourBdt : 13;

    const items: CartItem[] =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items
        : [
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
              vat_applicable: true,
              returnable: true,
            },
          ];

    const buyerProfile =
      SEED_BUYER_PROFILES.find((b) => b.phone_hash === body.buyerPhoneHash) ||
      SEED_BUYER_PROFILES[2];

    const address = extractBanglishAddress(rawAddress, buyerNote);
    const pricing = calculatePricing(items, address.zone, couponCode);
    const triage = evaluateCodRiskTriage({
      items,
      pricing,
      address,
      paymentMethod,
      buyerProfile,
      placedHourBdt,
      existingOrders: SEED_ORDERS,
      products: SEED_PRODUCTS,
    });

    return NextResponse.json({
      ok: true,
      synthetic_demo_data: true,
      engine_mode: triage.engine_mode,
      address,
      pricing,
      triage,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid payload" },
      { status: 400 }
    );
  }
}
