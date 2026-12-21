"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Sliders, Printer, Layers, Save, ExternalLink, CheckCircle2 } from "lucide-react";
import { generateCrosswordLayout } from "@/lib/crossword-engine";

const JOB_STATUSES = [
  "DESIGN_RECEIVED",
  "DESIGN_VALIDATION",
  "ARTWORK_PREPARATION",
  "CUSTOMER_APPROVAL",
  "READY_FOR_PRINTING",
  "PRINTING",
  "FRAMING",
  "QUALITY_CHECK",
  "PACKED",
  "SHIPPED",
];

interface TunerConfig {
  frameStyle: string;
  topInsetPct: number;
  bottomInsetPct: number;
  leftInsetPct: number;
  rightInsetPct: number;
  nameAreaBottomPct: number;
  tileScale: number;
  maxNames: number;
  printWidthPx: number;
  printHeightPx: number;
  sampleNames: string[];
  sampleFamilyTitle: string;
}

interface TemplateRow {
  id: string;
  key: string;
  title: string;
  version: number;
  basePriceInr: number;
  extraChargeInr: number;
  isActive: boolean;
}

interface JobRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  templateKey: string;
  productTitle: string;
  printSize: string;
  status: string;
  assignedDesigner: string;
  designSnapshot: Record<string, unknown>;
  staffNotes: string;
  createdAt: string;
}

