import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/nav";

export const metadata: Metadata = {
  title: "Vitrine — collection and loan desk",
  description:
    "Loan requests, condition reports and object movements for a museum collection, on a live database.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="masthead">
          <div className="shell masthead__in">
            <div className="wordmark">
              <span className="wordmark__name">Vitrine</span>
              <span className="wordmark__sub">Collection &amp; loan desk</span>
            </div>
            <Nav />
          </div>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <div className="shell footer__in">
            <span>Vitrine — Meridian Museum of Decorative Arts</span>
            <span>Invented collection · live database · Next.js App Router</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
