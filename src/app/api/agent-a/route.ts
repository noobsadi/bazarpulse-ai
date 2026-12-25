import { NextRequest, NextResponse } from "next/server";
import { runAgentAStorefrontAssistant } from "@/lib/commerce-engine";
import { SEED_PRODUCTS } from "@/lib/seed-data";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const query = String(body.query || "What are the delivery charges inside Dhaka?");
    const activeProductSlug = body.activeProductSlug
      ? String(body.activeProductSlug)
      : undefined;

    const result = runAgentAStorefrontAssistant(
      query,
      SEED_PRODUCTS,
      activeProductSlug
    );
    return NextResponse.json({
      ok: true,
      synthetic_demo_data: true,
      ...result,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
