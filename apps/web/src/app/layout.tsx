import type { Metadata } from "next";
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
    <html data-type="software" lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
