import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MarketLink | Independent stores, connected catalogs",
  description: "Discover our products and our partner's collection through independent REST APIs.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
