import type { Metadata } from "next";
import { PolicyPageView } from "@/components/storefront/PolicyPageView";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Return and Refund Policy" };
export default function Page() { return <PolicyPageView slug="return-and-refund-policy" />; }
