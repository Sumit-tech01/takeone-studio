"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { type GenerateRequest } from "@/lib/schema";
import { Music2, Film, PenTool, Type, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export type ReleaseType = "song" | "film";

interface CreativeBriefFormProps {
  releaseType: ReleaseType;
  topic: string;
  tone: string;
  language: string;
  loading: boolean;
  onChange: (field: keyof GenerateRequest, value: string) => void;
  onGenerate: () => void;
  onLoadSample: () => void;
}

const TONES = [
  { value: "", label: "None (neutral)" },
  { value: "Cinematic", label: "Cinematic" },
  { value: "Energetic", label: "Energetic" },
  { value: "Witty", label: "Witty" },
  { value: "Emotional", label: "Emotional" },
  { value: "Luxury", label: "Luxury" },
  { value: "Dark", label: "Dark" },
] as const;

const LANGUAGES = [
  { value: "", label: "English (default)" },
  { value: "English", label: "English" },
  { value: "Spanish", label: "Español" },
  { value: "French", label: "Français" },
  { value: "German", label: "Deutsch" },
  { value: "Japanese", label: "日本語" },
  { value: "Korean", label: "한국어" },
] as const;

export function CreativeBriefForm({
  releaseType,
  topic,
  tone,
  language,
  loading,
  onChange,
  onGenerate,
  onLoadSample,
}: CreativeBriefFormProps) {
  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate();
  };

  return (
    <form onSubmit={handleGenerate} className="space-y-5">
      <div className="flex flex-col gap-2">
        <Label>Release type</Label>
        <div className="grid grid-cols-2 gap-2">
          {(["song", "film"] as ReleaseType[]).map((type) => {
            const selected = releaseType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => onChange("releaseType", type)}
                aria-pressed={selected}
                className={cn(
                  "flex flex-col items-center justify-center rounded-lg border px-3 py-4 text-sm transition-colors",
                  selected
                    ? "border-accent bg-accent/40 text-text shadow-sm"
                    : "border-border text-secondary hover:bg-secondary/30 hover:border-secondary",
                )}
              >
                {type === "song" ? <Music2 className="h-5 w-5 mb-1" /> : <Film className="h-5 w-5 mb-1" />}
                <span className={cn("font-medium", selected ? "text-text" : "text-secondary")}>
                  {type === "song" ? "Song" : "Short Film"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="topic">Creative brief</Label>
        <Textarea
          id="topic"
          value={topic}
          onChange={(e) => onChange("topic", e.target.value)}
          placeholder="Describe your song or short film concept\u2026"
          className="min-h-[160px]"
        />
        <p className="text-xs text-secondary">
          What is the mood, story, or sound? Keep it under 500 characters.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label>Tone (optional)</Label>
          <Select value={tone} onValueChange={(v) => onChange("tone", v as string)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a tone" />
            </SelectTrigger>
            <SelectContent>
              {TONES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>Language (optional)</Label>
          <Select value={language} onValueChange={(v) => onChange("language", v as string)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Choose a language" />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onLoadSample}
          disabled={loading}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm text-secondary hover:bg-secondary/30 transition-colors disabled:opacity-50 disabled:pointer-events-none",
            loading && "opacity-60",
          )}
        >
          <PenTool className="h-4 w-4" /> Sample brief
        </button>
        <Button type="submit" disabled={loading} className="w-full" size="lg">
          {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Type className="h-4 w-4" />}
          <span>{loading ? "Generating\u2026" : "Generate publishing kit"}</span>
        </Button>
      </div>
    </form>
  );
}
