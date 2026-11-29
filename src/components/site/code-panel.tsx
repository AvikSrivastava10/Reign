"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

interface CodePanelProps {
  code: string;
  language: string;
  label: string;
}

const tokenPattern = /\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][\w.-]*|\b(?:async|await|const|default|export|false|from|function|import|interface|let|new|null|return|true|type|var)\b|\b\d+(?:\.\d+)?\b/g;

function highlightCode(code: string) {
  const tokens: ReactNode[] = [];
  let lastIndex = 0;
  let tokenIndex = 0;

  for (const match of code.matchAll(tokenPattern)) {
    const token = match[0];
    const index = match.index ?? 0;
    if (index > lastIndex) tokens.push(code.slice(lastIndex, index));

    const className = token.startsWith("//") || token.startsWith("#")
      ? "code-token-comment"
      : token.startsWith("\"") || token.startsWith("'") || token.startsWith("`")
        ? "code-token-string"
        : token.startsWith("<")
          ? "code-token-tag"
          : /^\d/.test(token)
            ? "code-token-number"
            : "code-token-keyword";

    tokens.push(<span className={className} key={`${index}-${tokenIndex}`}>{token}</span>);
    tokenIndex += 1;
    lastIndex = index + token.length;
  }

  if (lastIndex < code.length) tokens.push(code.slice(lastIndex));
  return tokens;
}

export function CodePanel({ code, language, label }: CodePanelProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "unavailable">("idle");

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("unavailable");
    }
    window.setTimeout(() => setCopyStatus("idle"), 1800);
  }

  return (
    <div className="code-panel">
      <div className="code-panel-header">
        <span>{label}</span>
        <div className="code-panel-actions">
          <span>{language}</span>
          <button
            aria-label={copyStatus === "copied" ? "Copied" : "Copy code"}
            onClick={copyCode}
            type="button"
          >
            {copyStatus === "copied" ? <Check size={14} /> : <Copy size={14} />}
            {copyStatus === "copied" ? "Copied" : copyStatus === "unavailable" ? "Unavailable" : "Copy"}
          </button>
        </div>
      </div>
      <pre aria-label={`${label} source`} tabIndex={0}><code>{highlightCode(code)}</code></pre>
      <span aria-live="polite" className="sr-only">
        {copyStatus === "copied" ? "Code copied to clipboard." : copyStatus === "unavailable" ? "Clipboard access is unavailable." : ""}
      </span>
    </div>
  );
}
