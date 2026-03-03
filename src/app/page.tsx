'use client';

import * as React from "react";
import { DiffInput } from "@/components/DiffInput";
import { CommitOutput } from "@/components/CommitOutput";
import { StyleSelector } from "@/components/StyleSelector";
import { CommitHistory } from "@/components/CommitHistory";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useCommitHistory } from "@/hooks/useCommitHistory";
import type { CommitResult, CommitStyle } from "@/lib/types";

const MAX_DIFF_CHARS = 8000;

export default function Page() {
  const [diff, setDiff] = React.useState("");
  const [style, setStyle] = React.useState<CommitStyle>("conventional");
  const [result, setResult] = React.useState<CommitResult | null>(null);
  const [rawText, setRawText] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const { entries, addEntry, clear } = useCommitHistory();

  const parseResult = React.useCallback(
    (text: string) => {
      try {
        const parsed = JSON.parse(text) as CommitResult;
        if (!parsed || !parsed.type || !parsed.subject) {
          throw new Error("Missing required fields in AI response.");
        }
        setResult(parsed);
        addEntry(diff, parsed);
      } catch {
        setError("The model returned an invalid JSON response. Try again or adjust your diff.");
      }
    },
    [addEntry, diff]
  );

  const generate = React.useCallback(async () => {
    if (!diff.trim()) {
      setError("Please paste a git diff first.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setRawText("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ diff, style })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const message = data?.error ?? "Failed to generate commit message.";
        setError(message);
        return;
      }

      const text = await response.text();
      setRawText(text);

      if (text.trim()) {
        parseResult(text.trim());
      }
    } catch (err) {
      console.error(err);
      setError("Unexpected error while contacting the AI backend.");
    } finally {
      setLoading(false);
    }
  }, [diff, style, parseResult]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard might be blocked; silently ignore
    }
  };

  const handleSelectHistory = (historyDiff: string) => {
    setDiff(historyDiff);
  };

  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:py-8">
        <header className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              AI Commit
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Paste a git diff, pick a style, and let AI craft a clean, conventional commit.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StyleSelector value={style} onChange={setStyle} />
            <ThemeToggle />
          </div>
        </header>

        <section className="grid flex-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 sm:p-4">
            <DiffInput
              value={diff}
              onChange={(v) => {
                if (v.length <= MAX_DIFF_CHARS) setDiff(v);
              }}
              maxChars={MAX_DIFF_CHARS}
              onSubmit={generate}
              loading={loading}
            />
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 sm:p-4">
            <CommitOutput
              result={result}
              rawText={rawText}
              loading={loading}
              error={error}
              onCopy={handleCopy}
              onRegenerate={generate}
            />
          </div>
        </section>
      </div>

      <CommitHistory entries={entries} onSelectDiff={handleSelectHistory} onClear={clear} />
    </main>
  );
}

