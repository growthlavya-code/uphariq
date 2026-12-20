import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StorefrontShell } from "./StorefrontShell";

export async function PolicyPageView({ slug }: { slug: string }) {
  const page = await prisma.contentPage.findUnique({ where: { slug } });
  if (!page || !page.isPublished) notFound();

  return (
    <StorefrontShell>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-8 border-b border-[#e5ddd3] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">
            Uphariq Enterprises · Jodhpur
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f] mt-1">
            {page.title}
          </h1>
          <p className="text-xs text-[#797068] mt-2">
            Last updated: {new Date(page.updatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </header>
        <div
          className="uphariq-prose bg-white rounded-3xl border border-[#e5ddd3] p-6 sm:p-10"
          dangerouslySetInnerHTML={{ __html: page.contentHtml }}
        />
      </div>
    </StorefrontShell>
  );
}
