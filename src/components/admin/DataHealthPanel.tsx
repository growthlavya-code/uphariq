"use client";

import React, { useEffect, useState, useCallback } from "react";
import { RefreshCw, AlertTriangle, AlertCircle, Info, ShieldCheck, ArrowUpRight } from "lucide-react";

interface HealthIssue {
  id: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "INFO";
  category: string;
  resourceType: string;
  resourceId: string;
  resourceName: string;
  description: string;
  suggestedFix: string;
  targetTab: string;
}

interface Summary {
  total: number;
  critical: number;
  high: number;
  medium: number;
  info: number;
  checkedAt: string;
}

export function DataHealthPanel({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [issues, setIssues] = useState<HealthIssue[]>([]);
  const [filter, setFilter] = useState<"ALL" | "CRITICAL" | "HIGH" | "MEDIUM" | "INFO">("ALL");

  const runAudit = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/data-health");
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
        setIssues(data.issues || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runAudit();
  }, [runAudit]);

  const visible = filter === "ALL" ? issues : issues.filter((i) => i.severity === filter);

  const badgeStyle = (sev: HealthIssue["severity"]) => {
    if (sev === "CRITICAL") return "bg-[#FCE8E8] text-[#B83838] border-[#F5C2C2]";
    if (sev === "HIGH") return "bg-[#FEF3E2] text-[#A26416] border-[#F7D9A8]";
    if (sev === "MEDIUM") return "bg-[#EBF1FC] text-[#305FBC] border-[#C5D8F6]";
    return "bg-[#F3F5F7] text-[#626E79] border-[#DEE4EA]";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-[#18212A]">Store Data Health &amp; Pre-Launch Validation</h2>
          <p className="text-[13px] text-[#626E79]">
            Live database checks across SKUs, weights, images, SEO metadata, collections, blogs, and integrations.
          </p>
        </div>
        <button
          onClick={runAudit}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#176C78] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[#125762] disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Re-run Audit
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            { key: "ALL" as const, label: "Total Issues", value: summary.total, tone: "text-[#18212A]" },
            { key: "CRITICAL" as const, label: "Critical", value: summary.critical, tone: "text-[#B83838]" },
            { key: "HIGH" as const, label: "High", value: summary.high, tone: "text-[#A26416]" },
            { key: "MEDIUM" as const, label: "Medium", value: summary.medium, tone: "text-[#305FBC]" },
            { key: "INFO" as const, label: "Informational", value: summary.info, tone: "text-[#626E79]" },
          ].map((card) => (
            <button
              key={card.key}
              onClick={() => setFilter(card.key)}
              className={`rounded-[8px] border bg-white p-3.5 text-left transition ${
                filter === card.key ? "border-[#176C78] ring-1 ring-[#176C78]" : "border-[#DEE4EA] hover:border-[#C2CBD4]"
              }`}
            >
              <div className="text-[12px] text-[#626E79]">{card.label}</div>
              <div className={`mt-1 text-[24px] font-semibold ${card.tone}`}>{card.value}</div>
            </button>
          ))}
        </div>
      )}

      <div className="overflow-hidden rounded-[8px] border border-[#DEE4EA] bg-white">
        {loading ? (
          <div className="p-8 text-center text-[13px] text-[#626E79]">Running live catalog validation checks...</div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-10 text-center">
            <ShieldCheck className="h-8 w-8 text-[#19794E]" />
            <div className="text-[14px] font-medium text-[#18212A]">No issues in this severity filter</div>
            <div className="text-[12px] text-[#626E79]">Checked against live PostgreSQL records.</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#DEE4EA] bg-[#F3F5F7] text-[12px] font-medium text-[#626E79]">
                <tr>
                  <th className="px-4 py-2.5">Severity</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Resource</th>
                  <th className="px-4 py-2.5">Issue &amp; Suggested Fix</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEE4EA]">
                {visible.slice(0, 100).map((issue) => (
                  <tr key={issue.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3 align-top">
                      <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium ${badgeStyle(issue.severity)}`}>
                        {issue.severity === "CRITICAL" ? (
                          <AlertCircle className="h-3 w-3" />
                        ) : issue.severity === "HIGH" ? (
                          <AlertTriangle className="h-3 w-3" />
                        ) : (
                          <Info className="h-3 w-3" />
                        )}
                        {issue.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top text-[#626E79]">{issue.category}</td>
                    <td className="px-4 py-3 align-top font-medium text-[#18212A]">
                      {issue.resourceName}
                      <div className="text-[11px] font-normal uppercase text-[#626E79]">{issue.resourceType}</div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="text-[#18212A]">{issue.description}</div>
                      <div className="mt-0.5 text-[12px] text-[#626E79]">Suggested: {issue.suggestedFix}</div>
                    </td>
                    <td className="px-4 py-3 text-right align-top">
                      <button
                        onClick={() => onNavigate?.(issue.targetTab)}
                        className="inline-flex items-center gap-1 rounded-[6px] border border-[#DEE4EA] px-2.5 py-1 text-[12px] font-medium text-[#176C78] hover:bg-[#F3F5F7]"
                      >
                        Edit
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
