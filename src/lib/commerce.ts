import { prisma } from "./prisma";

export interface PinServiceabilityResult {
  pincode: string;
  serviceable: boolean;
  codAvailable: boolean;
  city: string;
  state: string;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  standardShippingFee: number;
  codFee: number;
  courierOptions: { name: string; etaDays: string; rate: number }[];
}

const PIN_PREFIX_ZONES: Record<
  string,
  { state: string; hub: string; minDays: number; maxDays: number; rate: number }
> = {
  "34": { state: "Rajasthan", hub: "Jodhpur / Western Rajasthan", minDays: 2, maxDays: 3, rate: 49 },
  "30": { state: "Rajasthan", hub: "Jaipur / Rajasthan", minDays: 2, maxDays: 4, rate: 49 },
  "31": { state: "Rajasthan", hub: "Udaipur / Rajasthan", minDays: 2, maxDays: 4, rate: 49 },
  "38": { state: "Gujarat", hub: "Ahmedabad / Gujarat", minDays: 3, maxDays: 4, rate: 59 },
  "39": { state: "Gujarat", hub: "Surat / Vadodara", minDays: 3, maxDays: 4, rate: 59 },
  "11": { state: "Delhi NCR", hub: "New Delhi / NCR", minDays: 3, maxDays: 5, rate: 59 },
  "12": { state: "Haryana", hub: "Gurugram / Faridabad", minDays: 3, maxDays: 5, rate: 59 },
  "20": { state: "Uttar Pradesh", hub: "Noida / Ghaziabad", minDays: 3, maxDays: 5, rate: 65 },
  "40": { state: "Maharashtra", hub: "Mumbai / Thane", minDays: 3, maxDays: 5, rate: 69 },
  "41": { state: "Maharashtra", hub: "Pune / Western Maharashtra", minDays: 3, maxDays: 5, rate: 69 },
  "56": { state: "Karnataka", hub: "Bengaluru", minDays: 4, maxDays: 6, rate: 79 },
  "50": { state: "Telangana", hub: "Hyderabad", minDays: 4, maxDays: 6, rate: 79 },
  "60": { state: "Tamil Nadu", hub: "Chennai", minDays: 4, maxDays: 6, rate: 79 },
  "70": { state: "West Bengal", hub: "Kolkata", minDays: 4, maxDays: 6, rate: 79 },
};

export function checkIndiaPinServiceability(pincode: string): PinServiceabilityResult {
  const clean = pincode.trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return {
      pincode: clean,
      serviceable: false,
      codAvailable: false,
      city: "",
      state: "",
      estimatedDaysMin: 0,
      estimatedDaysMax: 0,
      standardShippingFee: 0,
      codFee: 0,
      courierOptions: [],
    };
  }

  const prefix2 = clean.slice(0, 2);
  const zone = PIN_PREFIX_ZONES[prefix2] || {
    state: "India",
    hub: "Pan-India Serviceable Zone",
    minDays: 4,
    maxDays: 7,
    rate: 79,
  };

  return {
    pincode: clean,
    serviceable: true,
    codAvailable: true,
    city: zone.hub,
    state: zone.state,
    estimatedDaysMin: zone.minDays,
    estimatedDaysMax: zone.maxDays,
    standardShippingFee: zone.rate,
    codFee: 49,
    courierOptions: [
      {
        name: "Delhivery Surface (Protective Frame Handling)",
        etaDays: `${zone.minDays}-${zone.maxDays} business days`,
        rate: zone.rate,
      },
      {
        name: "Shiprocket Express Air",
        etaDays: `${Math.max(2, zone.minDays - 1)}-${Math.max(3, zone.maxDays - 2)} business days`,
        rate: zone.rate + 60,
      },
    ],
  };
}

export interface ServerCartItemInput {
  variantId: string;
  quantity: number;
  personalization?: {
    giftMessage?: string;
    customName?: string;
  } | null;
}

