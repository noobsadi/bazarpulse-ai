import React from "react";
import { Product } from "@/lib/types";

interface ProductArtworkProps {
  product: Pick<Product, "name" | "category" | "pattern" | "accent_hex" | "origin_hub">;
  compact?: boolean;
}

export function ProductArtwork({ product, compact = false }: ProductArtworkProps) {
  const heightClass = compact ? "h-40" : "h-56";

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden rounded-lg border border-[#E2E5EC]`}
      style={{ backgroundColor: product.accent_hex }}
    >
      <svg
        viewBox="0 0 400 260"
        className="h-full w-full object-cover"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`pat-${product.pattern}-${product.accent_hex.replace("#", "")}`}
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            {product.pattern === "jamdani" && (
              <>
                <path
                  d="M20 4 L36 20 L20 36 L4 20 Z"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.2"
                />
                <circle cx="20" cy="20" r="3" fill="rgba(255,255,255,0.3)" />
              </>
            )}
            {product.pattern === "muslin" && (
              <>
                <path
                  d="M0 20 Q10 10 20 20 T40 20"
                  fill="none"
                  stroke="rgba(255,255,255,0.24)"
                  strokeWidth="1.2"
                />
                <circle cx="10" cy="10" r="1.5" fill="rgba(255,255,255,0.28)" />
                <circle cx="30" cy="30" r="1.5" fill="rgba(255,255,255,0.28)" />
              </>
            )}
            {product.pattern === "tech" && (
              <>
                <path
                  d="M0 20 H40 M20 0 V40"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />
                <rect
                  x="16"
                  y="16"
                  width="8"
                  height="8"
                  fill="none"
                  stroke="rgba(255,255,255,0.26)"
                  strokeWidth="1"
                />
              </>
            )}
            {product.pattern === "brass" && (
              <>
                <circle
                  cx="20"
                  cy="20"
                  r="14"
                  fill="none"
                  stroke="rgba(255,244,214,0.24)"
                  strokeWidth="1.2"
                />
                <circle cx="20" cy="20" r="5" fill="rgba(255,244,214,0.22)" />
              </>
            )}
            {product.pattern === "terracotta" && (
              <>
                <path
                  d="M0 30 L20 10 L40 30"
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.2"
                />
                <line
                  x1="0"
                  y1="38"
                  x2="40"
                  y2="38"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1"
                />
              </>
            )}
            {product.pattern === "denim" && (
              <>
                <path
                  d="M-10 40 L40 -10 M10 50 L50 10"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1.2"
                />
              </>
            )}
          </pattern>
        </defs>
        <rect
          width="400"
          height="260"
          fill={`url(#pat-${product.pattern}-${product.accent_hex.replace("#", "")})`}
        />
        <rect
          x="20"
          y="20"
          width="360"
          height="220"
          rx="10"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        />
        <text
          x="36"
          y="54"
          fill="rgba(255,255,255,0.82)"
          fontSize="12"
          fontFamily="system-ui, sans-serif"
          fontWeight="600"
        >
          {product.category}
        </text>
        <text
          x="36"
          y="222"
          fill="rgba(255,255,255,0.88)"
          fontSize="11"
          fontFamily="system-ui, sans-serif"
        >
          {product.origin_hub}
        </text>
      </svg>
      <div className="absolute bottom-3 right-3 rounded-md bg-white/95 px-2.5 py-1 text-xs font-medium text-[#0F1A24]">
        Synthetic Demo SKU
      </div>
    </div>
  );
}
