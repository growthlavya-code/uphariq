import { describe, it, expect } from "vitest";
import crypto from "crypto";
import {
  encryptSecret,
  decryptSecret,
  verifyHmacSignature,
  generateTotpSecret,
  generateTotpCode,
  verifyTotpCode,
} from "@/lib/crypto";
import { checkIndiaPinServiceability, calculateServerPricing } from "@/lib/commerce";
import { buildProductJsonLd } from "@/lib/seo";
import { generateCrosswordLayout, buildMonthCalendar } from "@/lib/crossword-engine";
import { validateBlueprintFields } from "@/lib/integration-blueprints";
import { prisma } from "@/lib/prisma";

describe("Uphariq Security & Cryptography", () => {
  it("encrypts and decrypts integration secrets using AES-256-GCM", () => {
    const raw = JSON.stringify({ apiSecret: "rzp_test_secret_12345" });
    const encrypted = encryptSecret(raw);
    expect(encrypted).not.toContain("rzp_test_secret_12345");
    expect(decryptSecret(encrypted)).toBe(raw);
  });

  it("verifies HMAC-SHA256 webhook signatures and rejects tampered payloads", () => {
    const secret = "uphariq_test_webhook_secret";
    const body = JSON.stringify({ event: "payment.captured", amount: 799 });
    const validSig = crypto.createHmac("sha256", secret).update(body).digest("hex");
    expect(verifyHmacSignature(body, validSig, secret)).toBe(true);
    expect(verifyHmacSignature(body + " ", validSig, secret)).toBe(false);
    expect(verifyHmacSignature(body, "0000deadbeef", secret)).toBe(false);
  });

  it("generates and verifies 6-digit RFC-6238 TOTP MFA codes", () => {
    const secret = generateTotpSecret();
    const code = generateTotpCode(secret);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotpCode(secret, code)).toBe(true);
    expect(verifyTotpCode(secret, "000000")).toBe(false);
  });
});

describe("Uphariq Commerce Engine (Live PostgreSQL)", () => {
  it("evaluates Indian PIN code serviceability accurately", () => {
    const mumbai = checkIndiaPinServiceability("400050");
    expect(mumbai.serviceable).toBe(true);
    expect(mumbai.state).toBe("Maharashtra");
    expect(mumbai.codAvailable).toBe(true);

    const invalid = checkIndiaPinServiceability("000123");
    expect(invalid.serviceable).toBe(false);
  });

  it("calculates server-side GST (CGST/SGST vs IGST), coupons, personalization & gift cards", async () => {
    const variant = await prisma.productVariant.findFirst({
      where: { isAvailable: true, stockQuantity: { gte: 5 } },
      include: { product: true },
    });
    expect(variant).not.toBeNull();

    // Intra-state Rajasthan (CGST + SGST) with WELCOME10 coupon
    const rjPricing = await calculateServerPricing({
      items: [{ variantId: variant!.id, quantity: 1, personalization: { customName: "Aarav" } }],
      discountCode: "WELCOME10",
      shippingState: "Rajasthan",
      pincode: "342005",
      paymentMethod: "UPI",
    });

    expect(rjPricing.isInterstateGst).toBe(false);
    expect(rjPricing.cgst).toBeGreaterThan(0);
    expect(rjPricing.sgst).toBe(rjPricing.cgst);
    expect(rjPricing.igst).toBe(0);
    expect(rjPricing.appliedDiscountCode).toBe("WELCOME10");
    expect(rjPricing.discountTotal).toBeGreaterThan(0);

    // Inter-state Maharashtra (IGST) with automatic BUNDLE15 (2 items) + COD fee
    const mhPricing = await calculateServerPricing({
      items: [{ variantId: variant!.id, quantity: 2 }],
      shippingState: "Maharashtra",
      pincode: "400050",
      paymentMethod: "COD",
    });

    expect(mhPricing.isInterstateGst).toBe(true);
    expect(mhPricing.igst).toBeGreaterThan(0);
    expect(mhPricing.cgst).toBe(0);
    expect(mhPricing.codFee).toBe(49);
    expect(mhPricing.appliedDiscountCode).toBe("BUNDLE15");
    expect(mhPricing.shippingTotal).toBe(0); // Free shipping over ₹499
  });
});

describe("Uphariq SEO & Structured Data Validation", () => {
  it("omits AggregateRating when a product has zero genuine reviews", () => {
    const ld = buildProductJsonLd({
      title: "Test Frame",
      slug: "test-frame",
      brand: "Uphariq",
      sku: "UPH-TEST-1",
      returnWindowDays: 7,
      ratingAverage: 0,
      reviewCount: 0,
      media: [{ url: "https://cdn.shopify.com/sample.webp" }],
      variants: [{ sku: "UPH-TEST-1", title: "8x12", price: 599, stockQuantity: 10, isAvailable: true }],
    });

    expect(ld["@type"]).toBe("Product");
    expect(ld.aggregateRating).toBeUndefined();
    expect(ld.offers.priceCurrency).toBe("INR");
    expect(ld.offers.hasMerchantReturnPolicy.merchantReturnDays).toBe(7);
  });
});

describe("Uphariq Personalization Engine & Integration Blueprints", () => {
  it("generates collision-free intersecting Family Crossword layouts up to 20 names", () => {
    const res = generateCrosswordLayout(["RAJESH", "SUNITA", "AARAV", "PRIYA", "MEERA", "KABIR"]);
    expect(res.placedNames.length).toBe(6);
    expect(res.tiles.length).toBeGreaterThan(15);
    expect(res.rows).toBeGreaterThan(0);
    expect(res.cols).toBeGreaterThan(0);
  });

  it("accurately validates leap-year February (29 days in 2024 vs 28 in 2025)", () => {
    const feb2024 = buildMonthCalendar(2024, 1);
    const feb2025 = buildMonthCalendar(2025, 1);
    expect(feb2024.isLeapYear).toBe(true);
    expect(feb2024.daysInMonth).toBe(29);
    expect(feb2025.isLeapYear).toBe(false);
    expect(feb2025.daysInMonth).toBe(28);
  });

  it("enforces provider-specific credential format validation for Razorpay and GA4", () => {
    const badRzp = validateBlueprintFields("razorpay", { keyId: "bad_key" }, { keySecret: "sec" }, []);
    expect(badRzp.ok).toBe(false);
    const goodRzp = validateBlueprintFields("razorpay", { keyId: "rzp_test_ABC123" }, { keySecret: "sec" }, []);
    expect(goodRzp.ok).toBe(true);
    const goodGa4 = validateBlueprintFields("ga4", { measurementId: "G-UPHARIQ2026" }, {}, []);
    expect(goodGa4.ok).toBe(true);
  });
});
