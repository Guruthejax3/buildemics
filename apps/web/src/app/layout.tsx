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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Buildemics — Student Research Directory", template: "%s | Buildemics" },
  description: "A student research directory for grades 6–12, with one-to-one mentorship from PhD researchers and profiles students choose to publish.",
  openGraph: { siteName: "Buildemics", type: "website", title: "Buildemics — Student Research Directory", description: "Real research. Real mentors. One-to-one guidance from PhD researchers for students in grades 6–12." },
  twitter: { card: "summary_large_image" },
  other: { "page-type": "software", "site-kind": "software" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html data-type="software" lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Script id="buildemics-theme-init" strategy="beforeInteractive">{`(() => { try { const saved = localStorage.getItem("buildemics-theme"); const theme = saved === "dark" || saved === "light" ? saved : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme; } catch {} })();`}</Script>
        {children}
      </body>
    </html>
  );
}
