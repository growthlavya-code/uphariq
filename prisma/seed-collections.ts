import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const NEW_COLLECTIONS = [
  // Occasions (Section 7)
  {
    slug: "anniversary-gifts",
    title: "Anniversary Gifts",
    collectionType: "OCCASION",
    description:
      "Romantic wall frames, Radha Krishna devotional art, pink flamingo couple prints, and optional engraved milestone plaques crafted for anniversaries.",
    matchTerms: ["radha", "flamingo", "peacock", "anniversary", "flower"],
  },
  {
    slug: "wedding-gifts",
    title: "Wedding Gifts",
    collectionType: "OCCASION",
    description:
      "Auspicious Radha Krishna frames, Bhagavad Gita shloka art, and modern botanical framed paintings made for Indian weddings and newlyweds.",
    matchTerms: ["radha", "gita", "peacock", "botanical", "flamingo"],
  },
  {
    slug: "diwali-gifts",
    title: "Diwali Gifts",
    collectionType: "OCCASION",
    description:
      "Sacred Hindu deity frames, pooja room wall art, and gift-ready black fiber frames dispatched with protective corner packaging for Diwali.",
    matchTerms: ["krishna", "hanuman", "neem", "ganesh", "gita"],
  },
  {
    slug: "raksha-bandhan-gifts",
    title: "Raksha Bandhan Gifts",
    collectionType: "OCCASION",
    description:
      "Personalised wall frames, aesthetic reading nook art, gaming posters, and motivational desk quotes for brothers and sisters.",
    matchTerms: ["books", "gta", "believe", "ocean", "botanical", "ganesh"],
  },
  {
    slug: "valentines-day-gifts",
    title: "Valentine's Day Gifts",
    collectionType: "OCCASION",
    description:
      "Couple bird art, romantic flamingo wall paintings, Radha Krishna prints, and custom name-plaque frames for meaningful gifting.",
    matchTerms: ["flamingo", "radha", "flower", "peacock"],
  },
  // Recipients (Section 8)
  {
    slug: "gifts-for-him",
    title: "Gifts for Him",
    collectionType: "RECIPIENT",
    description:
      "GTA 6 gaming wall art, motivational office quote frames, Hanuman Ji devotional frames, and minimalist Japanese & ocean wall prints.",
    matchTerms: ["gta", "believe", "motivational", "hanuman", "japanese", "ocean", "ganesh"],
  },
  {
    slug: "gifts-for-her",
    title: "Gifts for Her",
    collectionType: "RECIPIENT",
    description:
      "Botanical floral framed paintings, reading nook illustrations, peacock feather art, pink flamingo frames, and Radha Krishna prints.",
    matchTerms: ["botanical", "flower", "books", "peacock", "flamingo", "radha"],
  },
  {
    slug: "gifts-for-parents",
    title: "Gifts for Parents",
    collectionType: "RECIPIENT",
    description:
      "Revered Neem Karoli Baba, Yashoda Bal Krishna, Hanuman Chalisa, and Bhagavad Gita shloka frames crafted for Indian parents' pooja rooms.",
    matchTerms: ["neem", "yashoda", "krishna", "hanuman", "gita"],
  },
  {
    slug: "gifts-for-couples",
    title: "Gifts for Couples",
    collectionType: "RECIPIENT",
    description:
      "Harmonious Radha Krishna frames, romantic flamingo pairs, lotus peacock art, and personalised name/date plaques for couples.",
    matchTerms: ["radha", "flamingo", "peacock", "flower"],
  },
  {
    slug: "gifts-for-friends",
    title: "Gifts for Friends",
    collectionType: "RECIPIENT",
    description:
      "Aesthetic room decor frames, books & coffee art, inspirational quotes, ocean wave minimalism, and gaming posters for friends.",
    matchTerms: ["books", "believe", "ocean", "gta", "japanese", "botanical"],
  },
  {
    slug: "gifts-for-employees",
    title: "Gifts for Employees & Colleagues",
    collectionType: "RECIPIENT",
    description:
      "Vastu-friendly office wall frames, Ganesh working on laptop art, and clean motivational typography frames suitable for workspaces.",
    matchTerms: ["ganesh", "believe", "motivational", "japanese", "ocean", "gita"],
  },
  // Price-based collections (Section 9 — also dynamically filtered by live variant price on render!)
  {
    slug: "gifts-under-500",
    title: "Gifts Under ₹500",
    collectionType: "BUDGET",
    description:
      "Thoughtful Uphariq 300 GSM matte wall art posters and framed prints genuinely priced at or under ₹500.",
    maxPrice: 500,
  },
  {
    slug: "gifts-under-1000",
    title: "Gifts Under ₹1,000",
    collectionType: "BUDGET",
    description:
      "Ready-to-hang 8×12 and 12×18 inch black fiber frames across devotional, botanical, motivational, and gaming themes under ₹1,000.",
    maxPrice: 1000,
  },
  {
    slug: "gifts-under-2000",
    title: "Gifts Under ₹2,000",
    collectionType: "BUDGET",
    description:
      "Explore our complete range of framed wall art and multi-frame gifting sets under ₹2,000 with automatic Buy 2+ 15% savings.",
    maxPrice: 2000,
  },
  {
    slug: "premium-gifts",
    title: "Premium Framed Gifts",
    collectionType: "BUDGET",
    description:
      "Large-format 12×18 inch glassfree black fiber frames with 300 GSM matte-laminated archival prints and optional engraved name plaques.",
    minPrice: 700,
  },
  // Personalized collection (Section 10)
  {
    slug: "personalized-gifts",
    title: "Personalized Gifts & Custom Plaque Frames",
    collectionType: "PERSONALIZED",
    description:
      "Frames eligible for complimentary custom gift message cards and optional engraved name or milestone date plaques (+₹99 transparently shown before checkout).",
    allPersonalizable: true,
  },
];

