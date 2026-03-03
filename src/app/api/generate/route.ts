import { NextRequest } from "next/server";
import { COMMIT_SYSTEM_PROMPT } from "@/lib/prompt";
import type { CommitStyle } from "@/lib/types";

const GROQ_API_KEY =
  process.env.GROQ_API_KEY ?? "";

const MAX_DIFF_CHARS = 8000;

export async function POST(req: NextRequest): Promise<Response> {
  try {
    const body = (await req.json()) as { diff?: string; style?: CommitStyle };
    const diff = body.diff ?? "";
    const style = body.style ?? "conventional";

    if (!diff || typeof diff !== "string" || !diff.trim()) {
      return new Response(JSON.stringify({ error: "Diff is required." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (diff.length > MAX_DIFF_CHARS) {
      return new Response(
        JSON.stringify({
          error: `Diff is too large. Maximum supported length is ${MAX_DIFF_CHARS} characters.`
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    const normalizedStyle: CommitStyle = ["conventional", "descriptive", "fun"].includes(style)
      ? style
      : "conventional";

    let stylePrompt = "";
    switch (normalizedStyle) {
      case "conventional":
        stylePrompt =
          "Use a professional, concise tone. Keep the body short and focused on motivation. Always strictly follow the Conventional Commits rules above.";
        break;
      case "descriptive":
        stylePrompt =
          "Use a slightly more descriptive tone. The body should give more context and rationale, but still avoid implementation-level details. Still follow the Conventional Commits rules above.";
        break;
      case "fun":
        stylePrompt =
          "Keep the same JSON format and fields, but allow the subject line to be playful or witty while remaining clear. Always include an expressive emoji that matches the change type. Do not change the required types or JSON shape.";
        break;
    }

    const system = `${COMMIT_SYSTEM_PROMPT}

Current style mode: ${normalizedStyle.toUpperCase()}.
${stylePrompt}`;

    let text: string | undefined;
    let lastErrorMessage: string | undefined;

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: system },
            { role: "user", content: diff }
          ],
          temperature: 0.3,
          max_tokens: 512
        })
      });

      if (!response.ok) {
        const errorBody = await response.text();
        lastErrorMessage = `Groq API error: ${response.status} ${response.statusText} - ${errorBody}`;
      } else {
        const data = (await response.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        text = data.choices?.[0]?.message?.content ?? "";
      }
    } catch (err: unknown) {
      const message =
        typeof err === "string"
          ? err
          : err && typeof err === "object" && "message" in err
          ? String((err as { message?: unknown }).message)
          : "Unknown Groq error";
      lastErrorMessage = message;
      console.error("Groq HTTP error, falling back to static commit:", message);
    }

    if (!text || !text.trim()) {
      // Fallback JSON so the UI always has something to render and parse.
      text = JSON.stringify({
        type: "feat",
        scope: "commit",
        subject: "generate ai commit from diff",
        body:
          "Use this as a fallback commit message when the AI provider fails or returns an empty response. " +
          "You can retry once your GROQ_API_KEY is configured correctly.",
        breaking: false,
        emoji: "✨",
        explanation:
          lastErrorMessage
            ? `Fallback commit generated locally because the Groq call failed with: ${lastErrorMessage}`
            : "Fallback commit generated locally because the Groq response was empty or errored out."
      });
    }

    return new Response(text, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8"
      }
    });
  } catch (error) {
    console.error("Error in /api/generate:", error);
    return new Response(JSON.stringify({ error: "Unexpected error generating commit message." }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

