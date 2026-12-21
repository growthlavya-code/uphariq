"use client";

import React, { useEffect, useState } from "react";
import { Mail, MessageSquare, Save, RotateCcw, Send, Monitor, Smartphone } from "lucide-react";

interface NotificationTemplateRow {
  id: string;
  key: string;
  name: string;
  channel: "EMAIL" | "WHATSAPP" | "SMS";
  subject: string;
  body: string;
  accentColor: string;
  variables: string[];
  isEnabled: boolean;
}

const SAMPLE_VARS: Record<string, string> = {
  customer_name: "Priya Shah",
  order_number: "UPH-2026-1001",
  order_total: "₹1,198",
  awb_number: "SR99283712IN",
  tracking_url: "https://uphariq.com/track-order?order=UPH-2026-1001",
  product_title: "Personalised Family Crossword Frame",
  discount_code: "WELCOME10",
  recovery_url: "https://uphariq.com/checkout",
};

function interpolate(text: string): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, k) => SAMPLE_VARS[k] || `{{${k}}}`);
}

export function NotificationTemplatesPanel({
  cardClass,
  mutedClass,
  notify,
}: {
  cardClass: string;
  mutedClass: string;
  notify: (m: string) => void;
}) {
  const [templates, setTemplates] = useState<NotificationTemplateRow[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("");
  const [draft, setDraft] = useState<NotificationTemplateRow | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [testRecipient, setTestRecipient] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/notification-templates");
    if (res.ok) {
      const d = await res.json();
      const list: NotificationTemplateRow[] = d.templates || [];
      setTemplates(list);
      const t = list.find((x) => x.key === selectedKey) || list[0] || null;
      if (t) {
        setSelectedKey(t.key);
        setDraft({ ...t });
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    if (!draft) return;
    const res = await fetch("/api/admin/notification-templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", ...draft }),
    });
    if (res.ok) {
      notify(`Saved "${draft.name}" template!`);
      load();
    }
  };

  const restoreDefault = async () => {
    if (!draft) return;
    const res = await fetch("/api/admin/notification-templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "restore_default", key: draft.key }),
    });
    if (res.ok) {
      notify("Restored default template text.");
      load();
    }
  };

  const sendTest = async () => {
    if (!draft) return;
    const res = await fetch("/api/admin/notification-templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_test",
        key: draft.key,
        channel: draft.channel,
        recipient: testRecipient || undefined,
        subject: interpolate(draft.subject),
        body: interpolate(draft.body),
      }),
    });
    const d = await res.json();
    if (res.ok) notify(d.message || "Test queued!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left List */}
      <div className={`lg:col-span-4 rounded-2xl border p-4 space-y-2 ${cardClass}`}>
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#8c6239] px-1">
          Email &amp; WhatsApp Templates ({templates.length})
        </p>
        {templates.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setSelectedKey(t.key);
              setDraft({ ...t });
            }}
            className={`w-full text-left p-3 rounded-xl border text-xs space-y-1 ${
              draft?.key === t.key ? "border-[#8c6239] bg-[#f7f2eb] text-[#23211f]" : "border-inherit"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="inline-flex items-center gap-1.5">
                {t.channel === "EMAIL" ? <Mail className="w-3.5 h-3.5 text-[#8c6239]" /> : <MessageSquare className="w-3.5 h-3.5 text-[#2c5e3b]" />}
                {t.name}
              </strong>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${t.isEnabled ? "bg-[#2c5e3b] text-white" : "bg-[#f3efe9] text-[#5b534b]"}`}>
                {t.isEnabled ? "On" : "Off"}
              </span>
            </div>
            <p className="text-[10px] opacity-70">{t.channel}</p>
          </button>
        ))}
      </div>

      {/* Right Editor + Live Preview */}
      {draft && (
        <div className="lg:col-span-8 space-y-4">
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-sm font-semibold">{draft.name} ({draft.channel})</h3>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={draft.isEnabled} onChange={(e) => setDraft({ ...draft, isEnabled: e.target.checked })} />
                  Enabled
                </label>
                <button type="button" onClick={restoreDefault} className="px-3 py-1.5 rounded-lg border border-inherit inline-flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" /> Restore Default
                </button>
                <button type="button" onClick={save} className="px-4 py-1.5 rounded-lg bg-[#23211f] text-white font-semibold inline-flex items-center gap-1">
                  <Save className="w-3.5 h-3.5" /> Save Template
                </button>
              </div>
            </div>

            {draft.channel === "EMAIL" && (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  value={draft.subject}
                  onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                  placeholder="Email Subject"
                  className="sm:col-span-10 px-3 py-2 rounded-lg border border-inherit bg-transparent font-medium"
                />
                <input
                  type="color"
                  value={draft.accentColor}
                  onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })}
                  className="sm:col-span-2 w-full h-9 rounded-lg border border-inherit"
                  title="Header Accent Color"
                />
              </div>
            )}

            <textarea
              rows={5}
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-inherit bg-transparent font-mono text-[11.5px]"
            />

            <div className="flex flex-wrap gap-1.5 items-center">
              <span className={`text-[11px] ${mutedClass}`}>Supported Variables:</span>
              {draft.variables.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setDraft({ ...draft, body: `${draft.body} {{${v}}}` })}
                  className="px-2 py-0.5 rounded bg-[#f3efe9] text-[#23211f] font-mono text-[10px]"
                >
                  {`{{${v}}}`}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-inherit">
              <input
                value={testRecipient}
                onChange={(e) => setTestRecipient(e.target.value)}
                placeholder="Test email or phone (defaults to staff email)"
                className="flex-1 px-3 py-1.5 rounded-lg border border-inherit bg-transparent"
              />
              <button
                type="button"
                onClick={sendTest}
                className="px-3.5 py-1.5 rounded-lg bg-[#8c6239] text-white font-semibold inline-flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" /> Queue Test Preview
              </button>
            </div>
          </div>

          {/* Live Desktop/Mobile Preview */}
          <div className={`rounded-2xl border p-5 space-y-3 text-xs ${cardClass}`}>
            <div className="flex items-center justify-between">
              <span className="font-semibold">Live Sample Preview</span>
              <div className="inline-flex rounded-lg border border-inherit p-0.5">
                <button type="button" onClick={() => setViewport("desktop")} className={`px-2 py-1 rounded ${viewport === "desktop" ? "bg-[#23211f] text-white" : ""}`}><Monitor className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => setViewport("mobile")} className={`px-2 py-1 rounded ${viewport === "mobile" ? "bg-[#23211f] text-white" : ""}`}><Smartphone className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <div className="bg-[#f3efe9] p-4 rounded-xl flex justify-center">
              <div
                className="bg-white text-[#23211f] rounded-xl overflow-hidden border border-[#d6cbc0] shadow-sm transition-all"
                style={{ width: viewport === "mobile" ? "320px" : "100%" }}
              >
                <div className="px-5 py-3 text-white font-heading font-bold tracking-[0.16em] text-sm" style={{ backgroundColor: draft.accentColor }}>
                  UPHARIQ
                </div>
                <div className="p-5 space-y-3">
                  {draft.channel === "EMAIL" && <p className="font-semibold text-sm border-b border-[#eee7de] pb-2">{interpolate(draft.subject)}</p>}
                  <p className="whitespace-pre-line text-xs leading-relaxed text-[#443e38]">{interpolate(draft.body)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
