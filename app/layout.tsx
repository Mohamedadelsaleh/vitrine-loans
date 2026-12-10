import type { Metadata } from "next";
import "./globals.css";
import { Pager, Strip } from "@/components/shell";

export const metadata: Metadata = {
  title: "Vitrine — collection and loan desk",
  description:
    "Loan requests, condition reports and object movements for a museum collection, on a live database.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Strip />
        <main>{children}</main>
        <Pager />
        <footer className="wrap">
          <div className="foot">
            <span>Vitrine — Meridian Museum of Decorative Arts</span>
            <span>Invented collection · live database · Next.js App Router</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
