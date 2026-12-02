import type { Metadata } from "next";
import { DM_Sans, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { StoreShell } from "@/components/store-shell";
import { SITE_URL, SITE_NAME } from "@/lib/site";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ClickCart – Simple & Fast Online Shopping (USA & UK)",
    template: "%s",
  },
  description:
    "Shop curated electronics, fashion, home & kitchen, beauty, sports, toys, books, and groceries online at ClickCart with fast USA and UK delivery.",
  keywords: [
    "ClickCart",
    "online shopping",
    "ecommerce USA",
    "ecommerce UK",
    "electronics",
    "fashion",
    "home and kitchen",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: "/favicon.svg",
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "ClickCart – Simple & Fast Online Shopping (USA & UK)",
    description:
      "Shop curated electronics, fashion, home & kitchen, beauty, sports, toys, books, and groceries online at ClickCart.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "ClickCart – USA & UK Online Shopping Store",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ClickCart – Simple & Fast Online Shopping (USA & UK)",
    description:
      "Shop curated electronics, fashion, home & kitchen, beauty, sports, toys, books, and groceries online at ClickCart.",
    images: [`${SITE_URL}/og-image.png`],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${dmSans.variable} ${manrope.variable}`}>
      <body className={`${dmSans.className} min-h-screen flex flex-col`}>
        <Providers>
          <StoreShell>{children}</StoreShell>
        </Providers>
      </body>
    </html>
  );
}
