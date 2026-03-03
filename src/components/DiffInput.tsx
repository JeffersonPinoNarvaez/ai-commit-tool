'use client';

import * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DiffInputProps {
  value: string;
  onChange: (value: string) => void;
  maxChars: number;
  onSubmit: () => void;
  loading: boolean;
}

const EXAMPLE_DIFF = `diff --git a/src/components/Button.tsx b/src/components/Button.tsx
index 3b18e9a..9c1f2d4 100644
--- a/src/components/Button.tsx
+++ b/src/components/Button.tsx
@@ -1,6 +1,11 @@
-export function Button({ label }) {
-  return <button className=\"btn\">{label}</button>
-}
+interface ButtonProps {
+  label: string;
+  variant?: \"primary\" | \"secondary\";
+}
+
+export function Button({ label, variant = \"primary\" }: ButtonProps) {
+  const className = variant === \"primary\" ? \"btn btn-primary\" : \"btn btn-secondary\";
+  return <button className={className}>{label}</button>;
+}

diff --git a/src/pages/index.tsx b/src/pages/index.tsx
--- a/src/pages/index.tsx
+++ b/src/pages/index.tsx
@@ -10,3 +10,7 @@
   return (
     <main>...</main>
   );
+}
+
+console.log('Home page mounted');
`;

export function DiffInput({ value, onChange, maxChars, onSubmit, loading }: DiffInputProps) {
  const length = value.length;
  const nearLimit = length > maxChars * 0.85;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      if (!loading) {
        onSubmit();
      }
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-muted-foreground">Git diff</h2>
          <p className="text-xs text-muted-foreground">
            Paste the output of <code className="rounded bg-slate-900/80 px-1 py-0.5 text-[10px]">git diff</code> or{" "}
            <code className="rounded bg-slate-900/80 px-1 py-0.5 text-[10px]">git diff --cached</code>. Press{" "}
            <span className="rounded bg-slate-900/80 px-1 py-0.5 text-[10px]">⌘⏎</span> /{" "}
            <span className="rounded bg-slate-900/80 px-1 py-0.5 text-[10px]">Ctrl⏎</span> to generate.
          </p>
        </div>
        <span
          className={cn(
            "text-xs tabular-nums text-muted-foreground",
            nearLimit && "font-semibold text-amber-300"
          )}
          aria-live="polite"
        >
          {length.toLocaleString()} / {maxChars.toLocaleString()} chars
        </span>
      </div>

      <Textarea
        aria-label="Git diff input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={EXAMPLE_DIFF}
        className="flex-1 resize-none bg-slate-950/40 font-mono text-xs leading-relaxed"
      />

      {nearLimit && (
        <p className="mt-1 text-xs text-amber-300">
          You&apos;re approaching the 8,000 character limit. Consider trimming unrelated changes.
        </p>
      )}

      <div className="mt-3 flex justify-end">
        <Button
          type="button"
          onClick={onSubmit}
          disabled={loading || !value.trim()}
          className="gap-1"
        >
          {loading ? <span className="animate-pulse">Analyzing diff…</span> : "Generate commit"}
        </Button>
      </div>
    </div>
  );
}

