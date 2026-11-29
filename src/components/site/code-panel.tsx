"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

interface CodePanelProps {
  code: string;
  language: string;
  label: string;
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
      <pre><code>{code}</code></pre>
    </div>
  );
}
