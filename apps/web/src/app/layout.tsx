import type { Metadata } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  display: "swap",
  style: "normal",
  weight: "100 900",
});
const sora = localFont({
  src: "./fonts/sora-latin-variable.woff2",
  display: "swap",
  style: "normal",
  weight: "400 700",
  variable: "--font-sora",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Buildemics — Student Research Directory", template: "%s | Buildemics" },
  description: "Young Minds. Real Research. Lasting Impact. A student research directory with one-to-one guidance from PhD researchers.",
  openGraph: { siteName: "Buildemics", type: "website", title: "Buildemics — Student Research Directory", description: "Young Minds. Real Research. Lasting Impact. One-to-one guidance from PhD researchers for students in grades 6–12." },
  twitter: { card: "summary_large_image" },
  other: { "page-type": "software", "site-kind": "software" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html data-type="software" lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${sora.variable}`}>
        <Script id="buildemics-theme-init" strategy="beforeInteractive">{`(() => { try { const saved = localStorage.getItem("buildemics-theme"); const theme = saved === "dark" || saved === "light" ? saved : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; } catch {} })();`}</Script>
        <svg aria-hidden="true" className="logo-filter-definitions" focusable="false" height="0" width="0" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter colorInterpolationFilters="sRGB" height="110%" id="buildemics-logo-light" width="110%" x="-5%" y="-5%">
              <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 -1.5 0 0 1.5" />
            </filter>
            <filter colorInterpolationFilters="sRGB" height="110%" id="buildemics-logo-dark" width="110%" x="-5%" y="-5%">
              <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 -1.5 0 0 1.5" />
              <feColorMatrix type="matrix" values="0 0 -.88 0 1.08  0 0 -1.21 0 1.114  0 0 -.26 0 1.032  0 0 0 1 0" />
            </filter>
          </defs>
        </svg>
        {children}
      </body>
    </html>
  );
}
