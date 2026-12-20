import type { Metadata } from "next";
import { PolicyPageView } from "@/components/storefront/PolicyPageView";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Privacy Policy" };
export default function Page() { return <PolicyPageView slug="privacy-policy" />; }
