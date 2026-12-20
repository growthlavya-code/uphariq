import type { Metadata } from "next";
import { PolicyPageView } from "@/components/storefront/PolicyPageView";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About Uphariq — Personalised Gifts & Spiritual Wall Art" };
export default function Page() { return <PolicyPageView slug="about-us" />; }
