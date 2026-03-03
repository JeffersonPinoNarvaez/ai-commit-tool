'use client';

import { useCallback, useEffect, useState } from "react";
import type { CommitResult, HistoryEntry } from "@/lib/types";

const STORAGE_KEY = "ai-commit-history";
const MAX_ENTRIES = 10;

export function useCommitHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HistoryEntry[];
        setEntries(parsed);
      }
    } catch {
      // ignore malformed stored data
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage errors
    }
  }, [entries, hydrated]);

  const addEntry = useCallback((diff: string, commit: CommitResult) => {
    setEntries((prev) => {
      const entry: HistoryEntry = {
        id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()),
        timestamp: Date.now(),
        commit,
        diffPreview: diff.slice(0, 200)
      };
      const next = [entry, ...prev];
      return next.slice(0, MAX_ENTRIES);
    });
  }, []);

  const clear = useCallback(() => {
    setEntries([]);
  }, []);

  return { entries, hydrated, addEntry, clear };
}

