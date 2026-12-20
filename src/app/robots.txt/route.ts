import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const setting = await prisma.storeSetting.findUnique({ where: { key: "crawler_policy" } });
  const policy = (setting?.value as Record<string, boolean>) || {
    allowGooglebot: true,
    allowBingbot: true,
    allowOaiSearchBot: true,
    allowPerplexityBot: true,
    allowGptBotTraining: false,
    allowCcBotTraining: false,
  };

  const privateDisallows = [
    "Disallow: /admin",
    "Disallow: /api/",
    "Disallow: /cart",
    "Disallow: /checkout",
    "Disallow: /account",
    "Disallow: /login",
    "Disallow: /register",
    "Disallow: /search?",
    "Disallow: /wishlist",
  ].join("\n");

  const lines = [
    "# Uphariq Robots & AI Search Crawler Policy",
    "User-agent: *",
    "Allow: /",
    privateDisallows,
    "",
    "# Search & Shopping Discovery Crawlers",
    "User-agent: Googlebot",
    policy.allowGooglebot !== false ? "Allow: /" : "Disallow: /",
    privateDisallows,
    "",
    "User-agent: Bingbot",
    policy.allowBingbot !== false ? "Allow: /" : "Disallow: /",
    privateDisallows,
    "",
    "User-agent: OAI-SearchBot",
    policy.allowOaiSearchBot !== false ? "Allow: /" : "Disallow: /",
    privateDisallows,
    "",
    "User-agent: PerplexityBot",
    policy.allowPerplexityBot !== false ? "Allow: /" : "Disallow: /",
    privateDisallows,
    "",
    "# Model Training Crawlers (managed separately from search indexing)",
    "User-agent: GPTBot",
    policy.allowGptBotTraining ? "Allow: /" : "Disallow: /",
    "",
    "User-agent: CCBot",
    policy.allowCcBotTraining ? "Allow: /" : "Disallow: /",
    "",
    `Sitemap: ${siteUrl}/sitemap.xml`,
  ];

  return new NextResponse(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
