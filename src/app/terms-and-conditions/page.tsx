import type { Metadata } from "next";
import { PolicyPageView } from "@/components/storefront/PolicyPageView";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Terms and Conditions" };
export default function Page() { return <PolicyPageView slug="terms-and-conditions" />; }