export interface PricingSummary {
  items: {
    variantId: string;
    productId: string;
    productTitle: string;
    productSlug: string;
    variantTitle: string;
    sku: string;
    imageUrl: string | null;
    quantity: number;
    unitPrice: number;
    personalizationFee: number;
    lineSubtotal: number;
    taxRate: number;
    taxAmount: number;
    hsnCode: string;
    availableStock: number;
    personalization?: Record<string, unknown> | null;
  }[];
  subtotal: number;
  discountTotal: number;
  appliedDiscountCode: string | null;
  appliedDiscountTitle: string | null;
  giftCardTotal: number;
  appliedGiftCardCode: string | null;
  shippingTotal: number;
  codFee: number;
  taxTotal: number;
  isInterstateGst: boolean;
  cgst: number;
  sgst: number;
  igst: number;
  grandTotal: number;
  totalQuantity: number;
  stockErrors: string[];
}

/**
 * Authoritative server-side cart/order price calculator.
 * Never trusts client-supplied unit prices, discounts, shipping, or tax.
 */
export async function calculateServerPricing(params: {
  items: ServerCartItemInput[];
  discountCode?: string | null;
  giftCardCode?: string | null;
  shippingState?: string | null;
  pincode?: string | null;
  paymentMethod?: string | null;
}): Promise<PricingSummary> {
  const variantIds = [...new Set(params.items.map((i) => i.variantId))];
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: { include: { media: { orderBy: { position: "asc" }, take: 1 } } } },
  });
  const variantMap = new Map(variants.map((v) => [v.id, v]));

  const stockErrors: string[] = [];
  let subtotal = 0;
  let totalQuantity = 0;

  const pricedItems = params.items.map((item) => {
    const v = variantMap.get(item.variantId);
    if (!v || !v.isAvailable || v.product.status !== "ACTIVE") {
      throw new Error(`Product variant ${item.variantId} is no longer available`);
    }
    const qty = Math.max(1, Math.min(50, Math.floor(item.quantity)));
    const availableStock = Math.max(0, v.stockQuantity - v.reservedQuantity);
    if (qty > availableStock && !v.product.allowBackorder) {
      stockErrors.push(
        `Only ${availableStock} unit(s) available for ${v.product.title} (${v.title})`
      );
    }

    const basePrice = Number(v.price);
    // Server-validated personalization pricing (+99 if customName provided and enabled)
    let personalizationFee = 0;
    const pConf = v.product.personalizationConfig as
      | { enabled?: boolean; fields?: { key: string; extraPrice?: number }[] }
      | null;
    if (pConf?.enabled && item.personalization?.customName?.trim()) {
      const nameField = pConf.fields?.find((f) => f.key === "customName");
      personalizationFee = nameField?.extraPrice ? Number(nameField.extraPrice) : 0;
    }

    const unitPrice = basePrice + personalizationFee;
    const lineSubtotal = Number((unitPrice * qty).toFixed(2));
    const taxRate = Number(v.product.taxRate || 12);
    // Prices in India are MRP GST-inclusive: tax portion = line * rate / (100 + rate)
    const taxAmount = Number(((lineSubtotal * taxRate) / (100 + taxRate)).toFixed(2));

    subtotal += lineSubtotal;
    totalQuantity += qty;

    return {
      variantId: v.id,
      productId: v.product.id,
      productTitle: v.product.title,
      productSlug: v.product.slug,
      variantTitle: v.title,
      sku: v.sku,
      imageUrl: v.imageUrl || v.product.media[0]?.url || null,
      quantity: qty,
      unitPrice,
      personalizationFee,
      lineSubtotal,
      taxRate,
      taxAmount,
      hsnCode: v.product.hsnCode || "4414",
      availableStock,
      personalization: item.personalization ?? null,
    };
  });

  // Discounts (explicit coupon OR best automatic discount)
  let discountTotal = 0;
  let appliedDiscountCode: string | null = null;
  let appliedDiscountTitle: string | null = null;
  let freeShippingFromCoupon = false;

  const now = new Date();
  const activeDiscounts = await prisma.discount.findMany({
    where: {
      isActive: true,
      startsAt: { lte: now },
      OR: [{ endsAt: null }, { endsAt: { gte: now } }],
    },
  });

  const requestedCode = params.discountCode?.trim().toUpperCase();
  const explicitDiscount = requestedCode
    ? activeDiscounts.find((d) => d.code.toUpperCase() === requestedCode)
    : undefined;

  const candidateDiscounts = explicitDiscount
    ? [explicitDiscount]
    : activeDiscounts.filter((d) => d.isAutomatic);

  for (const d of candidateDiscounts) {
    if (d.usageLimit && d.usageCount >= d.usageLimit) continue;
    if (d.minOrderAmount && subtotal < Number(d.minOrderAmount)) continue;
    if (d.minQuantity && totalQuantity < d.minQuantity) continue;

    if (d.type === "FREE_SHIPPING") {
      freeShippingFromCoupon = true;
      if (!appliedDiscountCode) {
        appliedDiscountCode = d.code;
        appliedDiscountTitle = d.title;
      }
      continue;
    }

    let calc = 0;
    if (d.type === "PERCENTAGE" || d.type === "BUY_MORE_SAVE_MORE") {
      calc = (subtotal * Number(d.value)) / 100;
      if (d.maxDiscountAmount) calc = Math.min(calc, Number(d.maxDiscountAmount));
    } else if (d.type === "FIXED_AMOUNT") {
      calc = Math.min(subtotal, Number(d.value));
    }
    calc = Number(calc.toFixed(2));
    if (calc > discountTotal) {
      discountTotal = calc;
      appliedDiscountCode = d.code;
      appliedDiscountTitle = d.title;
    }
  }

  // Shipping & COD
  const pinInfo = params.pincode ? checkIndiaPinServiceability(params.pincode) : null;
  const baseShipping = pinInfo?.serviceable ? pinInfo.standardShippingFee : 69;
  const freeShippingThreshold = 499;
  const afterDiscountSubtotal = Math.max(0, subtotal - discountTotal);
  const shippingTotal =
    afterDiscountSubtotal >= freeShippingThreshold || freeShippingFromCoupon || subtotal === 0
      ? 0
      : baseShipping;

  const codFee = params.paymentMethod?.toUpperCase() === "COD" ? 49 : 0;

  // Gift card validation
  let giftCardTotal = 0;
  let appliedGiftCardCode: string | null = null;
  if (params.giftCardCode?.trim()) {
    const gc = await prisma.giftCard.findUnique({
      where: { code: params.giftCardCode.trim().toUpperCase() },
    });
    if (gc && gc.isActive && (!gc.expiresAt || gc.expiresAt >= now) && Number(gc.currentBalance) > 0) {
      const payableBeforeGc = afterDiscountSubtotal + shippingTotal + codFee;
      giftCardTotal = Number(Math.min(payableBeforeGc, Number(gc.currentBalance)).toFixed(2));
      appliedGiftCardCode = gc.code;
    }
  }

  const grandTotal = Number(
    Math.max(0, afterDiscountSubtotal + shippingTotal + codFee - giftCardTotal).toFixed(2)
  );

  // Recalculate GST tax breakdown proportionally on discounted merchandise subtotal
  const effectiveRatio = subtotal > 0 ? afterDiscountSubtotal / subtotal : 1;
  const taxTotal = Number(
    pricedItems.reduce((sum, i) => sum + i.taxAmount * effectiveRatio, 0).toFixed(2)
  );
  const destState = (params.shippingState || pinInfo?.state || "").toLowerCase();
  const isInterstateGst = destState !== "" && !destState.includes("rajasthan");
  const cgst = isInterstateGst ? 0 : Number((taxTotal / 2).toFixed(2));
  const sgst = isInterstateGst ? 0 : Number((taxTotal / 2).toFixed(2));
  const igst = isInterstateGst ? taxTotal : 0;

  return {
    items: pricedItems,
    subtotal: Number(subtotal.toFixed(2)),
    discountTotal,
    appliedDiscountCode,
    appliedDiscountTitle,
    giftCardTotal,
    appliedGiftCardCode,
    shippingTotal,
    codFee,
    taxTotal,
    isInterstateGst,
    cgst,
    sgst,
    igst,
    grandTotal,
    totalQuantity,
    stockErrors,
  };
}

export function formatInr(amount: number | string | null | undefined): string {
  const num = typeof amount === "string" ? parseFloat(amount) : Number(amount ?? 0);
  if (isNaN(num)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}
