"use client";

import * as React from "react";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { CreativeBriefForm } from "@/components/CreativeBriefForm";
import { PublishingKit } from "@/components/PublishingKit";
import { HistoryPanel } from "@/components/HistoryPanel";
import { generateKit } from "@/lib/api";
import { loadHistory, saveHistory, clearHistory, type HistoryItem } from "@/lib/history";
import { type GenerateRequest, type GenerateResponse } from "@/lib/schema";
import { Menu, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}

export default function App() {
  const { add: addToast } = useToast();

  const [form, setForm] = React.useState<GenerateRequest>({
    releaseType: "song",
    topic: "",
    tone: "",
    language: "",
  });
  const [result, setResult] = React.useState<GenerateResponse | null>(null);
  const [editingDescription, setEditingDescription] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<HistoryItem[]>(() => loadHistory());

  const handleChange = (field: keyof GenerateRequest, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  };

  const handleLoadSample = () => {
    const sample =
      form.releaseType === "song"
        ? "A synth-driven, late-night R&B track about driving through an empty city after a breakup, with wet pavement reflecting neon signs and a vocal that drifts between a whisper and a falsetto hook."
        : "A two-minute sci-fi short about a lone archivist who discovers a reel of footage showing a city that no longer exists, shot on 16mm with practical lighting and a haunting piano score.";
    setForm((prev) => ({ ...prev, topic: sample }));
  };

  const handleGenerate = async () => {
    if (loading) return;
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const data = await generateKit(form);
      setResult(data);
      const item: HistoryItem = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`,
        createdAt: new Date().toISOString(),
        request: form,
        response: data,
      };
      setHistory(saveHistory(item));
      addToast({
        title: "Publishing kit generated",
        description: "Titles, description, and hashtags are ready.",
      });
    } catch (err: any) {
      const fieldMsg = err?.details?.topic?.[0] || err?.details?.releaseType?.[0];
      // Quota exhaustion (HTTP 429) is a terminal, account-level condition —
      // show a friendly, specific message instead of a generic generation error.
      if (err?.status === 429) {
        const retryAfter = err?.retryAfter;
        const minutes = retryAfter ? Math.ceil(retryAfter / 60) : null;
        setError(
          minutes !== null
            ? `The daily AI generation allowance has been used up. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"} (after midnight UTC).`
            : "The daily AI generation allowance has been used up. Please try again after midnight UTC.",
        );
        addToast({
          title: "Daily allowance used up",
          description: "Please try again after midnight UTC.",
        });
      } else {
        setError(fieldMsg || err?.message || "Unable to generate content. Please try again.");
        addToast({
          title: "Generation failed",
          description: err?.message || "Please try again later.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    if (!result) return;
    handleGenerate();
  };

  const handleCopyTitle = (title: string) => {
    addToast({ title: "Title copied", description: `"${title}" copied to clipboard.` });
    copyToClipboard(title).catch(() => {});
  };

  const handleCopyDescription = () => {
    if (!result) return;
    addToast({ title: "Description copied" });
    copyToClipboard(editingDescription ?? result.description).catch(() => {});
  };

  const handleCopyHashtags = () => {
    if (!result) return;
    addToast({ title: "Hashtags copied" });
    copyToClipboard(result.hashtags.join(" ")).catch(() => {});
  };

  const handleCopyKit = () => {
    if (!result) return;
    const kit = [
      "YOUTUBE PUBLISHING KIT",
      "",
      "TITLES",
      ...result.titles.map((t, i) => `${i + 1}. ${t}`),
      "",
      "DESCRIPTION",
      editingDescription ?? result.description,
      "",
      "HASHTAGS",
      result.hashtags.join(" "),
    ].join("\n");
    addToast({ title: "Complete kit copied" });
    copyToClipboard(kit).catch(() => {});
  };

  const handleExport = () => {
    if (!result) return;
    const payload = {
      generatedAt: new Date().toISOString(),
      request: form,
      response: {
        titles: result.titles,
        description: editingDescription ?? result.description,
        hashtags: result.hashtags,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `takeone-kit-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast({ title: "Kit exported", description: "JSON downloaded to your computer." });
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
    addToast({ title: "History cleared" });
  };

  const handleLoadHistory = (item: HistoryItem) => {
    setForm(item.request);
    setEditingDescription(null);
    setResult(item.response);
    addToast({ title: "History item loaded" });
  };

  return (
    <>
      <Toaster />
      <div className="min-h-screen bg-canvas">
        <header className="border-b border-border bg-white/60 backdrop-blur sticky top-0 z-20">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-accent p-2">
                <Sparkles className="h-5 w-5 text-text" />
              </div>
              <div>
                <h1 className="font-heading text-xl font-semibold text-text tracking-tight">TAKE<span className="text-accent"> ONE</span></h1>
                <p className="text-xs text-secondary">AI publishing kit for film &amp; music releases</p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <section
              className={cn(
                "lg:col-span-5 flex flex-col",
                "lg:min-h-[calc(100svh-160px)]",
                "border border-border rounded-xl bg-white p-6 shadow-sm",
              )}
            >
              <div className="flex items-center gap-2 mb-6">
                <Menu className="h-4 w-4 text-secondary" />
                <h2 className="font-heading text-lg font-semibold text-text">Creative brief</h2>
              </div>
              <CreativeBriefForm
                releaseType={form.releaseType}
                topic={form.topic}
                tone={form.tone ?? ""}
                language={form.language ?? ""}
                loading={loading}
                onChange={handleChange}
                onGenerate={handleGenerate}
                onLoadSample={handleLoadSample}
              />
              <HistoryPanel
                history={history}
                onLoad={handleLoadHistory}
                onExport={handleExport}
                onClear={handleClearHistory}
              />
            </section>

            <section className="lg:col-span-7 flex flex-col gap-6">
              <PublishingKit
                result={result}
                loading={loading}
                error={error}
                description={editingDescription ?? (result?.description ?? "")}
                onDescriptionChange={(v) => setEditingDescription(v)}
                onCopyTitle={handleCopyTitle}
                onCopyDescription={handleCopyDescription}
                onCopyHashtags={handleCopyHashtags}
                onCopyKit={handleCopyKit}
                onRegenerate={handleRegenerate}
              />
            </section>
          </div>
        </main>
      </div>
    </>
  );
}
