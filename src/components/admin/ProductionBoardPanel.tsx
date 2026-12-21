"use client";

import React, { useEffect, useState, useCallback } from "react";
import { LayoutGrid, List, RefreshCw } from "lucide-react";

interface Job {
  orderId: string;
  orderNumber: string;
  customerName: string;
  createdAt: string;
  itemCount: number;
  primaryTitle: string;
  orderStatus: string;
  stage: string;
  assignedTo: string;
  note: string;
}

const STAGE_LABELS: Record<string, string> = {
  NEW_ORDERS: "New Orders",
  DESIGN_REVIEW: "Design Review",
  APPROVED: "Proof Approved",
  PRINTING: "Printing",
  FRAMING: "Framing",
  QUALITY_CHECK: "Quality Check",
  PACKING: "Packing",
  READY_TO_SHIP: "Ready to Ship",
};

export function ProductionBoardPanel({ notify }: { notify?: (msg: string) => void }) {
  const [stages, setStages] = useState<string[]>(Object.keys(STAGE_LABELS));
  const [jobs, setJobs] = useState<Job[]>([]);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/production-queue");
      if (res.ok) {
        const data = await res.json();
        setStages(data.stages || Object.keys(STAGE_LABELS));
        setJobs(data.jobs || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const moveStage = async (orderId: string, nextStage: string) => {
    setJobs((prev) => prev.map((j) => (j.orderId === orderId ? { ...j, stage: nextStage } : j)));
    const res = await fetch("/api/admin/production-queue", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, stage: nextStage }),
    });
    if (res.ok) notify?.(`Moved order to ${STAGE_LABELS[nextStage] || nextStage}.`);
    else load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-[#18212A]">Production Queue</h2>
          <p className="text-[13px] text-[#626E79]">
            Track personalized printing, framing, QC, and packing stages directly linked to live orders.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-[6px] border border-[#DEE4EA] bg-white p-0.5">
            <button
              onClick={() => setView("kanban")}
              className={`inline-flex items-center gap-1 rounded-[4px] px-2.5 py-1 text-[12px] font-medium ${
                view === "kanban" ? "bg-[#176C78] text-white" : "text-[#626E79]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Board
            </button>
            <button
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1 rounded-[4px] px-2.5 py-1 text-[12px] font-medium ${
                view === "list" ? "bg-[#176C78] text-white" : "text-[#626E79]"
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>
          <button
            onClick={load}
            className="inline-flex items-center gap-1 rounded-[6px] border border-[#DEE4EA] bg-white px-3 py-1.5 text-[12px] font-medium text-[#18212A] hover:bg-[#F3F5F7]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-[8px] border border-[#DEE4EA] bg-white p-10 text-center text-[13px] text-[#626E79]">
          Loading production orders...
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-[8px] border border-[#DEE4EA] bg-white p-10 text-center text-[13px] text-[#626E79]">
          No production orders in queue yet. Orders placed on the storefront appear here automatically.
        </div>
      ) : view === "kanban" ? (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {stages.map((st) => {
            const colJobs = jobs.filter((j) => j.stage === st);
            return (
              <div key={st} className="min-w-[240px] flex-1 rounded-[8px] border border-[#DEE4EA] bg-[#F3F5F7] p-2.5">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-[12px] font-semibold text-[#18212A]">{STAGE_LABELS[st] || st}</span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-medium text-[#626E79]">
                    {colJobs.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {colJobs.map((j) => (
                    <div key={j.orderId} className="rounded-[6px] border border-[#DEE4EA] bg-white p-2.5">
                      <div className="text-[12px] font-semibold text-[#176C78]">{j.orderNumber}</div>
                      <div className="mt-0.5 text-[12px] text-[#18212A]">{j.primaryTitle.slice(0, 48)}</div>
                      <div className="mt-1 text-[11px] text-[#626E79]">
                        {j.itemCount} item(s) · {j.assignedTo}
                      </div>
                      <select
                        value={j.stage}
                        onChange={(e) => moveStage(j.orderId, e.target.value)}
                        className="mt-2 w-full rounded border border-[#DEE4EA] bg-[#F9FAFB] px-1.5 py-1 text-[11px] text-[#18212A]"
                      >
                        {stages.map((opt) => (
                          <option key={opt} value={opt}>
                            {STAGE_LABELS[opt] || opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                  {colJobs.length === 0 && (
                    <div className="rounded border border-dashed border-[#DEE4EA] p-3 text-center text-[11px] text-[#626E79]">
                      Empty
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[8px] border border-[#DEE4EA] bg-white">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-[#DEE4EA] bg-[#F3F5F7] text-[12px] font-medium text-[#626E79]">
              <tr>
                <th className="px-4 py-2.5">Order</th>
                <th className="px-4 py-2.5">Item</th>
                <th className="px-4 py-2.5">Qty</th>
                <th className="px-4 py-2.5">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DEE4EA]">
              {jobs.map((j) => (
                <tr key={j.orderId}>
                  <td className="px-4 py-2.5 font-semibold text-[#176C78]">{j.orderNumber}</td>
                  <td className="px-4 py-2.5 text-[#18212A]">{j.primaryTitle}</td>
                  <td className="px-4 py-2.5 text-[#626E79]">{j.itemCount}</td>
                  <td className="px-4 py-2.5">
                    <select
                      value={j.stage}
                      onChange={(e) => moveStage(j.orderId, e.target.value)}
                      className="rounded border border-[#DEE4EA] px-2 py-1 text-[12px]"
                    >
                      {stages.map((opt) => (
                        <option key={opt} value={opt}>
                          {STAGE_LABELS[opt] || opt}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
