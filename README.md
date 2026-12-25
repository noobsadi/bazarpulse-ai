# BazarPulse AI

**Editorial E-Commerce Storefront & AI COD Risk Operations Platform for Dhaka SME & F-Commerce Merchants.**

> **Transparency Notice:** All catalog products, buyer phone-hashes, and orders are **Synthetic Demo Data**. All RTO savings and monthly margin recovery numbers are **Projections**. Every route opens publicly with zero login wall, zero payment wall, and zero external API keys required (deterministic rule-and-retrieval-grounded fallback engine active).

## Problem & Target Metrics
- **Users:** Independent Dhaka SME & F-Commerce store owners and dispatch managers (Mirpur, Uttara, Dhanmondi, New Market) fulfilling 30–400 daily orders.
- **Target Outcomes:**
  - Reduce Cash-on-Delivery Return-to-Origin (RTO) failure rate from **22% (Baseline Estimate)** to **<= 9%**.
  - Reduce order-to-dispatch triage time from **5.0 minutes** to **< 30 seconds**.

## Enforced Deterministic Commerce & COD Rules
- `RULE-01`: Zone-based shipping (Dhaka Metro BDT 70, Suburbs BDT 110, Outside Dhaka BDT 130; Free >= BDT 3,000).
- `RULE-02`: Single coupon capped at 25% applied first -> 7.5% VAT on discounted Apparel/Electronics -> shipping last.
- `RULE-03` & `RULE-11`: COD > BDT 5,000 requires 10% advance or merchant approval, waived up to BDT 10,000 for loyal buyers (>= 5 delivered, 0 RTO).
- `RULE-04`: Repeat RTO buyers (>= 2 RTOs or > 40% return rate) marked `high` risk and blocked from auto-COD.
- `RULE-05` & `EDGE-01`: Bangla/Banglish address completeness check (district/thana + road/house or landmark).
- `RULE-06`: Atomic inventory reservation on confirmation/dispatch.
- `RULE-07` & `EDGE-04`: High-velocity duplicate order check (same SKU + phone-hash within 15 mins).
- `RULE-08`: Prepaid sandbox fast-track (bKash/Nagad/Card).
- `RULE-09`: 7-day return window & non-returnable hygiene/perishable disclosure.
- `RULE-10` & `RULE-12`: 4:00 PM BDT dispatch SLA & Steadfast/Pathao/RedX courier manifest routing.

## 12 Public Routes
- `/` — Editorial Storefront Home & Live Banglish COD Triage Preview
- `/shop` — Full Catalog & Variant Explorer
- `/product/[slug]` — Product Detail Page & Embedded Agent A Buyer Assistant
- `/cart` — Shopping Cart & Live VAT/Coupon/Shipping Calculator
- `/checkout` — Smart Checkout (COD & Prepaid Sandbox) with Live Pre-Flight Risk Score
- `/track` — Order Tracking & Digital Invoice
- `/app` — Merchant Operations Command Center
- `/triage` — COD Risk & Human-in-the-Loop Approval Workbench
- `/inventory` — Atomic SKU Stock Ledger & Steadfast/Pathao/RedX Manifest Builder
- `/agents` — Dual-Agent AI Harness Playground (`POST /api/agent-a`, `POST /api/triage`)
- `/rules` — Merchant Policy & Deterministic Rules Engine
- `/audit` — Immutable Decision Audit Log & RTO Impact Tracker

## Local Development & Verification
```bash
npm install
npm run test:engine
npm run build
npm run dev
```