async function run() {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE" },
    include: { variants: true },
  });

  let order = 20;
  for (const def of NEW_COLLECTIONS) {
    const col = await prisma.collection.upsert({
      where: { slug: def.slug },
      update: {
        title: def.title,
        description: def.description,
        collectionType: def.collectionType,
        isPublished: true,
      },
      create: {
        slug: def.slug,
        title: def.title,
        description: def.description,
        collectionType: def.collectionType,
        isPublished: true,
        sortOrder: order++,
        seoTitle: `${def.title} Online in India | Uphariq`,
        seoDescription: def.description.slice(0, 155),
      },
    });

    const matching = products.filter((p) => {
      const minP = Math.min(...p.variants.map((v) => Number(v.price)));
      const maxP = Math.max(...p.variants.map((v) => Number(v.price)));
      if ("maxPrice" in def && def.maxPrice !== undefined) return minP <= def.maxPrice;
      if ("minPrice" in def && def.minPrice !== undefined) return maxP >= def.minPrice;
      if ("allPersonalizable" in def && def.allPersonalizable) {
        const cfg = p.personalizationConfig as { enabled?: boolean } | null;
        return Boolean(cfg?.enabled);
      }
      const hay = `${p.slug} ${p.title} ${p.tags.join(" ")}`.toLowerCase();
      return (def.matchTerms || []).some((t) => hay.includes(t));
    });

    for (let i = 0; i < matching.length; i++) {
      await prisma.productCollection.upsert({
        where: { productId_collectionId: { productId: matching[i].id, collectionId: col.id } },
        update: { position: i },
        create: { productId: matching[i].id, collectionId: col.id, position: i },
      });
    }
    console.log(`Synced collection ${def.slug}: ${matching.length} products`);
  }

  // Also ensure distinct Subcategories exist under main Categories (Section 5)
  const parentMap = new Map(
    (await prisma.category.findMany({ where: { parentId: null } })).map((c) => [c.slug, c.id])
  );
  const subcats = [
    { parent: "hindu-god-photo-frames", slug: "neem-karoli-baba-frames", name: "Neem Karoli Baba Frames", desc: "Devotional wall frames and matte posters featuring Neem Karoli Baba Maharaj Ji and Hanuman Ji." },
    { parent: "hindu-god-photo-frames", slug: "radha-krishna-frames", name: "Radha & Bal Krishna Frames", desc: "Radha Krishna and Yashoda Bal Krishna 300 GSM glassfree frames for pooja rooms and bedrooms." },
    { parent: "hindu-god-photo-frames", slug: "hanuman-chalisa-frames", name: "Hanuman Ji & Chalisa Frames", desc: "Sacred Hanuman Chalisa and Vastu protection mantra wall frames for entrances and mandirs." },
    { parent: "bird-nature-wall-art", slug: "peacock-wall-art", name: "Peacock & Lotus Wall Art", desc: "Peacock feather eye and Indian lotus bird framed paintings for living rooms." },
    { parent: "bird-nature-wall-art", slug: "flamingo-wall-art", name: "Flamingo & Romantic Bird Frames", desc: "Pink flamingo couple framed art prints for modern bedrooms and anniversary gifting." },
    { parent: "motivational-office-decor", slug: "office-vastu-frames", name: "Office Vastu & Ganesha Frames", desc: "Vastu-aligned Ganesh Ji and motivational quote wall decor designed for Indian work desks." },
  ];
  for (const sc of subcats) {
    const parentId = parentMap.get(sc.parent);
    if (!parentId) continue;
    await prisma.category.upsert({
      where: { slug: sc.slug },
      update: { name: sc.name, description: sc.desc, parentId },
      create: {
        slug: sc.slug,
        name: sc.name,
        description: sc.desc,
        parentId,
        seoTitle: `${sc.name} Online India | Uphariq`,
        seoDescription: sc.desc.slice(0, 155),
      },
    });
  }
  console.log("Expanded collections & subcategories seeded cleanly.");
}

run().finally(() => prisma.$disconnect());
