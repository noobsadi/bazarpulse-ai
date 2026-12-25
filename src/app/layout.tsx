import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store-context";
import { NavigationShell } from "@/components/NavigationShell";

export const metadata: Metadata = {
  title: "BazarPulse AI — Dhaka SME E-Commerce & COD Risk Operations",
  description:
    "Editorial storefront and deterministic AI COD risk triage platform for independent Dhaka SME and F-Commerce merchants.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans">
        <StoreProvider>
          <NavigationShell>{children}</NavigationShell>
        </StoreProvider>
      </body>
    </html>
  );
}
