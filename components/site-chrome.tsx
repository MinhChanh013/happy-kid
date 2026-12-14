"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FloatingContact } from "@/components/floating-contact";
import { ScrollToTopButton } from "@/components/scroll-to-top-button";
import { ClinicJsonLd } from "@/lib/seo/jsonld";

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <ClinicJsonLd />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <FloatingContact />
      <ScrollToTopButton />
    </>
  );
}