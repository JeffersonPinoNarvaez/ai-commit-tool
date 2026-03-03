'use client';

import { CommitStyle } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface StyleSelectorProps {
  value: CommitStyle;
  onChange: (style: CommitStyle) => void;
}

const STYLES: { id: CommitStyle; label: string; description: string }[] = [
  {
    id: "conventional",
    label: "Conventional",
    description: "Strict Conventional Commits, professional and concise."
  },
  {
    id: "descriptive",
    label: "Descriptive",
    description: "More context in the body, still follows the spec."
  },
  {
    id: "fun",
    label: "Fun",
    description: "Playful subjects with expressive emoji, same JSON format."
  }
];

export function StyleSelector({ value, onChange }: StyleSelectorProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-muted-foreground">Commit style</p>
      <div className="flex flex-wrap gap-2">
        {STYLES.map((style) => {
          const active = style.id === value;
          return (
            <div key={style.id} className="flex flex-col">
              <Button
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                className="rounded-full px-4"
                onClick={() => onChange(style.id)}
                aria-pressed={active}
              >
                {style.label}
              </Button>
              <span className="mt-1 max-w-[12rem] text-xs text-muted-foreground">
                {style.description}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

