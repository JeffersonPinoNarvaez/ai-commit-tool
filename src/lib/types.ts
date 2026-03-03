export interface CommitResult {
  type: string;
  scope: string | null;
  subject: string;
  body: string | null;
  breaking: boolean;
  emoji: string;
  explanation: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  commit: CommitResult;
  diffPreview: string;
}

export type CommitStyle = "conventional" | "descriptive" | "fun";

