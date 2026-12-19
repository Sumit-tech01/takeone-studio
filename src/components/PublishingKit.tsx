"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Copy, ClipboardList, FileText, Hash, Square, RefreshCw } from "lucide-react";

interface PublishingKitProps {
  result: { titles: string[]; description: string; hashtags: string[] } | null;
  loading: boolean;
  error: string | null;
  description: string;
  onDescriptionChange: (value: string) => void;
  onCopyTitle: (title: string) => void;
  onCopyDescription: () => void;
  onCopyHashtags: () => void;
  onCopyKit: () => void;
  onRegenerate: () => void;
}

export function PublishingKit({
  result,
  loading,
  error,
  description,
  onDescriptionChange,
  onCopyTitle,
  onCopyDescription,
  onCopyHashtags,
  onCopyKit,
  onRegenerate,
}: PublishingKitProps) {
  if (loading) {
    return (
      <Card className="flex flex-col items-center justify-center py-20 text-secondary">
        <RefreshCw className="h-6 w-6 animate-spin mb-3 text-accent" />
        <p className="text-sm">Generating your publishing kit\u2026</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/20 bg-destructive/5 p-6">
        <div className="flex gap-3">
          <Square className="h-5 w-5 text-destructive shrink-0" />
          <div>
            <h3 className="text-sm font-medium text-text">Something went wrong</h3>
            <p className="text-sm text-secondary mt-1">{error}</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button onClick={onRegenerate} variant="outline" size="sm">
            Try again
          </Button>
        </div>
      </Card>
    );
  }

  if (!result) {
    return (
      <Card className="flex flex-col items-center justify-center py-20 text-secondary">
        <FileText className="h-8 w-8 mb-3 opacity-40" />
        <h3 className="text-sm font-medium text-text">No publishing kit yet</h3>
        <p className="text-xs text-muted-foreground mt-1 text-center max-w-xs">
          Enter a creative brief and generate titles, a description, and hashtags for your release.
        </p>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <ClipboardList className="h-4 w-4" /> Publishing kit
        </CardTitle>
        <CardDescription>YouTube-ready titles, description, and hashtags.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Titles */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <h4 className="text-sm font-semibold text-text">Titles</h4>
            <span className="text-xs text-secondary">5 suggestions</span>
          </div>
          <div className="grid gap-2">
            {result.titles.map((title, i) => (
              <div
                key={i}
                className="flex items-center gap-2 overflow-hidden rounded-lg border border-border bg-white px-3 py-2.5"
              >
                <span className="w-5 text-xs text-secondary text-right">{i + 1}.</span>
                <span className="min-w-0 flex-1 text-sm text-text truncate" title={title}>{title}</span>
                <span className="w-10 text-xs font-mono text-secondary">{title.length}</span>
                <button
                  onClick={() => onCopyTitle(title)}
                  aria-label={`Copy title ${i + 1}`}
                  className="p-1 text-secondary hover:text-text transition-colors"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Description */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <h4 className="text-sm font-semibold text-text">Description</h4>
            <span className="text-xs text-secondary">{description.length}</span>
          </div>
          <Input
            value={description}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onDescriptionChange(e.target.value)}
            placeholder="Paste or edit your YouTube description\u2026"
            className="h-40"
          />
        </div>

        <Separator />

        {/* Hashtags */}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <h4 className="text-sm font-semibold text-text">Hashtags</h4>
            <span className="text-xs text-secondary">{result.hashtags.length} tags</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {result.hashtags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-border bg-secondary/10 px-2.5 py-1 text-xs text-secondary font-mono"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col sm:flex-row gap-3 pt-4">
        <Button
          onClick={onCopyDescription}
          variant="outline"
          className="flex-1"
          icon={<Copy className="h-4 w-4" />}
        >
          Copy description
        </Button>
        <Button
          onClick={onCopyHashtags}
          variant="outline"
          className="flex-1"
          icon={<Hash className="h-4 w-4" />}
        >
          Copy hashtags
        </Button>
        <Button
          onClick={onCopyKit}
          variant="secondary"
          className="flex-1"
          icon={<FileText className="h-4 w-4" />}
        >
          Copy complete kit
        </Button>
      </CardFooter>

      <div className="border-t border-border pt-4 flex gap-2">
        <Button onClick={onRegenerate} variant="outline" className="flex-1" icon={<RefreshCw className="h-4 w-4" />}>
          Regenerate
        </Button>
      </div>
    </Card>
  );
}
