import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import "./typography-overrides.css";
import "./responsive.css";
import { AntdAppProvider } from "@/components/antd-app-provider";
import { SiteChrome } from "@/components/site-chrome";
import { baseMetadata } from "@/lib/seo/metadata";
import { ClinicJsonLd } from "@/lib/seo/jsonld";

const roboto = Roboto({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap"
});

export const metadata: Metadata = baseMetadata();

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi" className={`${roboto.variable} ${roboto.className}`}>
      <body>
        <ClinicJsonLd />
        <AntdAppProvider>
          <SiteChrome>{children}</SiteChrome>
        </AntdAppProvider>
      </body>
    </html>
  );
}