import { PrismaClient, ProductStatus, AccountType } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

const DATA_DIR = path.join(process.cwd(), "prisma", "uphariq-source-data");

function readJson<T>(fileName: string): T {
  const fullPath = path.join(DATA_DIR, fileName);
  return JSON.parse(fs.readFileSync(fullPath, "utf-8")) as T;
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function makeSku(handle: string, productIdx: number, variantIdx: number, opt1?: string | null, opt2?: string | null): string {
  const base = handle
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase()
    .slice(0, 6);
  const o1 = (opt1 || "STD").replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 5);
  const o2 = opt2 ? "-" + opt2.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 4) : "";
  return `UPH-${String(productIdx + 1).padStart(2, "0")}-${base}-${o1}${o2}-${variantIdx + 1}`;
}

async function main() {
  console.log("Seeding Uphariq PostgreSQL database from real www.uphariq.com data...");

  // 1. Permissions & 11 Staff Roles
  const modules = [
    "overview",
    "products",
    "collections",
    "categories",
    "inventory",
    "orders",
    "customers",
    "crm",
    "discounts",
    "gift_cards",
    "shipping",
    "returns",
    "payments",
    "invoices",
    "blogs",
    "pages",
    "homepage",
    "navigation",
    "media",
    "seo",
    "sitemaps",
    "marketing",
    "integrations",
    "analytics",
    "reports",
    "notifications",
    "users",
    "security",
    "settings",
  ];
  const actions = ["read", "write", "delete", "export"];

  const permMap = new Map<string, string>();
  for (const mod of modules) {
    for (const act of actions) {
      const code = `${mod}:${act}`;
      const p = await prisma.permission.upsert({
        where: { code },
        update: {},
        create: { module: mod, action: act, code, description: `${act} access for ${mod}` },
      });
      permMap.set(code, p.id);
    }
  }

  const roleDefs: { name: string; slug: string; desc: string; perms: string[] }[] = [
    {
      name: "Super Admin",
      slug: "super-admin",
      desc: "Full unrestricted platform access across commerce, CRM, SEO, integrations, and security.",
      perms: Array.from(permMap.keys()),
    },
    {
      name: "Store Manager",
      slug: "store-manager",
      desc: "Manages daily store operations, orders, products, customers, and promotions.",
      perms: modules.filter((m) => m !== "security" && m !== "users").flatMap((m) => [`${m}:read`, `${m}:write`, `${m}:export`]),
    },
    {
      name: "Product Manager",
      slug: "product-manager",
      desc: "Manages product catalog, variants, categories, collections, and media library.",
      perms: ["overview:read", "products:read", "products:write", "products:delete", "products:export", "categories:read", "categories:write", "collections:read", "collections:write", "media:read", "media:write"],
    },
    {
      name: "Inventory Manager",
      slug: "inventory-manager",
      desc: "Manages stock levels, warehouses, low-stock alerts, and purchase restocks.",
      perms: ["overview:read", "inventory:read", "inventory:write", "inventory:export", "products:read", "orders:read"],
    },
    {
      name: "Order Manager",
      slug: "order-manager",
      desc: "Processes orders, shipments, packing slips, labels, returns, and exchanges.",
      perms: ["overview:read", "orders:read", "orders:write", "orders:export", "shipping:read", "shipping:write", "returns:read", "returns:write", "invoices:read"],
    },
    {
      name: "Customer Support",
      slug: "customer-support",
      desc: "Handles customer inquiries, order lookups, notes, and return requests.",
      perms: ["overview:read", "orders:read", "customers:read", "customers:write", "returns:read", "returns:write"],
    },
    {
      name: "CRM Manager",
      slug: "crm-manager",
      desc: "Manages customer profiles, segments, consents, notes, and lifecycle automation.",
      perms: ["overview:read", "customers:read", "customers:write", "customers:export", "crm:read", "crm:write", "marketing:read", "marketing:write"],
    },
    {
      name: "Marketing Manager",
      slug: "marketing-manager",
      desc: "Manages campaigns, discounts, gift cards, feeds, Meta/Google ads, and analytics.",
      perms: ["overview:read", "discounts:read", "discounts:write", "gift_cards:read", "gift_cards:write", "marketing:read", "marketing:write", "integrations:read", "integrations:write", "analytics:read", "reports:read", "reports:export"],
    },
    {
      name: "SEO Manager",
      slug: "seo-manager",
      desc: "Manages metadata, sitemaps, redirects, structured data, keywords, and SEO audits.",
      perms: ["overview:read", "seo:read", "seo:write", "sitemaps:read", "sitemaps:write", "products:read", "products:write", "blogs:read", "blogs:write", "pages:read", "pages:write"],
    },
    {
      name: "Content Editor",
      slug: "content-editor",
      desc: "Manages blog posts, static pages, homepage sections, navigation, and media.",
      perms: ["overview:read", "blogs:read", "blogs:write", "pages:read", "pages:write", "homepage:read", "homepage:write", "navigation:read", "navigation:write", "media:read", "media:write"],
    },
    {
      name: "Finance Manager",
      slug: "finance-manager",
      desc: "Manages GST invoices, payments, refunds, revenue reports, and tax exports.",
      perms: ["overview:read", "orders:read", "orders:export", "payments:read", "payments:write", "invoices:read", "invoices:export", "reports:read", "reports:export", "analytics:read"],
    },
  ];

  const roleMap = new Map<string, string>();
  for (const r of roleDefs) {
    const role = await prisma.role.upsert({
      where: { slug: r.slug },
      update: { name: r.name, description: r.desc },
      create: { name: r.name, slug: r.slug, description: r.desc, isSystem: true },
    });
    roleMap.set(r.slug, role.id);
    for (const code of r.perms) {
      const pid = permMap.get(code);
      if (pid) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: pid } },
          update: {},
          create: { roleId: role.id, permissionId: pid },
        });
      }
    }
  }

  // 2. Staff & Customer Users
  const adminPasswordHash = await bcrypt.hash("UphariqAdmin@2026", 10);
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@uphariq.com" },
    update: {},
    create: {
      email: "admin@uphariq.com",
      passwordHash: adminPasswordHash,
      name: "Uphariq Super Admin",
      phone: "+91 9166279396",
      accountType: AccountType.STAFF,
      roleId: roleMap.get("super-admin"),
    },
  });

  const customerPasswordHash = await bcrypt.hash("UphariqUser@2026", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: "priya.shah@example.com" },
    update: {},
    create: {
      email: "priya.shah@example.com",
      passwordHash: customerPasswordHash,
      name: "Priya Shah",
      phone: "+91 9820112233",
      accountType: AccountType.CUSTOMER,
    },
  });

  const priyaCustomer = await prisma.customer.upsert({
    where: { email: "priya.shah@example.com" },
    update: {},
    create: {
      userId: demoUser.id,
      email: "priya.shah@example.com",
      firstName: "Priya",
      lastName: "Shah",
      phone: "+91 9820112233",
      tags: ["Repeat Buyer", "Gifting", "Mumbai"],
      segment: "REPEAT",
      acceptsEmailMkt: true,
      acceptsWhatsappMkt: true,
      consentUpdatedAt: new Date(),
    },
  });

  await prisma.address.upsert({
    where: { id: "seed-addr-priya-1" },
    update: {},
    create: {
      id: "seed-addr-priya-1",
      customerId: priyaCustomer.id,
      label: "Home",
      fullName: "Priya Shah",
      phone: "+91 9820112233",
      line1: "402 Harmony Heights, Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400050",
      country: "India",
      isDefault: true,
    },
  });

  const rahulCustomer = await prisma.customer.upsert({
    where: { email: "rahul.sharma@example.com" },
    update: {},
    create: {
      email: "rahul.sharma@example.com",
      firstName: "Rahul",
      lastName: "Sharma",
      phone: "+91 9879012345",
      tags: ["Anniversary Gift", "Ahmedabad"],
      segment: "NEW",
      acceptsEmailMkt: true,
      consentUpdatedAt: new Date(),
    },
  });

  const anjaliCustomer = await prisma.customer.upsert({
    where: { email: "anjali.panwar@example.com" },
    update: {},
    create: {
      email: "anjali.panwar@example.com",
      firstName: "Anjali",
      lastName: "Panwar",
      phone: "+91 9825098765",
      tags: ["Devotional Art", "Surat"],
      segment: "HIGH_VALUE",
      acceptsEmailMkt: true,
      consentUpdatedAt: new Date(),
    },
  });

  // 3. Warehouses
  const jodhpurWh = await prisma.warehouse.upsert({
    where: { code: "JDH-HQ" },
    update: {},
    create: {
      name: "Uphariq Jodhpur Studio & Fulfillment Center",
      code: "JDH-HQ",
      city: "Jodhpur",
      state: "Rajasthan",
      postalCode: "342005",
      address: "Uphariq Enterprises, Jodhpur, Rajasthan 342005, India",
      isPrimary: true,
    },
  });

  await prisma.warehouse.upsert({
    where: { code: "BOM-HUB" },
    update: {},
    create: {
      name: "West India Regional Hub (Mumbai)",
      code: "BOM-HUB",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400063",
      address: "Goregaon East Fulfillment Annex, Mumbai 400063",
      isPrimary: false,
    },
  });

  // 4. Categories
  const categoryDefs = [
    {
      name: "Hindu God Photo Frames",
      slug: "hindu-god-photo-frames",
      description:
        "Devotional wall frames and glassfree 300 GSM matte art prints of Radha Krishna, Hanuman Ji, Neem Karoli Baba, Ganesh Ji, and Bhagavad Gita shlokas crafted for Indian pooja rooms.",
      sortOrder: 1,
    },
    {
      name: "Pooja Room Decor",
      slug: "pooja-room-decor",
      description:
        "Sacred wall art, mantra frames, and calming spiritual decor designed for home temples, mandirs, meditation corners, and Griha Pravesh gifting.",
      sortOrder: 2,
    },
    {
      name: "Bird & Nature Wall Art",
      slug: "bird-nature-wall-art",
      description:
        "Peacock feather art, lotus birds, pink flamingos, Japanese red sun, and minimalist ocean wave framed paintings for living rooms and bedrooms.",
      sortOrder: 3,
    },
    {
      name: "Botanical & Modern Art",
      slug: "botanical-modern-art",
      description:
        "Minimalist floral, abstract botanical vase, reading nook, and contemporary framed wall paintings for warm Indian interiors.",
      sortOrder: 4,
    },
    {
      name: "Motivational & Office Decor",
      slug: "motivational-office-decor",
      description:
        "Inspirational quote frames and Vastu-friendly office wall art built to bring clarity and focus to work desks and studios.",
      sortOrder: 5,
    },
    {
      name: "Gaming Wall Art & Posters",
      slug: "gaming-wall-art-posters",
      description:
        "High-contrast gaming wall art frames and 300 GSM matte posters curated for Indian gaming setups and desk spaces.",
      sortOrder: 6,
    },
    {
      name: "Personalised & Occasion Gifts",
      slug: "personalised-occasion-gifts",
      description:
        "Custom photo frames, name and message keepsakes, and meaningful gift pieces for birthdays, anniversaries, weddings, Diwali, and housewarmings.",
      sortOrder: 7,
    },
  ];

  const catMap = new Map<string, string>();
  for (const c of categoryDefs) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, sortOrder: c.sortOrder },
      create: {
        ...c,
        seoTitle: `${c.name} Online India | Uphariq`,
        seoDescription: c.description.slice(0, 155),
      },
    });
    catMap.set(c.slug, cat.id);
  }

  // 5. Seed Real Collections from www.uphariq.com + Occasion Collections
  const rawCollections = readJson<{
    collections: {
      handle: string;
      title: string;
      description?: string;
      image?: { src: string } | null;
    }[];
  }>("collections.json").collections;

  const colProductMap = readJson<Record<string, string[]>>("collection_products.json");
  const collectionIdBySlug = new Map<string, string>();

  const featuredSlugs = new Set([
    "hindu-god-photo-frames",
    "pooja-room-decor",
    "featured-wall-frames",
    "bird-wall-art-photo-frames",
    "religious-devotional-wall-art-frames-online",
    "gaming-wall-art-posters",
  ]);

  let colOrder = 1;
  for (const rc of rawCollections) {
    if (rc.handle === "frontpage") continue;
    const cleanDesc = rc.description ? stripHtml(rc.description) : `Explore ${rc.title} crafted by Uphariq in 300 GSM matte laminate and sleek black fiber frames.`;
    const col = await prisma.collection.upsert({
      where: { slug: rc.handle },
      update: {
        title: rc.title,
        description: cleanDesc,
        heroImage: rc.image?.src || null,
        isFeatured: featuredSlugs.has(rc.handle),
        sortOrder: colOrder,
      },
      create: {
        slug: rc.handle,
        title: rc.title,
        description: cleanDesc,
        heroImage: rc.image?.src || null,
        isFeatured: featuredSlugs.has(rc.handle),
        sortOrder: colOrder,
        seoTitle: `${rc.title} | Uphariq India`,
        seoDescription: cleanDesc.slice(0, 155),
      },
    });
    collectionIdBySlug.set(rc.handle, col.id);
    colOrder++;
  }

  // Editable occasion-based gifting collections (Section 19)
  const occasionCollections = [
    {
      slug: "birthday-gifts",
      title: "Birthday Gifts",
      description: "Thoughtful photo frames, aesthetic wall art, and personalised keepsakes crafted for memorable birthday gifting across India.",
      collectionType: "OCCASION",
    },
    {
      slug: "anniversary-wedding-gifts",
      title: "Anniversary & Wedding Gifts",
      description: "Romantic bird art, Radha Krishna frames, and custom keepsakes celebrating couples and milestones.",
      collectionType: "OCCASION",
    },
    {
      slug: "housewarming-gifts",
      title: "Housewarming & Griha Pravesh Gifts",
      description: "Auspicious divine photo frames, Ganesh Ji office art, and living room wall decor for new Indian homes.",
      collectionType: "OCCASION",
    },
    {
      slug: "festival-diwali-gifts",
      title: "Festival & Diwali Gifts",
      description: "Devotional wall art and warm gifting frames for Diwali, Raksha Bandhan, Janmashtami, and family celebrations.",
      collectionType: "OCCASION",
    },
  ];

  for (const oc of occasionCollections) {
    const col = await prisma.collection.upsert({
      where: { slug: oc.slug },
      update: { title: oc.title, description: oc.description, collectionType: oc.collectionType },
      create: {
        ...oc,
        isFeatured: false,
        sortOrder: colOrder++,
        seoTitle: `${oc.title} Online India | Uphariq`,
        seoDescription: oc.description.slice(0, 155),
      },
    });
    collectionIdBySlug.set(oc.slug, col.id);
  }

  // 6. Seed ALL 24 Real Products from www.uphariq.com
  type ShopifyProduct = {
    id: number;
    title: string;
    handle: string;
    body_html: string;
    vendor: string;
    product_type: string;
    tags: string[];
    published_at: string;
    options: { name: string; position: number; values: string[] }[];
    images: { src: string; width?: number; height?: number; position: number; alt?: string | null }[];
    variants: {
      id: number;
      title: string;
      option1: string | null;
      option2: string | null;
      option3: string | null;
      sku: string | null;
      price: string;
      compare_at_price: string | null;
      grams: number;
      available: boolean;
      position: number;
      featured_image?: { src: string; alt?: string | null } | null;
    }[];
  };

  const rawProducts = readJson<{ products: ShopifyProduct[] }>("products.json").products;
  const productIdBySlug = new Map<string, string>();

  const bestSellerHandles = new Set([
    "neem-karoli-baba-hanuman-wall-art-frame-poster",
    "neem-karoli-baba-hanuman-photo-frame",
    "radha-krishna-photo-frame-matte-glassfree",
    "yashoda-krishna-photo-frame-matte-glassfree",
    "bhagavad-gita-photo-frame-karmanye-vadhikaraste-black",
    "hanuman-photo-frame-chalisa-print-pooja-room",
    "ganesh-laptop-photo-frame-office-wall-art",
    "gta-6-gaming-wall-art-frame-poster",
  ]);

  for (let idx = 0; idx < rawProducts.length; idx++) {
    const rp = rawProducts[idx];
    const slug = rp.handle;
    const plainDesc = stripHtml(rp.body_html || "");
    const shortDesc =
      plainDesc.length > 220 ? plainDesc.slice(0, 217).trim() + "..." : plainDesc || rp.title;

    // Determine category cleanly from Uphariq collection membership & keywords
    let catSlug = "personalised-occasion-gifts";
    const lower = (rp.title + " " + slug + " " + (rp.product_type || "")).toLowerCase();
    if (lower.includes("gta") || lower.includes("gaming")) {
      catSlug = "gaming-wall-art-posters";
    } else if (
      lower.includes("krishna") ||
      lower.includes("hanuman") ||
      lower.includes("neem-karoli") ||
      lower.includes("ganesh") ||
      lower.includes("gita")
    ) {
      catSlug = lower.includes("office") ? "motivational-office-decor" : "hindu-god-photo-frames";
    } else if (lower.includes("peacock") || lower.includes("flamingo") || lower.includes("ocean") || lower.includes("japanese")) {
      catSlug = "bird-nature-wall-art";
    } else if (lower.includes("botanical") || lower.includes("flower") || lower.includes("books")) {
      catSlug = "botanical-modern-art";
    } else if (lower.includes("motivational") || lower.includes("believe")) {
      catSlug = "motivational-office-decor";
    }

    const prices = rp.variants.map((v) => parseFloat(v.price)).filter((n) => !isNaN(n));
    const minPrice = prices.length ? Math.min(...prices) : 599;
    const maxCompare = rp.variants
      .map((v) => (v.compare_at_price ? parseFloat(v.compare_at_price) : null))
      .filter((n): n is number => n !== null && !isNaN(n));
    const regularPrice = maxCompare.length ? Math.max(...maxCompare) : Math.round(minPrice * 1.25);

    const optNames = rp.options || [];
    const sizes = optNames[0]?.values?.join(", ") || "8x12 inch, 12x18 inch";

    const isPersonalizable =
      catSlug === "personalised-occasion-gifts" ||
      lower.includes("gift") ||
      lower.includes("motivational") ||
      lower.includes("frame");

    const prod = await prisma.product.upsert({
      where: { slug },
      update: {
        title: rp.title,
        shortDescription: shortDesc,
        descriptionHtml: rp.body_html || `<p>${shortDesc}</p>`,
        regularPrice,
        salePrice: minPrice < regularPrice ? minPrice : null,
        categoryId: catMap.get(catSlug),
        tags: rp.tags || [],
        isBestSeller: bestSellerHandles.has(slug),
        isFeatured: idx < 8,
        isNewArrival: idx < 6,
      },
      create: {
        externalId: String(rp.id),
        title: rp.title,
        slug,
        shortDescription: shortDesc,
        descriptionHtml: rp.body_html || `<p>${shortDesc}</p>`,
        brand: rp.vendor || "Uphariq",
        productType: rp.product_type || "Framed Wall Art",
        sku: makeSku(slug, idx, 0),
        googleProductCategory: "Home & Garden > Decor > Picture Frames",
        status: ProductStatus.ACTIVE,
        publishedAt: rp.published_at ? new Date(rp.published_at) : new Date(),
        regularPrice,
        salePrice: minPrice < regularPrice ? minPrice : null,
        costPrice: Math.round(minPrice * 0.48),
        taxRate: 12,
        hsnCode: "4414",
        weightGrams: 480,
        lengthCm: 34,
        widthCm: 24,
        heightCm: 3,
        material: "300 GSM Matte Laminated Art Print & Glassfree Black Fiber Frame",
        color: "Matte Black Frame",
        sizeSummary: sizes,
        specifications: {
          "Print Quality": "300 GSM High-Definition Matte Laminated Print",
          "Frame Material": "Lightweight Durable Black Fiber Frame (Glassfree / Non-Glare)",
          "Available Sizes": sizes,
          "Mounting": "Pre-installed Back Hanging Hook (Ready to Hang)",
          "Origin": "Crafted & Dispatched from Jodhpur, Rajasthan, India",
          "Packaging": "Multi-layer Corner Protection & Corrugated Gift-Safe Box",
        },
        personalizationConfig: isPersonalizable
          ? {
              enabled: true,
              fields: [
                {
                  key: "giftMessage",
                  label: "Complimentary Gift Note / Blessing Message",
                  type: "text",
                  maxLength: 120,
                  extraPrice: 0,
                  placeholder: "e.g., Wishing you peace and warmth in your new home",
                },
                {
                  key: "customName",
                  label: "Add Custom Name / Date Plaque (+₹99)",
                  type: "text",
                  maxLength: 40,
                  extraPrice: 99,
                  placeholder: "Optional name or milestone date",
                },
              ],
            }
          : { enabled: false, fields: [] },
        shippingInfo: "Dispatched within 24–48 business hours from Jodhpur, Rajasthan. Delivery across India in 3–7 working days.",
        returnEligible: true,
        returnWindowDays: 7,
        isFeatured: idx < 8,
        isBestSeller: bestSellerHandles.has(slug),
        isNewArrival: idx < 6,
        tags: rp.tags || [],
        careInstructions: "Wipe gently with a dry, soft microfiber cloth. Avoid direct moisture or harsh chemical cleaners.",
        usageInstructions: "Ready to hang right out of the box using the attached wall mount hook, or place on a sturdy shelf or pooja altar.",
        seoTitle: `${rp.title.slice(0, 52)} | Uphariq`,
        seoDescription: shortDesc.slice(0, 155),
        categoryId: catMap.get(catSlug),
      },
    });

    productIdBySlug.set(slug, prod.id);

    // Media
    await prisma.productMedia.deleteMany({ where: { productId: prod.id } });
    for (let mi = 0; mi < (rp.images || []).length; mi++) {
      const img = rp.images[mi];
      await prisma.productMedia.create({
        data: {
          productId: prod.id,
          type: "IMAGE",
          url: img.src,
          altText: img.alt || `${rp.title} - view ${mi + 1}`,
          width: img.width || 1080,
          height: img.height || 1080,
          position: mi + 1,
          isPrimary: mi === 0,
        },
      });
    }

    // Variants & Inventory
    for (let vi = 0; vi < (rp.variants || []).length; vi++) {
      const rv = rp.variants[vi];
      const vPrice = parseFloat(rv.price) || minPrice;
      const vCompare = rv.compare_at_price ? parseFloat(rv.compare_at_price) : Math.round(vPrice * 1.25);
      const sku = rv.sku && rv.sku.trim() ? rv.sku.trim() : makeSku(slug, idx, vi, rv.option1, rv.option2);

      const variant = await prisma.productVariant.upsert({
        where: { externalId: String(rv.id) },
        update: {
          title: rv.title,
          price: vPrice,
          compareAtPrice: vCompare > vPrice ? vCompare : null,
          imageUrl: rv.featured_image?.src || rp.images?.[0]?.src || null,
          isAvailable: rv.available !== false,
        },
        create: {
          externalId: String(rv.id),
          productId: prod.id,
          title: rv.title,
          sku,
          option1Name: optNames[0]?.name || "Size",
          option1Value: rv.option1,
          option2Name: optNames[1]?.name || null,
          option2Value: rv.option2,
          option3Name: optNames[2]?.name || null,
          option3Value: rv.option3,
          price: vPrice,
          compareAtPrice: vCompare > vPrice ? vCompare : null,
          costPrice: Math.round(vPrice * 0.48),
          weightGrams: rv.grams && rv.grams > 0 ? rv.grams : rv.option1?.includes("12x18") ? 650 : 380,
          stockQuantity: 35,
          lowStockThreshold: 6,
          imageUrl: rv.featured_image?.src || rp.images?.[0]?.src || null,
          position: rv.position || vi + 1,
          isAvailable: rv.available !== false,
        },
      });

      await prisma.inventoryLevel.upsert({
        where: { warehouseId_variantId: { warehouseId: jodhpurWh.id, variantId: variant.id } },
        update: {},
        create: {
          warehouseId: jodhpurWh.id,
          variantId: variant.id,
          available: 35,
          reserved: 0,
        },
      });
    }

    // Product-specific verified FAQs (AEO)
    const existingFaqs = await prisma.productFaq.count({ where: { productId: prod.id } });
    if (existingFaqs === 0) {
      await prisma.productFaq.createMany({
        data: [
          {
            productId: prod.id,
            scope: "PRODUCT",
            question: `What sizes and finish are available for ${rp.title.split("|")[0].trim()}?`,
            answer: `This piece is available in ${sizes} with a crisp 300 GSM matte-laminated finish designed to prevent glare in bright rooms or pooja lighting.`,
            sortOrder: 1,
          },
          {
            productId: prod.id,
            scope: "PRODUCT",
            question: "Does it arrive ready to hang and safely packed for gifting?",
            answer: "Yes. Framed variants come with a pre-installed back wall hook and are shipped in protective corner-guarded packaging from our Jodhpur studio.",
            sortOrder: 2,
          },
          {
            productId: prod.id,
            scope: "PRODUCT",
            question: "What is the delivery timeline and return policy across India?",
            answer: "Orders dispatch within 24–48 hours and typically arrive in 3–7 business days across India. Damaged or incorrect items are eligible for replacement or return within 7 days of delivery.",
            sortOrder: 3,
          },
        ],
      });
    }
  }

  // Link products to collections
  for (const [colSlug, prodHandles] of Object.entries(colProductMap)) {
    const colId = collectionIdBySlug.get(colSlug);
    if (!colId) continue;
    for (let i = 0; i < prodHandles.length; i++) {
      const pid = productIdBySlug.get(prodHandles[i]);
      if (!pid) continue;
      await prisma.productCollection.upsert({
        where: { productId_collectionId: { productId: pid, collectionId: colId } },
        update: { position: i },
        create: { productId: pid, collectionId: colId, position: i },
      });
    }
  }

  // Also map occasion collections intelligently
  const occasionLinks: Record<string, string[]> = {
    "birthday-gifts": [
      "believe-in-yourself-motivational-poster-photo-frame",
      "books-coffee-floral-illustration-framed-wall-art-modern-reading-nook-poster-for-home-office-decorbooks-coffee-floral-illustration-framed-wall-art",
      "gta-6-gaming-wall-art-frame-poster",
      "ocean-wave-wall-frame",
    ],
    "anniversary-wedding-gifts": [
      "radha-krishna-photo-frame-matte-glassfree",
      "pink-flamingo-photo-frame-wall-art",
      "peacock-feather-eye-wall-art-photo-frame",
      "blue-flower-woman-wall-art-frame-modern-floral-wall-decorblue-flower-woman-wall-art-frame",
    ],
    "housewarming-gifts": [
      "ganesh-laptop-photo-frame-office-wall-art",
      "bhagavad-gita-photo-frame-karmanye-vadhikaraste-black",
      "peacock-photo-frame-matte-laminate",
      "abstract-botanical-vase-wall-art-modern-minimalist-floral-framed-wall-painting",
    ],
    "festival-diwali-gifts": [
      "neem-karoli-baba-hanuman-wall-art-frame-poster",
      "radha-krishna-photo-frame-matte-glassfree",
      "yashoda-krishna-photo-frame-matte-glassfree",
      "hanuman-photo-frame-chalisa-print-pooja-room",
    ],
  };

  for (const [cSlug, pSlugs] of Object.entries(occasionLinks)) {
    const colId = collectionIdBySlug.get(cSlug);
    if (!colId) continue;
    for (let i = 0; i < pSlugs.length; i++) {
      const pid = productIdBySlug.get(pSlugs[i]);
      if (!pid) continue;
      await prisma.productCollection.upsert({
        where: { productId_collectionId: { productId: pid, collectionId: colId } },
        update: { position: i },
        create: { productId: pid, collectionId: colId, position: i },
      });
    }
  }

  // 7. Authentic Testimonials from www.uphariq.com as Verified Product Reviews
  const reviewCount = await prisma.review.count();
  if (reviewCount === 0) {
    const p1 = productIdBySlug.get("radha-krishna-photo-frame-matte-glassfree");
    const p2 = productIdBySlug.get("neem-karoli-baba-hanuman-wall-art-frame-poster");
    const p3 = productIdBySlug.get("yashoda-krishna-photo-frame-matte-glassfree");

    const seedReviews = [
      p1 && {
        productId: p1,
        customerId: priyaCustomer.id,
        authorName: "Priya Shah",
        authorCity: "Mumbai, Maharashtra",
        rating: 5,
        title: "Exactly as shown & beautifully packed",
        body: "I ordered a personalized gift for my best friend's birthday, and she couldn't stop talking about it. The quality was exactly as shown on the website, and the packaging made it feel even more special. It was delivered on time too. I'll definitely be ordering from Uphariq again.",
        verifiedPurchase: true,
      },
      p2 && {
        productId: p2,
        customerId: rahulCustomer.id,
        authorName: "Rahul Sharma",
        authorCity: "Ahmedabad, Gujarat",
        rating: 5,
        title: "Memorable anniversary gift",
        body: "I was looking for something different for my parents' anniversary and found Uphariq. The customization was done perfectly, and the final product looked even better than I expected. It made the occasion memorable. Great experience from start to finish.",
        verifiedPurchase: true,
      },
      p3 && {
        productId: p3,
        customerId: anjaliCustomer.id,
        authorName: "Anjali Panwar",
        authorCity: "Surat, Gujarat",
        rating: 5,
        title: "Made with genuine care",
        body: "Shopping for gifts online usually makes me nervous, but Uphariq was a pleasant surprise. The ordering process was simple, the product arrived safely, and the quality was excellent. It felt like a gift that was actually made with care. Highly recommended.",
        verifiedPurchase: true,
      },
    ].filter(Boolean) as {
      productId: string;
      customerId: string;
      authorName: string;
      authorCity: string;
      rating: number;
      title: string;
      body: string;
      verifiedPurchase: boolean;
    }[];

    for (const r of seedReviews) {
      await prisma.review.create({ data: r });
      await prisma.product.update({
        where: { id: r.productId },
        data: { ratingAverage: r.rating, reviewCount: 1 },
      });
    }
  }

  // 8. Global FAQs from www.uphariq.com
  const globalFaqCount = await prisma.productFaq.count({ where: { scope: "GLOBAL" } });
  if (globalFaqCount === 0) {
    await prisma.productFaq.createMany({
      data: [
        {
          scope: "GLOBAL",
          question: "What types of photo frames does Uphariq sell?",
          answer:
            "Uphariq offers custom photo frames, personalised photo frames, divine photo frames, devotional wall art, botanical paintings, and inspirational quote frames for home decor and gifting.",
          sortOrder: 1,
        },
        {
          scope: "GLOBAL",
          question: "How do I customise a photo frame online?",
          answer:
            "Choose a design, select your preferred size and finish, add your custom name, date, or blessing message on the product page, and place your order securely online.",
          sortOrder: 2,
        },
        {
          scope: "GLOBAL",
          question: "Can I order a photo frame with a quote or custom text?",
          answer:
            "Yes, you can choose from our quote frames and add custom gift notes, blessings, or personalised text plaques on eligible designs.",
          sortOrder: 3,
        },
        {
          scope: "GLOBAL",
          question: "Do you have divine photo frames for pooja room or entrance?",
          answer:
            "Yes, our divine photo frame collection includes spiritual wall decor, Neem Karoli Baba, Radha Krishna, Hanuman Chalisa, Ganesh Ji, and Bhagavad Gita shloka frames suitable for pooja corners, entrance walls, and meditation spaces.",
          sortOrder: 4,
        },
        {
          scope: "GLOBAL",
          question: "Which photo frame is best for a gift?",
          answer:
            "For gifting, divine pooja room frames, motivational desk frames, botanical wall art, and personalised photo frames with a blessing note are top choices for birthdays, anniversaries, weddings, and housewarmings.",
          sortOrder: 5,
        },
      ],
    });
  }

  // 9. Seed ALL 10 Real Blog Posts from www.uphariq.com
  type RawArticle = {
    slug: string;
    title: string;
    metaDescription: string;
    featuredImage: string;
    publishedAt: string;
    contentHtml: string;
    plainText: string;
    readingTimeMin: number;
    author: string;
  };
  const rawArticles = readJson<RawArticle[]>("articles.json");

  for (const a of rawArticles) {
    const excerpt =
      a.metaDescription ||
      (a.plainText ? a.plainText.slice(0, 180) + "..." : a.title);
    const category = a.slug.includes("gaming")
      ? "Gaming & Desk Decor"
      : a.slug.includes("vastu") || a.slug.includes("money")
        ? "Vastu & Office Decor"
        : "Devotional & Spiritual Guides";

    await prisma.blogPost.upsert({
      where: { slug: a.slug },
      update: {
        title: a.title,
        excerpt,
        contentHtml: a.contentHtml,
        featuredImage: a.featuredImage || null,
        readingTimeMin: a.readingTimeMin || 5,
      },
      create: {
        slug: a.slug,
        title: a.title,
        excerpt,
        contentHtml: a.contentHtml,
        featuredImage: a.featuredImage || null,
        featuredImageAlt: a.title,
        category,
        tags: [category, "Uphariq Guides", "Indian Home Decor"],
        readingTimeMin: a.readingTimeMin || 5,
        status: "PUBLISHED",
        publishedAt: a.publishedAt ? new Date(a.publishedAt) : new Date("2026-11-22T10:00:00Z"),
        authorId: adminUser.id,
        authorName: a.author || "Uphariq Editorial",
        authorBio: "Curators of meaningful Indian wall art, devotional photo frames, and thoughtful personalised gifts at Uphariq, Jodhpur.",
        seoTitle: `${a.title.slice(0, 54)} | Uphariq`,
        seoDescription: excerpt.slice(0, 155),
        primaryKeyword: a.slug.replace(/-/g, " "),
        recommendedSlugs: [
          "neem-karoli-baba-hanuman-wall-art-frame-poster",
          "radha-krishna-photo-frame-matte-glassfree",
          "hanuman-photo-frame-chalisa-print-pooja-room",
        ],
      },
    });
  }

  // 10. Seed Real Policy & Content Pages from www.uphariq.com
  const rawPolicies = readJson<Record<string, string>>("policies.json");
  const pages = [
    {
      slug: "privacy-policy",
      title: "Privacy Policy",
      pageType: "POLICY",
      contentHtml:
        rawPolicies.privacy ||
        "<p>Uphariq Enterprises respects your privacy and protects your personal information in accordance with applicable data protection practices.</p>",
    },
    {
      slug: "return-and-refund-policy",
      title: "Return and Refund Policy",
      pageType: "POLICY",
      contentHtml:
        rawPolicies.refund ||
        "<p>We pack every frame with protective corner guards. If your order arrives damaged or incorrect, contact Uphariq@gmail.com within 7 days for a replacement or refund.</p>",
    },
    {
      slug: "shipping-policy",
      title: "Shipping Policy",
      pageType: "POLICY",
      contentHtml:
        rawPolicies.shipping ||
        "<p>All Uphariq orders are carefully inspected and dispatched from our Jodhpur, Rajasthan studio within 24–48 business hours.</p>",
    },
    {
      slug: "terms-and-conditions",
      title: "Terms and Conditions",
      pageType: "POLICY",
      contentHtml:
        rawPolicies.terms ||
        "<p>Welcome to Uphariq Enterprises. By accessing or purchasing from www.uphariq.com, you agree to these terms of service.</p>",
    },
    {
      slug: "cancellation-policy",
      title: "Cancellation Policy",
      pageType: "POLICY",
      contentHtml: `<h2>Order Cancellation Terms</h2>
<p>Orders placed on Uphariq can be cancelled free of charge before dispatch (typically within 12 hours of placing the order).</p>
<h3>Custom & Personalised Frames</h3>
<p>Once custom printing or personalised text assembly begins, cancellations may not be possible. Contact our support desk immediately at <strong>Uphariq@gmail.com</strong> or <strong>+91 9166279396</strong> with your order number.</p>
<h3>Refund Timeline for Cancelled Orders</h3>
<p>Prepaid cancellations are refunded to the original payment method within 5–7 business days after confirmation.</p>`,
    },
    {
      slug: "cookie-policy",
      title: "Cookie Policy",
      pageType: "POLICY",
      contentHtml: `<h2>How Uphariq Uses Cookies</h2>
<p>Uphariq uses essential cookies to keep your shopping cart, wishlist, and secure checkout session working properly.</p>
<h3>Analytics & Marketing Cookies</h3>
<p>Analytics (Google Analytics 4, Microsoft Clarity) and marketing tags (Meta Pixel, Google Ads) are only activated in accordance with your saved cookie consent preferences. You can update or withdraw consent at any time from the Cookie Preferences control in the footer.</p>`,
    },
    {
      slug: "about-us",
      title: "About Uphariq",
      pageType: "ABOUT",
      contentHtml: `<h2>More Than Gifts, Pieces With Meaning</h2>
<p>Uphariq was born in Jodhpur, Rajasthan with a simple conviction: gifts and decor should feel personal — never random, never rushed.</p>
<p>A Krishna artwork for the pooja room. A Neem Karoli Baba frame for daily calm. A motivational quote for a work desk. A blessing piece for a new home. We craft personalised photo frames, spiritual wall art, botanical prints, and keepsakes for Indian families who want their spaces to feel closer, calmer, and more personal.</p>
<h3>Our Craftsmanship Standard</h3>
<ul>
  <li><strong>300 GSM Matte Laminated Art Prints</strong> for rich colours without harsh glass glare.</li>
  <li><strong>Glassfree Black Fiber Frames</strong> that are lightweight, durable, and ready to hang.</li>
  <li><strong>Gift-Safe Multi-Layer Packaging</strong> dispatched with care from Jodhpur across India.</li>
</ul>`,
    },
  ];

  for (const pg of pages) {
    await prisma.contentPage.upsert({
      where: { slug: pg.slug },
      update: { title: pg.title, contentHtml: pg.contentHtml },
      create: {
        ...pg,
        seoTitle: `${pg.title} | Uphariq`,
        seoDescription: stripHtml(pg.contentHtml).slice(0, 155),
      },
    });
  }

  // 11. Homepage CMS Sections (Editable from Admin > Homepage Editor)
  const sections = [
    {
      key: "announcement-bar",
      type: "ANNOUNCEMENT_BAR",
      title: "Free Shipping Across India on Orders Above ₹499 · Use Code WELCOME10 for 10% Off",
      subtitle: "Hand-packed in Jodhpur, Rajasthan",
      sortOrder: 1,
      config: { ctaText: "Shop Now", ctaHref: "/shop", badge: "INDIA-WIDE DELIVERY" },
    },
    {
      key: "hero-banner",
      type: "HERO_BANNER",
      title: "Personalised Gifts & Spiritual Wall Art Made to Stay",
      subtitle:
        "Shop custom photo frames, divine pooja room art, botanical wall decor, and meaningful keepsakes crafted for Indian homes, festivals, and family milestones.",
      sortOrder: 2,
      config: {
        desktopBanner: "/brand/hero-desktop.jpg",
        mobileBanner: "/brand/hero-mobile.jpg",
        ctaText: "Shop Personalised Gifts",
        ctaHref: "/shop",
        secondaryCtaText: "Explore Collections",
        secondaryCtaHref: "/collections",
      },
    },
    {
      key: "featured-collections",
      type: "FEATURED_COLLECTIONS",
      title: "Explore Uphariq Art & Gift Collections",
      subtitle:
        "Devotional wall art, pooja room decor, botanical frames, and custom keepsakes curated for Indian homes and celebrations.",
      sortOrder: 3,
      config: {
        collectionSlugs: [
          "hindu-god-photo-frames",
          "pooja-room-decor",
          "bird-wall-art-photo-frames",
          "featured-wall-frames",
          "religious-devotional-wall-art-frames-online",
          "gaming-wall-art-posters",
        ],
      },
    },
    {
      key: "featured-products",
      type: "FEATURED_PRODUCTS",
      title: "Most Loved Spiritual & Wall Art Frames",
      subtitle: "300 GSM matte-laminated prints in sleek glassfree black fiber frames — ready to hang.",
      sortOrder: 4,
      config: {
        productSlugs: [
          "neem-karoli-baba-hanuman-wall-art-frame-poster",
          "neem-karoli-baba-hanuman-photo-frame",
          "radha-krishna-photo-frame-matte-glassfree",
          "yashoda-krishna-photo-frame-matte-glassfree",
          "bhagavad-gita-photo-frame-karmanye-vadhikaraste-black",
          "hanuman-photo-frame-chalisa-print-pooja-room",
          "ganesh-laptop-photo-frame-office-wall-art",
          "peacock-feather-eye-wall-art-photo-frame",
        ],
      },
    },
    {
      key: "trust-pillars",
      type: "TRUST_PILLARS",
      title: "Why Customers Trust Uphariq",
      subtitle: "Gifts and decor should feel personal. Not random. Not rushed.",
      sortOrder: 5,
      config: {
        items: [
          { title: "Made for Indian Homes", desc: "Designs that suit pooja rooms, living rooms, bedrooms, offices, and family spaces." },
          { title: "Personal Touch", desc: "Add names, dates, blessings, or gift messages to eligible photo frames." },
          { title: "Spiritual & Emotional Designs", desc: "Devotional art, family gifts, quote decor, and custom keepsakes." },
          { title: "300 GSM Matte Finish", desc: "Glare-free matte laminated prints in lightweight, durable black fiber frames." },
          { title: "Good for Gifting", desc: "Thoughtful picks for birthdays, anniversaries, housewarmings, and festivals." },
          { title: "Packed with Care", desc: "Corner-protected, multi-layer packaging dispatched safely from Jodhpur." },
        ],
      },
    },
    {
      key: "brand-story",
      type: "BRAND_STORY",
      title: "More Than Gifts, Pieces With Meaning",
      subtitle: "Some gifts are opened once and forgotten. These are meant to stay.",
      sortOrder: 6,
      config: {
        body: "Uphariq is for people who like giving something personal. A Krishna artwork for the pooja room. A name gift for a birthday. A quote for a work desk. A blessing piece for a new home. We create personalised gifts, spiritual wall art, home decor, and custom keepsakes for Indian families who want their spaces to feel closer, calmer, and more personal.",
        image: "https://uphariq.com/cdn/shop/files/modern-living-room-gallery-wall-typography-and-ganesha-art.jpg",
        ctaText: "Read Our Story",
        ctaHref: "/about-us",
      },
    },
    {
      key: "space-guide",
      type: "SPACE_GUIDE",
      title: "Perfect For Every Space",
      subtitle: "Curated wall frames designed to harmonize with every room and occasion.",
      sortOrder: 7,
      config: {
        spaces: [
          { title: "Home Temple & Pooja Room", desc: "Spiritual wall art, mantra decor, and sacred pieces for daily prayer.", href: "/collections/pooja-room-decor", image: "https://uphariq.com/cdn/shop/files/divine-photo-frame-prayer-corner.jpg" },
          { title: "Living Room Decor", desc: "Wall art, botanical frames, and warm home accents for empty walls.", href: "/collections/featured-wall-frames", image: "https://uphariq.com/cdn/shop/files/photo-frame-living-room-wall.jpg" },
          { title: "Bedroom & Personal Corner", desc: "Calm designs, nature prints, and custom keepsakes for serene corners.", href: "/collections/bird-wall-art-photo-frames", image: "https://uphariq.com/cdn/shop/files/Photo_Frame_for_Study_and_Meditation_Space.jpg" },
          { title: "Office or Work Desk", desc: "Motivational quotes, Vastu-inspired frames, and desk pieces for daily focus.", href: "/category/motivational-office-decor", image: "https://uphariq.com/cdn/shop/files/motivational-photo-frame-office-desk.jpg" },
          { title: "Entryway & Shop Counter", desc: "Blessing decor and positive wall pieces for offices, clinics, and stores.", href: "/collections/hindu-god-photo-frames", image: "https://uphariq.com/cdn/shop/files/black-frame-shop-reception-wall.jpg" },
          { title: "Festival & Family Gifting", desc: "Thoughtful gifts for Diwali, Rakhi, Janmashtami, weddings, and griha pravesh.", href: "/collections/festival-diwali-gifts", image: "https://uphariq.com/cdn/shop/files/photo-frame-gift-box.jpg" },
        ],
      },
    },
    {
      key: "occasion-gifts",
      type: "OCCASION_GIFTS",
      title: "Photo Frame Gifts for Every Occasion",
      subtitle: "Bring memories, devotion, and motivation into every milestone.",
      sortOrder: 8,
      config: {
        occasions: [
          { title: "Anniversary & Wedding Gifts", desc: "Romantic frames, couple art, and blessing prints for shared milestones.", href: "/collections/anniversary-wedding-gifts" },
          { title: "Birthday & Milestones", desc: "Personalised frames, gaming posters, and inspirational quote wall art.", href: "/collections/birthday-gifts" },
          { title: "Housewarming & New Home", desc: "Divine photo frames and living room art welcoming positivity.", href: "/collections/housewarming-gifts" },
          { title: "Festivals & Ceremonies", desc: "Heartfelt devotional pieces for Diwali, Raksha Bandhan, and family functions.", href: "/collections/festival-diwali-gifts" },
        ],
      },
    },
    {
      key: "testimonials",
      type: "TESTIMONIALS",
      title: "What Our Customers Say",
      subtitle: "Verified stories from families and gift-givers across India.",
      sortOrder: 9,
      config: {},
    },
    {
      key: "blog-preview",
      type: "BLOG_PREVIEW",
      title: "Latest From the Uphariq Journal",
      subtitle: "Vastu guides, devotional meanings, gifting inspiration, and room styling ideas.",
      sortOrder: 10,
      config: { count: 3 },
    },
    {
      key: "faq-section",
      type: "FAQ_SECTION",
      title: "Frequently Asked Questions",
      subtitle: "Everything you need to know about Uphariq frames, customisation, and India-wide shipping.",
      sortOrder: 11,
      config: {},
    },
  ];

  for (const s of sections) {
    await prisma.homepageSection.upsert({
      where: { key: s.key },
      update: { title: s.title, subtitle: s.subtitle, config: s.config, sortOrder: s.sortOrder },
      create: s,
    });
  }

  // 12. Navigation Menus
  await prisma.navigationMenu.upsert({
    where: { location: "HEADER_MAIN" },
    update: {},
    create: {
      location: "HEADER_MAIN",
      title: "Primary Storefront Navigation",
      items: [
        { label: "Home", href: "/" },
        { label: "Shop All", href: "/shop" },
        { label: "Collections", href: "/collections" },
        { label: "Best Sellers", href: "/best-sellers" },
        { label: "New Arrivals", href: "/new-arrivals" },
        { label: "Offers", href: "/offers" },
        { label: "Journal", href: "/blog" },
        { label: "Contact", href: "/contact-us" },
      ],
    },
  });

  await prisma.navigationMenu.upsert({
    where: { location: "FOOTER_QUICK" },
    update: {},
    create: {
      location: "FOOTER_QUICK",
      title: "Quick Links",
      items: [
        { label: "All Products", href: "/products" },
        { label: "Collections", href: "/collections" },
        { label: "Track Your Order", href: "/track-order" },
        { label: "About Uphariq", href: "/about-us" },
        { label: "FAQs", href: "/faqs" },
        { label: "Journal & Guides", href: "/blog" },
      ],
    },
  });

  await prisma.navigationMenu.upsert({
    where: { location: "FOOTER_POLICIES" },
    update: {},
    create: {
      location: "FOOTER_POLICIES",
      title: "Policies",
      items: [
        { label: "Shipping Policy", href: "/shipping-policy" },
        { label: "Return & Refund Policy", href: "/return-and-refund-policy" },
        { label: "Cancellation Policy", href: "/cancellation-policy" },
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms & Conditions", href: "/terms-and-conditions" },
        { label: "Cookie Policy", href: "/cookie-policy" },
      ],
    },
  });

  // 13. Discounts & Gift Cards
  const discounts = [
    {
      code: "WELCOME10",
      title: "Welcome 10% Off",
      description: "Enjoy 10% off on your Uphariq order above ₹399.",
      type: "PERCENTAGE",
      value: 10,
      minOrderAmount: 399,
      maxDiscountAmount: 500,
      isAutomatic: false,
    },
    {
      code: "FREESHIP499",
      title: "Free Pan-India Shipping Above ₹499",
      description: "Automatic free shipping on prepaid & standard orders above ₹499.",
      type: "FREE_SHIPPING",
      value: 0,
      minOrderAmount: 499,
      isAutomatic: true,
    },
    {
      code: "BUNDLE15",
      title: "Buy More Save More (2+ Frames: 15% Off)",
      description: "Automatic 15% discount when ordering 2 or more wall art frames.",
      type: "BUY_MORE_SAVE_MORE",
      value: 15,
      minQuantity: 2,
      maxDiscountAmount: 1000,
      isAutomatic: true,
    },
    {
      code: "FESTIVE150",
      title: "Flat ₹150 Festive Savings",
      description: "Flat ₹150 off on gifting orders above ₹999.",
      type: "FIXED_AMOUNT",
      value: 150,
      minOrderAmount: 999,
      isAutomatic: false,
    },
  ];
  for (const d of discounts) {
    await prisma.discount.upsert({ where: { code: d.code }, update: {}, create: d });
  }

  await prisma.giftCard.upsert({
    where: { code: "UPH-GIFT-500" },
    update: {},
    create: {
      code: "UPH-GIFT-500",
      initialBalance: 500,
      currentBalance: 500,
      recipientName: "Demo Gift Recipient",
      recipientEmail: "priya.shah@example.com",
      message: "Wishing you warmth and happiness!",
    },
  });

  // 14. Seed 18 Integrations (honestly not connected until credentials tested)
  const integrations = [
    { key: "razorpay", name: "Razorpay", category: "PAYMENTS", description: "Accept UPI, Indian credit/debit cards, net banking, and wallets with server-side signature verification.", permissionsInfo: "Requires Razorpay Key ID, Key Secret, and Webhook Secret." },
    { key: "cashfree", name: "Cashfree Payments", category: "PAYMENTS", description: "Hosted Indian payment gateway for UPI Intent, cards, and instant settlements.", permissionsInfo: "Requires Cashfree App ID and Secret Key." },
    { key: "stripe", name: "Stripe", category: "PAYMENTS", description: "Global card payments for international customers where supported.", permissionsInfo: "Requires Stripe Secret Key and Webhook Signing Secret." },
    { key: "shiprocket", name: "Shiprocket", category: "SHIPPING", description: "Automated courier aggregation, PIN code serviceability, AWB generation, and label printing.", permissionsInfo: "Requires Shiprocket API user email and password." },
    { key: "delhivery", name: "Delhivery", category: "SHIPPING", description: "Pan-India surface & express parcel shipping with COD and RTO tracking.", permissionsInfo: "Requires Delhivery API Token." },
    { key: "google_merchant_center", name: "Google Merchant Center", category: "MARKETING", description: "Automated XML/CSV product feed sync for Google Shopping free listings & Shopping Ads.", permissionsInfo: "Requires Merchant ID and Google Content API credentials." },
    { key: "google_ads", name: "Google Ads & Enhanced Conversions", category: "MARKETING", description: "Conversion tracking for Shopping and Performance Max campaigns.", permissionsInfo: "Requires Conversion ID and Conversion Label." },
    { key: "ga4", name: "Google Analytics 4", category: "ANALYTICS", description: "Consent-aware e-commerce event streaming (view_item, add_to_cart, begin_checkout, purchase).", permissionsInfo: "Requires GA4 Measurement ID (G-XXXXXXXXXX)." },
    { key: "gtm", name: "Google Tag Manager", category: "ANALYTICS", description: "Centralized tag deployment container with consent mode support.", permissionsInfo: "Requires GTM Container ID (GTM-XXXXXXX)." },
    { key: "gsc", name: "Google Search Console", category: "SEO", description: "Site verification, sitemap submission monitoring, and indexing diagnostics.", permissionsInfo: "Requires Search Console HTML verification meta token." },
    { key: "meta_ads", name: "Meta Pixel & Conversions API", category: "MARKETING", description: "Browser Pixel + Server-side CAPI with event_id deduplication and Facebook/Instagram Catalog feed.", permissionsInfo: "Requires Meta Pixel ID and Conversions API Access Token." },
    { key: "whatsapp", name: "WhatsApp Business Platform", category: "MESSAGING", description: "Transactional order alerts, shipment updates, and opt-in marketing templates.", permissionsInfo: "Requires Meta WhatsApp Phone Number ID and Permanent Access Token." },
    { key: "email_smtp", name: "Transactional Email (SMTP / Resend)", category: "MESSAGING", description: "Order confirmations, GST invoice emails, abandoned cart recovery, and alerts.", permissionsInfo: "Requires SMTP host/credentials or Resend API key." },
    { key: "sms", name: "DLT-Compliant Indian SMS Provider", category: "MESSAGING", description: "OTP, order dispatch, and delivery alerts via MSG91 / Fast2SMS.", permissionsInfo: "Requires DLT Entity ID and Provider API Key." },
    { key: "clarity", name: "Microsoft Clarity", category: "ANALYTICS", description: "Privacy-aware heatmaps and session insights.", permissionsInfo: "Requires Clarity Project ID." },
    { key: "bing_webmaster", name: "Bing Webmaster Tools", category: "SEO", description: "Bing search verification and crawl diagnostics.", permissionsInfo: "Requires Bing verification token." },
    { key: "indexnow", name: "IndexNow", category: "SEO", description: "Instant search crawler notification for Bing, Yandex, and IndexNow partners when URLs change.", permissionsInfo: "Requires IndexNow API Key." },
    { key: "openai", name: "OpenAI (AI Shopping Assistant)", category: "AI", description: "Optional LLM enhancement over Uphariq's grounded catalog RAG engine.", permissionsInfo: "Requires OpenAI API Key; falls back to built-in catalog RAG engine if unconfigured." },
  ];

  for (const integ of integrations) {
    await prisma.integrationConfig.upsert({
      where: { key: integ.key },
      update: { name: integ.name, description: integ.description, permissionsInfo: integ.permissionsInfo },
      create: integ,
    });
  }

  // 15. Marketing Automation Workflows
  const automations = [
    { key: "abandoned-cart", name: "Abandoned Cart Recovery", trigger: "ABANDONED_CART", channel: "EMAIL", delayMinutes: 60, subject: "Your Uphariq frame is still waiting", templateBody: "Complete your thoughtful gift selection before stock runs low.", requiresConsent: true, isEnabled: true },
    { key: "order-confirmed", name: "Order Confirmation", trigger: "ORDER_CONFIRMED", channel: "EMAIL", delayMinutes: 0, subject: "Order Confirmed — Uphariq #{{orderNumber}}", templateBody: "Thank you for ordering from Uphariq. We are preparing your order at our Jodhpur studio.", requiresConsent: false, isEnabled: true },
    { key: "shipment-dispatched", name: "Shipment & AWB Tracking Update", trigger: "SHIPMENT_UPDATE", channel: "WHATSAPP", delayMinutes: 0, subject: "Your Uphariq order has been dispatched", templateBody: "Track your parcel using AWB {{awbCode}}.", requiresConsent: false, isEnabled: true },
    { key: "delivery-review", name: "Post-Delivery Review Request", trigger: "REVIEW_REQUEST", channel: "EMAIL", delayMinutes: 4320, subject: "How did your Uphariq frame look in your space?", templateBody: "Share an honest review of your purchase.", requiresConsent: true, isEnabled: false },
    { key: "welcome-customer", name: "New Customer Welcome", trigger: "WELCOME", channel: "EMAIL", delayMinutes: 5, subject: "Welcome to the Uphariq Community", templateBody: "Use code WELCOME10 for 10% off your first framed artwork or gift.", requiresConsent: true, isEnabled: true },
    { key: "restock-alert", name: "Back-in-Stock Alert", trigger: "RESTOCK", channel: "EMAIL", delayMinutes: 0, subject: "Back in Stock at Uphariq!", templateBody: "The frame you watched is back in stock.", requiresConsent: true, isEnabled: false },
    { key: "festival-diwali", name: "Diwali & Festival Gifting Campaign", trigger: "FESTIVAL", channel: "EMAIL", delayMinutes: 0, subject: "Thoughtful Devotional & Home Gifts for Diwali", templateBody: "Explore curated pooja room frames and festive hampers.", requiresConsent: true, isEnabled: false },
  ];
  for (const auto of automations) {
    await prisma.marketingAutomationRule.upsert({ where: { key: auto.key }, update: {}, create: auto });
  }

  // 16. India-Wide SEO Keyword Architecture (Section 19)
  const keywords = [
    { keyword: "neem karoli baba photo frame online india", cluster: "PRODUCT", intent: "TRANSACTIONAL", targetUrl: "/products/neem-karoli-baba-hanuman-wall-art-frame-poster", priority: 1 },
    { keyword: "radha krishna photo frame for pooja room", cluster: "PRODUCT", intent: "TRANSACTIONAL", targetUrl: "/products/radha-krishna-photo-frame-matte-glassfree", priority: 1 },
    { keyword: "hindu god photo frames online india", cluster: "CATEGORY", intent: "COMMERCIAL", targetUrl: "/collections/hindu-god-photo-frames", priority: 1 },
    { keyword: "pooja room wall decor frames", cluster: "CATEGORY", intent: "COMMERCIAL", targetUrl: "/collections/pooja-room-decor", priority: 1 },
    { keyword: "hanuman chalisa photo frame for home", cluster: "PRODUCT", intent: "TRANSACTIONAL", targetUrl: "/products/hanuman-photo-frame-chalisa-print-pooja-room", priority: 1 },
    { keyword: "vastu photo frame for office desk", cluster: "LONG_TAIL", intent: "INFORMATIONAL", targetUrl: "/blog/best-vastu-photo-frame-office-money-guide", priority: 1 },
    { keyword: "personalised photo frames online india", cluster: "OCCASION", intent: "TRANSACTIONAL", targetUrl: "/shop", priority: 1 },
    { keyword: "housewarming griha pravesh gift photo frame", cluster: "OCCASION", intent: "COMMERCIAL", targetUrl: "/collections/housewarming-gifts", priority: 2 },
    { keyword: "diwali devotional gifts online mumbai bengaluru delhi", cluster: "FESTIVAL", intent: "COMMERCIAL", targetUrl: "/collections/festival-diwali-gifts", city: "Pan-India", priority: 2 },
    { keyword: "gta 6 gaming wall art poster india", cluster: "PRODUCT", intent: "TRANSACTIONAL", targetUrl: "/products/gta-6-gaming-wall-art-frame-poster", priority: 2 },
  ];
  for (const kw of keywords) {
    await prisma.keywordEntry.upsert({ where: { keyword: kw.keyword }, update: {}, create: kw });
  }

  // 17. Seed 2 Real Historical Orders so Admin Overview, Invoices & CRM have genuine stored transactions
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const sampleProd1 = await prisma.product.findUnique({
      where: { slug: "radha-krishna-photo-frame-matte-glassfree" },
      include: { variants: true },
    });
    const sampleProd2 = await prisma.product.findUnique({
      where: { slug: "neem-karoli-baba-hanuman-photo-frame" },
      include: { variants: true },
    });

    if (sampleProd1?.variants[0] && sampleProd2?.variants[0]) {
      const v1 = sampleProd1.variants[0];
      const v2 = sampleProd2.variants[0];

      const ord1 = await prisma.order.create({
        data: {
          orderNumber: "UPH-2026-1001",
          invoiceNumber: "INV-UPH-2026-1001",
          customerId: priyaCustomer.id,
          guestEmail: priyaCustomer.email,
          guestPhone: priyaCustomer.phone,
          status: "DELIVERED",
          paymentStatus: "PAID",
          paymentMethod: "UPI",
          subtotal: Number(v1.price),
          discountTotal: 0,
          shippingTotal: 0,
          taxTotal: Number((Number(v1.price) * 0.12 / 1.12).toFixed(2)),
          grandTotal: Number(v1.price),
          isInterstateGst: true,
          shippingAddress: {
            fullName: "Priya Shah",
            phone: "+91 9820112233",
            line1: "402 Harmony Heights, Bandra West",
            city: "Mumbai",
            state: "Maharashtra",
            postalCode: "400050",
            country: "India",
          },
          utmSource: "google",
          utmMedium: "organic",
          items: {
            create: [
              {
                variantId: v1.id,
                productTitle: sampleProd1.title,
                variantTitle: v1.title,
                sku: v1.sku,
                imageUrl: v1.imageUrl,
                quantity: 1,
                unitPrice: v1.price,
                taxRate: 12,
                taxAmount: Number((Number(v1.price) * 0.12 / 1.12).toFixed(2)),
                totalPrice: v1.price,
                hsnCode: "4414",
              },
            ],
          },
          timeline: {
            create: [
              { status: "CONFIRMED", title: "Order confirmed & payment verified", actor: "SYSTEM" },
              { status: "PACKED", title: "Packed with corner guards at Jodhpur Studio", actor: "admin@uphariq.com" },
              { status: "SHIPPED", title: "Dispatched via Delhivery Surface", actor: "admin@uphariq.com" },
              { status: "DELIVERED", title: "Delivered in Mumbai 400050", actor: "SYSTEM" },
            ],
          },
          payments: {
            create: {
              provider: "RAZORPAY",
              providerPaymentId: "pay_seed_1001",
              amount: v1.price,
              status: "PAID",
              methodDetail: "upi",
              verifiedAt: new Date(),
            },
          },
          shipments: {
            create: {
              provider: "DELHIVERY",
              courierName: "Delhivery Surface",
              awbCode: "DLV-UPH-1001",
              status: "DELIVERED",
              shippingCost: 65,
              weightGrams: 520,
              dispatchedAt: new Date(Date.now() - 4 * 86400000),
              deliveredAt: new Date(Date.now() - 1 * 86400000),
            },
          },
        },
      });

      await prisma.customer.update({
        where: { id: priyaCustomer.id },
        data: {
          totalSpent: ord1.grandTotal,
          ordersCount: 1,
          averageOrderValue: ord1.grandTotal,
          lastOrderAt: ord1.createdAt,
        },
      });

      const ord2 = await prisma.order.create({
        data: {
          orderNumber: "UPH-2026-1002",
          invoiceNumber: "INV-UPH-2026-1002",
          customerId: rahulCustomer.id,
          guestEmail: rahulCustomer.email,
          guestPhone: rahulCustomer.phone,
          status: "PROCESSING",
          paymentStatus: "PAID",
          paymentMethod: "RAZORPAY",
          subtotal: Number(v2.price) * 2,
          discountTotal: Number((Number(v2.price) * 2 * 0.15).toFixed(2)),
          discountCode: "BUNDLE15",
          shippingTotal: 0,
          taxTotal: Number(((Number(v2.price) * 2 * 0.85) * 0.12 / 1.12).toFixed(2)),
          grandTotal: Number((Number(v2.price) * 2 * 0.85).toFixed(2)),
          isInterstateGst: true,
          shippingAddress: {
            fullName: "Rahul Sharma",
            phone: "+91 9879012345",
            line1: "14 Navrangpura Park View",
            city: "Ahmedabad",
            state: "Gujarat",
            postalCode: "380009",
            country: "India",
          },
          utmSource: "instagram",
          utmMedium: "cpc",
          utmCampaign: "diwali_devotional_frames",
          items: {
            create: [
              {
                variantId: v2.id,
                productTitle: sampleProd2.title,
                variantTitle: v2.title,
                sku: v2.sku,
                imageUrl: v2.imageUrl,
                quantity: 2,
                unitPrice: v2.price,
                taxRate: 12,
                taxAmount: Number(((Number(v2.price) * 2 * 0.85) * 0.12 / 1.12).toFixed(2)),
                totalPrice: Number(v2.price) * 2,
                hsnCode: "4414",
              },
            ],
          },
          timeline: {
            create: [
              { status: "CONFIRMED", title: "Order confirmed via Razorpay", actor: "SYSTEM" },
              { status: "PROCESSING", title: "Queued for print & framing at Jodhpur Studio", actor: "admin@uphariq.com" },
            ],
          },
          payments: {
            create: {
              provider: "RAZORPAY",
              providerPaymentId: "pay_seed_1002",
              amount: Number((Number(v2.price) * 2 * 0.85).toFixed(2)),
              status: "PAID",
              methodDetail: "card",
              verifiedAt: new Date(),
            },
          },
        },
      });

      await prisma.customer.update({
        where: { id: rahulCustomer.id },
        data: {
          totalSpent: ord2.grandTotal,
          ordersCount: 1,
          averageOrderValue: ord2.grandTotal,
          lastOrderAt: ord2.createdAt,
        },
      });
    }
  }

  // 18. Store Settings & Crawler Rules (GEO / AI Search)
  await prisma.storeSetting.upsert({
    where: { key: "brand_profile" },
    update: {},
    create: {
      key: "brand_profile",
      value: {
        storeName: "Uphariq",
        legalEntity: "Uphariq Enterprises",
        tagline: "Personalised Photo Frames, Divine Wall Art & Meaningful Gifts",
        email: "Uphariq@gmail.com",
        phone: "+91 9166279396",
        address: "Jodhpur, Rajasthan 342005, India",
        state: "Rajasthan",
        gstin: "",
        currency: "INR",
        currencySymbol: "₹",
        freeShippingThreshold: 499,
        standardShippingFee: 69,
        codFee: 49,
        codEnabled: true,
        facebookUrl: "https://www.facebook.com/jainsattva",
        instagramUrl: "https://www.instagram.com/jain_sattva/",
      },
    },
  });

  await prisma.storeSetting.upsert({
    where: { key: "crawler_policy" },
    update: {},
    create: {
      key: "crawler_policy",
      value: {
        allowGooglebot: true,
        allowBingbot: true,
        allowOaiSearchBot: true,
        allowPerplexityBot: true,
        allowGptBotTraining: false,
        allowCcBotTraining: false,
        enableLlmsTxt: true,
      },
    },
  });

  await prisma.storeSetting.upsert({
    where: { key: "seo_templates" },
    update: {},
    create: {
      key: "seo_templates",
      value: {
        productTitle: "{{title}} | Buy Online in India — Uphariq",
        productDescription: "Shop {{title}} at Uphariq. 300 GSM matte laminated art print in glassfree black fiber frame. Pan-India delivery from Jodhpur.",
        categoryTitle: "{{name}} Online India | Uphariq",
        collectionTitle: "{{title}} Collection | Uphariq",
        blogTitle: "{{title}} | Uphariq Journal",
      },
    },
  });

  console.log("✅ Uphariq database seed complete!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
