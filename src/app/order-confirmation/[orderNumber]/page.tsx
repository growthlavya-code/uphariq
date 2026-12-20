import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { formatInr } from "@/lib/commerce";
import { CheckCircle2, Package } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, timeline: { orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();

  const addr = order.shippingAddress as {
    fullName?: string;
    line1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    phone?: string;
  };
  const halfTax = Number((Number(order.taxTotal) / 2).toFixed(2));

  return (
    <StorefrontShell>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="bg-white rounded-3xl border border-[#e5ddd3] p-8 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-[#2c5e3b] mx-auto" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#8c6239] font-semibold">
            Thank You For Shopping With Uphariq
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#23211f]">
            Order #{order.orderNumber} Received
          </h1>
          <p className="text-sm text-[#5b534b]">
            Status: <strong>{order.status.replace(/_/g, " ")}</strong> · Payment:{" "}
            <strong>{order.paymentMethod} ({order.paymentStatus})</strong>
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3 no-print">
            <Link
              href={`/track-order?orderNumber=${order.orderNumber}`}
              className="px-5 py-2.5 rounded-full bg-[#23211f] text-white text-xs font-semibold"
            >
              Track Order
            </Link>
            <Link
              href="/shop"
              className="px-5 py-2.5 rounded-full border border-[#dcd2c6] text-[#23211f] text-xs font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Printable Tax Invoice Summary */}
        <div className="bg-white rounded-3xl border border-[#e5ddd3] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap justify-between gap-4 border-b border-[#e5ddd3] pb-4">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#23211f]">
                Tax Invoice / Order Receipt
              </h2>
              <p className="text-xs text-[#797068]">
                Invoice No: {order.invoiceNumber || order.orderNumber} · Date:{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN")}
              </p>
            </div>
            <div className="text-right text-xs text-[#5b534b]">
              <p className="font-semibold text-[#23211f]">Uphariq Enterprises</p>
              <p>Jodhpur, Rajasthan 342005, India</p>
              <p>Uphariq@gmail.com · +91 9166279396</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#5b534b]">
            <div>
              <p className="font-semibold text-[#23211f] mb-1">Ship To:</p>
              <p>{addr.fullName}</p>
              <p>{addr.line1}</p>
              <p>
                {addr.city}, {addr.state} — {addr.postalCode}
              </p>
              <p>{addr.phone}</p>
            </div>
            <div className="sm:text-right">
              <p className="font-semibold text-[#23211f] mb-1">Tax Type:</p>
              <p>{order.isInterstateGst ? "Inter-state Supply (IGST 12%)" : "Intra-state Rajasthan (CGST 6% + SGST 6%)"}</p>
              {order.gstin && <p>Buyer GSTIN: {order.gstin}</p>}
            </div>
          </div>

          <div className="divide-y divide-[#f0eae2]">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <Package className="w-4 h-4 text-[#8c6239] shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-[#23211f] truncate">{item.productTitle}</p>
                    <p className="text-xs text-[#797068]">
                      {item.variantTitle} · HSN {item.hsnCode || "4414"} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold shrink-0">{formatInr(Number(item.totalPrice))}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#e5ddd3] pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#5b534b]">
              <span>Subtotal</span>
              <span>{formatInr(Number(order.subtotal))}</span>
            </div>
            {Number(order.discountTotal) > 0 && (
              <div className="flex justify-between text-[#2c5e3b]">
                <span>Discount ({order.discountCode})</span>
                <span>−{formatInr(Number(order.discountTotal))}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5b534b]">
              <span>Shipping</span>
              <span>{Number(order.shippingTotal) === 0 ? "FREE" : formatInr(Number(order.shippingTotal))}</span>
            </div>
            {order.isInterstateGst ? (
              <div className="flex justify-between text-xs text-[#797068]">
                <span>IGST (12% included)</span>
                <span>{formatInr(Number(order.taxTotal))}</span>
              </div>
            ) : (
              <div className="flex justify-between text-xs text-[#797068]">
                <span>CGST (6%) + SGST (6%) included</span>
                <span>{formatInr(halfTax)} + {formatInr(halfTax)}</span>
              </div>
            )}
            <div className="flex justify-between font-semibold text-base text-[#23211f] pt-2 border-t border-[#e5ddd3]">
              <span>Grand Total</span>
              <span>{formatInr(Number(order.grandTotal))}</span>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
