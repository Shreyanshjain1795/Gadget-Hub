import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Gadget Hub",
  description: "Phones, laptops, audio and wearables at honest prices.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={manrope.className}>
        <header className="site-header">
          <a href="/" className="brand">
            Gadget Hub
          </a>
        </header>
        <main className="page">{children}</main>
      </body>
    </html>
  );
}
