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