export function PersonalizationOsPanel({
  cardClass,
  mutedClass,
  notify,
}: {
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
}) {
  const [subTab, setSubTab] = useState<"queue" | "tuner" | "templates">("queue");
  const [tuner, setTuner] = useState<TunerConfig | null>(null);
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/admin/personalization");
    if (res.ok) {
      const d = await res.json();
      setTuner(d.tuner || null);
      setTemplates(d.templates || []);
      setJobs(d.jobs || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const previewLayout = useMemo(
    () => generateCrosswordLayout(tuner?.sampleNames || ["RAJESH", "SUNITA", "AARAV", "PRIYA"]),
    [tuner]
  );

  const saveTuner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tuner) return;
    const res = await fetch("/api/admin/personalization", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save_tuner", tuner }),
    });
    if (res.ok) {
      notify("Crossword Frame Tuner calibration saved & synced to storefront!");
      load();
    }
  };

  const updateJob = async (jobId: string, patch: Partial<JobRow>) => {
    const res = await fetch("/api/admin/personalization", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_job", jobId, ...patch }),
    });
    if (res.ok) {
      notify("Production job updated!");
      load();
    }
  };

  const activeJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab("queue")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "queue" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            <Printer className="w-3.5 h-3.5" /> Production Artwork Queue ({jobs.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("tuner")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "tuner" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            <Sliders className="w-3.5 h-3.5" /> Crossword Frame Tuner
          </button>
          <button
            type="button"
            onClick={() => setSubTab("templates")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${subTab === "templates" ? "bg-[#23211f] text-white" : "border border-inherit"}`}
          >
            <Layers className="w-3.5 h-3.5" /> Personalization Templates ({templates.length})
          </button>
        </div>
        <Link
          href="/customize"
          target="_blank"
          className="px-3.5 py-2 rounded-xl border border-inherit text-xs font-semibold inline-flex items-center gap-1.5"
        >
          Open Storefront Customizers <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 1. Production Artwork Queue */}
      {subTab === "queue" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className={`lg:col-span-7 rounded-2xl border overflow-x-auto ${cardClass}`}>
            <table className="w-full text-xs">
              <thead className="border-b border-inherit text-left opacity-75">
                <tr>
                  <th className="p-3">Job / Order</th>
                  <th className="p-3">Template &amp; Size</th>
                  <th className="p-3">Designer</th>
                  <th className="p-3">Production Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inherit">
                {jobs.map((j) => (
                  <tr
                    key={j.id}
                    onClick={() => setSelectedJobId(j.id)}
                    className={`cursor-pointer ${activeJob?.id === j.id ? "bg-[#f7f2eb]/70" : ""}`}
                  >
                    <td className="p-3">
                      <p className="font-mono font-semibold">{j.orderNumber}</p>
                      <p className={`text-[11px] ${mutedClass}`}>{j.customerName}</p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium">{j.productTitle}</p>
                      <p className={`text-[11px] ${mutedClass}`}>{j.printSize}</p>
                    </td>
                    <td className="p-3">{j.assignedDesigner}</td>
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={j.status}
                        onChange={(e) => updateJob(j.id, { status: e.target.value })}
                        className="text-[11px] px-2 py-1 rounded border border-inherit bg-transparent font-semibold"
                      >
                        {JOB_STATUSES.map((st) => (
                          <option key={st} value={st} className="text-black">{st}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {activeJob && (
            <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-[#8c6239] font-bold">{activeJob.id}</span>
                  <h3 className="font-heading text-sm font-semibold">{activeJob.productTitle}</h3>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#23211f] text-white text-[10px] font-semibold">
                  {activeJob.status}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-[11px] opacity-75 block">Assigned Designer</span>
                  <input
                    defaultValue={activeJob.assignedDesigner}
                    onBlur={(e) => updateJob(activeJob.id, { assignedDesigner: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent"
                  />
                </label>
                <div className="space-y-1">
                  <span className="text-[11px] opacity-75 block">Required Print Size</span>
                  <p className="px-2.5 py-1.5 rounded-lg border border-inherit font-medium">{activeJob.printSize}</p>
                </div>
              </div>
              <label className="block space-y-1">
                <span className="text-[11px] opacity-75">Studio / Print Staff Notes</span>
                <textarea
                  rows={2}
                  defaultValue={activeJob.staffNotes}
                  onBlur={(e) => updateJob(activeJob.id, { staffNotes: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent"
                />
              </label>
              <div>
                <p className="text-[11px] font-semibold opacity-75 mb-1">Verified Customer Design Snapshot (Immutable)</p>
                <pre className="p-3 rounded-xl bg-[#f3efe9] text-[#23211f] text-[11px] overflow-x-auto max-h-48">
                  {JSON.stringify(activeJob.designSnapshot, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Crossword Frame Tuner */}
      {subTab === "tuner" && tuner && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={saveTuner} className={`lg:col-span-6 rounded-2xl border p-5 space-y-4 text-xs ${cardClass}`}>
            <div>
              <h3 className="font-heading text-sm font-semibold">Authorized Crossword Frame Print Calibration</h3>
              <p className={mutedClass}>Configure safe frame boundaries, name box margins, max names (up to 20), and 300 DPI print dimensions.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span>Top Inset ({tuner.topInsetPct}%)</span>
                <input type="range" min={4} max={25} value={tuner.topInsetPct} onChange={(e) => setTuner({ ...tuner, topInsetPct: Number(e.target.value) })} className="w-full" />
              </label>
              <label className="space-y-1">
                <span>Bottom Inset ({tuner.bottomInsetPct}%)</span>
                <input type="range" min={10} max={35} value={tuner.bottomInsetPct} onChange={(e) => setTuner({ ...tuner, bottomInsetPct: Number(e.target.value) })} className="w-full" />
              </label>
              <label className="space-y-1">
                <span>Left Inset ({tuner.leftInsetPct}%)</span>
                <input type="range" min={4} max={22} value={tuner.leftInsetPct} onChange={(e) => setTuner({ ...tuner, leftInsetPct: Number(e.target.value) })} className="w-full" />
              </label>
              <label className="space-y-1">
                <span>Right Inset ({tuner.rightInsetPct}%)</span>
                <input type="range" min={4} max={22} value={tuner.rightInsetPct} onChange={(e) => setTuner({ ...tuner, rightInsetPct: Number(e.target.value) })} className="w-full" />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span>Max Names</span>
                <input type="number" min={2} max={20} value={tuner.maxNames} onChange={(e) => setTuner({ ...tuner, maxNames: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent" />
              </label>
              <label className="space-y-1">
                <span>Print Width (px)</span>
                <input type="number" value={tuner.printWidthPx} onChange={(e) => setTuner({ ...tuner, printWidthPx: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent" />
              </label>
              <label className="space-y-1">
                <span>Print Height (px)</span>
                <input type="number" value={tuner.printHeightPx} onChange={(e) => setTuner({ ...tuner, printHeightPx: Number(e.target.value) })} className="w-full px-2.5 py-1.5 rounded-lg border border-inherit bg-transparent" />
              </label>
            </div>
            <label className="block space-y-1">
              <span>Sample Test Names (comma separated)</span>
              <input
                value={tuner.sampleNames.join(", ")}
                onChange={(e) => setTuner({ ...tuner, sampleNames: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
                className="w-full px-3 py-2 rounded-lg border border-inherit bg-transparent"
              />
            </label>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#23211f] text-white font-semibold inline-flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5" /> Save Validated Calibration
            </button>
          </form>

          {/* Live Calibration Boundary Preview */}
          <div className={`lg:col-span-6 rounded-2xl border p-6 flex flex-col items-center ${cardClass}`}>
            <p className="text-xs font-semibold mb-3">
              Safe-Zone Print Calibration ({tuner.printWidthPx} × {tuner.printHeightPx} px @ 300 DPI)
            </p>
            <div
              className="w-full max-w-[320px] aspect-[2/3] bg-[#f4ede2] relative rounded border-[12px] border-[#23211f]"
              style={{
                paddingTop: `${tuner.topInsetPct}%`,
                paddingBottom: `${tuner.bottomInsetPct}%`,
                paddingLeft: `${tuner.leftInsetPct}%`,
                paddingRight: `${tuner.rightInsetPct}%`,
              }}
            >
              <div className="w-full h-full border-2 border-dashed border-[#8c6239] flex items-center justify-center p-2">
                <div
                  className="grid gap-0.5"
                  style={{ gridTemplateColumns: `repeat(${Math.max(1, previewLayout.cols)}, 18px)` }}
                >
                  {Array.from({ length: previewLayout.rows * previewLayout.cols }).map((_, idx) => {
                    const r = Math.floor(idx / previewLayout.cols);
                    const c = idx % previewLayout.cols;
                    const t = previewLayout.tiles.find((x) => x.row === r && x.col === c);
                    return t ? (
                      <div key={idx} className="w-[18px] h-[18px] bg-[#f2dfb8] text-[#23211f] text-[10px] font-bold flex items-center justify-center rounded-sm">
                        {t.letter}
                      </div>
                    ) : (
                      <div key={idx} />
                    );
                  })}
                </div>
              </div>
              <div className="absolute inset-x-0 bottom-3 text-center text-[10px] font-serif uppercase tracking-widest text-[#23211f]">
                {tuner.sampleFamilyTitle}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Versioned Personalization Templates */}
      {subTab === "templates" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {templates.map((t) => {
            const url =
              t.key === "family_crossword"
                ? "/customize/crossword"
                : t.key === "birthday_calendar"
                ? "/customize/birthday-calendar"
                : "/customize/love-collage";
            return (
              <div key={t.id} className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#f3efe9] text-[#8c6239] font-bold">
                    v{t.version} · {t.key}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#2c5e3b] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Active
                  </span>
                </div>
                <h3 className="font-heading text-sm font-semibold">{t.title}</h3>
                <p className={mutedClass}>Base ₹{t.basePriceInr} + ₹{t.extraChargeInr} artwork preparation fee</p>
                <div className="pt-2 flex justify-between items-center border-t border-inherit">
                  <Link href={url} target="_blank" className="underline text-[#8c6239] font-semibold">
                    Open Storefront Builder ↗
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
