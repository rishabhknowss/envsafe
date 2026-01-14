"use client";

import { Copy, Check } from "lucide-react";
import { useState } from "react";

interface CommandBoxProps {
  command: string;
}

export function CommandBox({ command }: CommandBoxProps) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex items-center gap-2 rounded-md border border-border bg-accent/50 px-3 py-1.5">
      <code className="font-mono text-xs">{command}</code>
      <button
        onClick={copy}
        className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
      >
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      </button>
    </div>
  );
}
