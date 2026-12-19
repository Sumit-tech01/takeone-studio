"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Download, Trash2 } from "lucide-react";
import { type HistoryItem } from "@/lib/history";

interface HistoryPanelProps {
  history: HistoryItem[];
  onLoad: (item: HistoryItem) => void;
  onExport: () => void;
  onClear: () => void;
}

export function HistoryPanel({ history, onLoad, onExport, onClear }: HistoryPanelProps) {
  if (history.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center py-16 text-secondary">
        <Clock className="h-8 w-8 mb-3 opacity-40" />
        <h3 className="text-sm font-medium text-text">No generation history</h3>
        <p className="text-xs text-muted-foreground mt-1 text-center">
          Your generated kits will appear here and persist in your browser.
        </p>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-3 flex items-center gap-2">
        <CardTitle className="text-sm">History</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 overflow-y-auto max-h-[300px]">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onLoad(item)}
            className="flex items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 py-2 text-left hover:bg-secondary/30 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="text-sm text-text truncate">{item.request.topic}</div>
              <div className="text-xs text-secondary">
                {item.request.releaseType} \u00b7 {new Date(item.createdAt).toLocaleString()}
              </div>
            </div>
            <span className="text-xs text-secondary">{item.response.titles.length} titles</span>
          </button>
        ))}
      </CardContent>
      <CardFooter className="flex gap-2 pt-3">
        <Button onClick={onExport} variant="outline" size="sm" icon={<Download className="h-3 w-3" />}>
          Export JSON
        </Button>
        <Button onClick={onClear} variant="destructive" size="sm" icon={<Trash2 className="h-3 w-3" />}>
          Clear
        </Button>
      </CardFooter>
    </Card>
  );
}
