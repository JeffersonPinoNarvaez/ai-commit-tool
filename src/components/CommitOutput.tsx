'use client';

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { CommitResult } from "@/lib/types";

interface CommitOutputProps {
  result: CommitResult | null;
  rawText: string;
  loading: boolean;
  error: string | null;
  onCopy: (text: string) => void;
  onRegenerate: () => void;
}

export function CommitOutput({
  result,
  rawText,
  loading,
  error,
  onCopy,
  onRegenerate
}: CommitOutputProps) {
  const fullLine =
    result &&
    `${result.emoji ? `${result.emoji} ` : ""}${result.type}${
      result.scope ? `(${result.scope})` : ""
    }: ${result.subject}`;

  const handleCopy = () => {
    if (!result || !fullLine) return;
    const body = result.body ?? "";
    const text = body ? `${fullLine}\n\n${body}` : fullLine;
    onCopy(text);
  };

  return (
    <Card className="h-full bg-slate-950/40 backdrop-blur">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Generated commit
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Streaming in real time from Groq&apos;s llama-3.3-70b-versatile model.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onRegenerate}
            disabled={loading}
          >
            Regenerate
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleCopy}
            disabled={!result}
          >
            Copy
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading && !rawText && (
          <div className="space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-11/12" />
          </div>
        )}

        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}

        {!loading && !result && !rawText && !error && (
          <p className="text-sm text-muted-foreground">
            Your AI-powered conventional commit will appear here.
          </p>
        )}

        {rawText && !result && (
          <pre className="max-h-[260px] overflow-auto rounded-md bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-100">
            {rawText}
          </pre>
        )}

        {result && fullLine && (
          <div className="space-y-3 animate-fade-in">
            <div className="flex flex-wrap items-center gap-2">
              <code className="rounded bg-slate-950/60 px-2 py-1 text-xs font-semibold text-emerald-300">
                {fullLine}
              </code>
              {result.breaking && (
                <Badge variant="destructive" className="text-[10px] uppercase tracking-wide">
                  💥 Breaking change
                </Badge>
              )}
            </div>

            {result.body && (
              <pre className="whitespace-pre-wrap rounded-md bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-100">
                {result.body}
              </pre>
            )}

            {result.explanation && (
              <p className="text-xs text-muted-foreground">{result.explanation}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

