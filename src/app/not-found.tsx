import Link from "next/link";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";

export default function NotFound() {
  return (
    <StorefrontShell>
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-5">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8c6239]">404 · Page Not Found</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#23211f]">
          We couldn&apos;t find that frame or page.
        </h1>
        <p className="text-sm text-[#5b534b]">
          The link may have moved or been archived. Explore our live wall art & gifting collections below.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className="px-6 py-3 rounded-full bg-[#23211f] text-white text-sm font-semibold">
            Return Home
          </Link>
          <Link href="/shop" className="px-6 py-3 rounded-full border border-[#23211f] text-[#23211f] text-sm font-semibold">
            Browse All Frames
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
