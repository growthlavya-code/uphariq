import type { Metadata } from "next";
import { PolicyPageView } from "@/components/storefront/PolicyPageView";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cancellation Policy" };
export default function Page() { return <PolicyPageView slug="cancellation-policy" />; }
