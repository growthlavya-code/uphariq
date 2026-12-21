import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireStaff, writeAuditLog } from "@/lib/auth";

export interface GlobalThemeTokens {
  bgColor: string;
  surfaceColor: string;
  inkColor: string;
  accentColor: string;
  goldColor: string;
  headingFont: string;
  bodyFont: string;
  containerWidthPx: number;
  buttonRadiusPx: number;
  cardImageRatio: "square" | "portrait" | "landscape";
  showSaleBadges: boolean;
  showQuickAdd: boolean;
  cartMode: "drawer" | "page";
  offerTimerMode: "REAL_EXPIRY" | "ROLLING_30_MIN" | "HIDDEN";
  offerExpiryIso: string;
}

export interface ThemeVersionSnapshot {
  versionId: string;
  note: string;
  savedAt: string;
  savedBy: string;
  tokens: GlobalThemeTokens;
}

export interface ThemeRecord {
  id: string;
  name: string;
  version: string;
  status: "LIVE" | "DRAFT" | "ARCHIVED";
  tokens: GlobalThemeTokens;
  pageTemplates: { id: string; pageType: string; name: string; assignedTo: string }[];
  history: ThemeVersionSnapshot[];
  updatedAt: string;
}

const DEFAULT_TOKENS: GlobalThemeTokens = {
  bgColor: "#faf8f5",
  surfaceColor: "#ffffff",
  inkColor: "#23211f",
  accentColor: "#8c6239",
  goldColor: "#d4b08c",
  headingFont: "Cormorant Garamond",
  bodyFont: "Jost",
  containerWidthPx: 1280,
  buttonRadiusPx: 999,
  cardImageRatio: "square",
  showSaleBadges: true,
  showQuickAdd: true,
  cartMode: "drawer",
  offerTimerMode: "ROLLING_30_MIN",
  offerExpiryIso: new Date(Date.now() + 7 * 86400000).toISOString(),
};

const DEFAULT_TEMPLATES = [
  { id: "tpl_home", pageType: "Homepage", name: "Uphariq Editorial Heritage", assignedTo: "/" },
  { id: "tpl_prod_std", pageType: "Product", name: "Standard Framed Wall Art PDP", assignedTo: "Default Product" },
  { id: "tpl_prod_crossword", pageType: "Product", name: "Family Crossword Interactive PDP", assignedTo: "/customize/crossword" },
  { id: "tpl_prod_calendar", pageType: "Product", name: "Birthday Calendar Interactive PDP", assignedTo: "/customize/birthday-calendar" },
  { id: "tpl_prod_love", pageType: "Product", name: "LOVE 4-Photo Collage PDP", assignedTo: "/customize/love-collage" },
  { id: "tpl_col_sidebar", pageType: "Collection", name: "Collection Sidebar Pro", assignedTo: "/collections/[slug]" },
  { id: "tpl_blog_art", pageType: "Article", name: "Editorial Buying Guide & TOC", assignedTo: "/blog/[slug]" },
];

const DEFAULT_THEMES: ThemeRecord[] = [
  {
    id: "theme_uphariq_live",
    name: "Uphariq Heritage OS (Live)",
    version: "2.4.0",
    status: "LIVE",
    tokens: DEFAULT_TOKENS,
    pageTemplates: DEFAULT_TEMPLATES,
    history: [
      {
        versionId: "v_initial",
        note: "Initial production theme published",
        savedAt: new Date(Date.now() - 86400000).toISOString(),
        savedBy: "admin@uphariq.com",
        tokens: DEFAULT_TOKENS,
      },
    ],
    updatedAt: new Date().toISOString(),
  },
  {
    id: "theme_festive_draft",
    name: "Diwali & Festive Edition (Draft)",
    version: "2.5.0-draft",
    status: "DRAFT",
    tokens: { ...DEFAULT_TOKENS, accentColor: "#9c4a1a", goldColor: "#e5b869" },
    pageTemplates: DEFAULT_TEMPLATES,
    history: [],
    updatedAt: new Date().toISOString(),
  },
];

const SETTING_KEY = "uphariq_theme_library_v1";

