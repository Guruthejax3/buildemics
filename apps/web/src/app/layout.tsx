import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Buildemics — Student Research Directory", template: "%s | Buildemics" },
  description: "Meet student researchers and builders exploring questions that matter to them.",
  openGraph: { siteName: "Buildemics", type: "website", title: "Buildemics — Student Research Directory", description: "Real research. Real mentors. One to one with PhD researchers, grades 6 to 12." },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
