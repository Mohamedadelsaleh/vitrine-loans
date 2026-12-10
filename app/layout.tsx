import type { Metadata } from "next";
import { Bitter, Public_Sans } from "next/font/google";
import "./globals.css";

// Both faces are fetched and self-hosted by the Next build, so the page makes
// no third-party font request at runtime.
const display = Bitter({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const text = Public_Sans({ subsets: ["latin"], variable: "--font-text", display: "swap" });
import { Pager, Strip } from "@/components/shell";

export const metadata: Metadata = {
  title: "Vitrine — collection and loan desk",
  description:
    "Loan requests, condition reports and object movements for a museum collection, on a live database.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        <script
          // Runs before the page paints: an explicit choice wins, otherwise the
          // system preference decides. No flash on reload, no layout shift.
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var s=localStorage.getItem('vitrine-theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=(s==='light'||s==='dark')?s:(m?'dark':'light');}catch(e){}})();",
          }}
        />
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
