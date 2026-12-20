import React from "react";
import { prisma } from "@/lib/prisma";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { QuickViewModal, AiAssistantWidget, CookieConsentBanner } from "./Overlays";

export async function StorefrontShell({ children }: { children: React.ReactNode }) {
  const [announcementSection, headerMenu] = await Promise.all([
    prisma.homepageSection.findUnique({ where: { key: "announcement-bar" } }).catch(() => null),
    prisma.navigationMenu.findUnique({ where: { location: "HEADER_MAIN" } }).catch(() => null),
  ]);

  const announcement = announcementSection?.isVisible ? announcementSection.title : undefined;
  const navItems = Array.isArray(headerMenu?.items)
    ? (headerMenu.items as { label: string; href: string }[])
    : undefined;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar announcement={announcement} navItems={navItems} />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <AiAssistantWidget />
      <CookieConsentBanner />
    </div>
  );
}