async function readThemes(): Promise<ThemeRecord[]> {
  const row = await prisma.storeSetting.findUnique({ where: { key: SETTING_KEY } });
  if (!row || !Array.isArray(row.value) || row.value.length === 0) return DEFAULT_THEMES;
  return row.value as unknown as ThemeRecord[];
}

export async function GET() {
  try {
    await requireStaff("homepage:read");
    const themes = await readThemes();
    return NextResponse.json({ themes });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaff("homepage:write");
    const body = await request.json();
    let themes = await readThemes();

    if (body.action === "duplicate") {
      const src = themes.find((t) => t.id === body.themeId) || themes[0];
      const copy: ThemeRecord = {
        ...JSON.parse(JSON.stringify(src)),
        id: `theme_${Date.now().toString(36)}`,
        name: `${src.name.replace(" (Live)", "")} (Copy)`,
        status: "DRAFT",
        updatedAt: new Date().toISOString(),
      };
      themes.push(copy);
    } else if (body.action === "save_tokens") {
      const idx = themes.findIndex((t) => t.id === body.themeId);
      if (idx < 0) return NextResponse.json({ error: "Theme not found" }, { status: 404 });
      const prev = themes[idx];
      const nextTokens = { ...prev.tokens, ...(body.tokens || {}) };
      const snap: ThemeVersionSnapshot = {
        versionId: `v_${Date.now().toString(36)}`,
        note: String(body.note || "Saved theme design tokens"),
        savedAt: new Date().toISOString(),
        savedBy: staff.email,
        tokens: prev.tokens,
      };
      themes[idx] = {
        ...prev,
        ...(body.name ? { name: String(body.name) } : {}),
        tokens: nextTokens,
        history: [snap, ...prev.history].slice(0, 15),
        updatedAt: new Date().toISOString(),
      };
    } else if (body.action === "publish") {
      const target = themes.find((t) => t.id === body.themeId);
      if (!target) return NextResponse.json({ error: "Theme not found" }, { status: 404 });
      themes = themes.map((t) => ({
        ...t,
        status: t.id === body.themeId ? "LIVE" : t.status === "LIVE" ? "DRAFT" : t.status,
        updatedAt: t.id === body.themeId ? new Date().toISOString() : t.updatedAt,
      }));
    } else if (body.action === "rollback") {
      const idx = themes.findIndex((t) => t.id === body.themeId);
      if (idx < 0) return NextResponse.json({ error: "Theme not found" }, { status: 404 });
      const snap = themes[idx].history.find((h) => h.versionId === body.versionId);
      if (!snap) return NextResponse.json({ error: "Version snapshot not found" }, { status: 404 });
      themes[idx] = {
        ...themes[idx],
        tokens: snap.tokens,
        updatedAt: new Date().toISOString(),
      };
    } else if (body.action === "import_json") {
      const imported = body.config;
      if (!imported || typeof imported !== "object" || !imported.tokens) {
        return NextResponse.json({ error: "Invalid theme JSON: missing tokens object." }, { status: 400 });
      }
      themes.push({
        id: `theme_${Date.now().toString(36)}`,
        name: String(imported.name || "Imported Theme Draft"),
        version: String(imported.version || "1.0.0"),
        status: "DRAFT",
        tokens: { ...DEFAULT_TOKENS, ...imported.tokens },
        pageTemplates: Array.isArray(imported.pageTemplates) ? imported.pageTemplates : DEFAULT_TEMPLATES,
        history: [],
        updatedAt: new Date().toISOString(),
      });
    } else {
      return NextResponse.json({ error: "Unknown theme action" }, { status: 400 });
    }

    await prisma.storeSetting.upsert({
      where: { key: SETTING_KEY },
      update: { value: themes as unknown as object },
      create: { key: SETTING_KEY, value: themes as unknown as object },
    });

    await writeAuditLog({
      userId: staff.id,
      actorEmail: staff.email,
      action: `theme.${body.action}`,
      entityType: "Theme",
      entityId: body.themeId || "library",
    });

    revalidatePath("/");
    return NextResponse.json({ themes });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 403 });
  }
}
