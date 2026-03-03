'use client';

import * as React from "react";
import * as Collapsible from "@radix-ui/react-collapsible";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { HistoryEntry } from "@/lib/types";

interface CommitHistoryProps {
  entries: HistoryEntry[];
  onSelectDiff: (diff: string) => void;
  onClear: () => void;
}

export function CommitHistory({ entries, onSelectDiff, onClear }: CommitHistoryProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="fixed inset-x-0 bottom-0 z-30">
      <div className="pointer-events-none flex justify-center pb-4">
        <div className="pointer-events-auto flex w-full max-w-3xl justify-end px-4">
          <Collapsible.Trigger asChild>
            <Button
              size="sm"
              variant="outline"
              className="gap-1 rounded-full bg-slate-950/80 backdrop-blur"
              aria-label={open ? "Hide commit history" : "Show commit history"}
            >
              <History className="h-3 w-3" />
              <span className="text-xs">History</span>
              {entries.length > 0 && (
                <span className="ml-1 rounded-full bg-slate-900 px-1.5 text-[10px] tabular-nums">
                  {entries.length}
                </span>
              )}
            </Button>
          </Collapsible.Trigger>
        </div>
      </div>

      <Collapsible.Content className="max-h-[260px] overflow-hidden border-t border-slate-800 bg-slate-950/95 shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-3 text-xs">
          <div className="flex items-center justify-between">
            <p className="font-medium text-muted-foreground">Recent commits</p>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-[11px] text-muted-foreground hover:text-red-300"
              onClick={onClear}
              disabled={entries.length === 0}
            >
              Clear history
            </Button>
          </div>

          {entries.length === 0 ? (
            <p className="text-[11px] text-muted-foreground">
              Generated commits will be stored here locally (last 10).
            </p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {entries.map((entry) => {
                const { commit } = entry;
                const summary = `${commit.emoji ? `${commit.emoji} ` : ""}${commit.type}${
                  commit.scope ? `(${commit.scope})` : ""
                }: ${commit.subject}`;
                const date = new Date(entry.timestamp);
                const time = date.toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit"
                });
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      className="w-full rounded-md border border-slate-800 bg-slate-950/80 p-2 text-left text-[11px] hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      onClick={() => onSelectDiff(entry.diffPreview)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-emerald-300">{summary}</span>
                        <span className="shrink-0 text-[10px] text-muted-foreground">{time}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[10px] text-muted-foreground">
                        {entry.diffPreview}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

