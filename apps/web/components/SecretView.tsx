"use client";

import { useState, useEffect } from "react";
import { Lock, Copy, Check, AlertTriangle, Clock, Eye } from "lucide-react";
import { decrypt } from "@/lib/crypto";
import type { GetSecretResponse } from "@envsafe/shared";

interface SecretViewProps {
  id: string;
}

interface SecretMetadata {
  viewCount: number;
  maxViews: number | null;
  expiresAt: number;
}

type ViewStatus = "loading" | "decrypting" | "success" | "error";

export function SecretView({ id }: SecretViewProps) {
  const [status, setStatus] = useState<ViewStatus>("loading");
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [metadata, setMetadata] = useState<SecretMetadata | null>(null);

  useEffect(() => {
    const fetchAndDecrypt = async () => {
      const key = window.location.hash.slice(1);
      if (!key) {
        setError("No decryption key found in URL");
        setStatus("error");
        return;
      }

      try {
        const response = await fetch(`/api/secrets/${id}`);

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to fetch secret");
        }

        const data: GetSecretResponse = await response.json();
        setMetadata({
          viewCount: data.viewCount,
          maxViews: data.maxViews,
          expiresAt: data.expiresAt,
        });

        setStatus("decrypting");
        const decrypted = await decrypt(data.encryptedData, data.iv, key);
        setContent(decrypted);
        setStatus("success");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to decrypt secret");
        setStatus("error");
      }
    };

    fetchAndDecrypt();
  }, [id]);

  const copyToClipboard = async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatExpiry = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  if (status === "loading" || status === "decrypting") {
    return (
      <div className="w-full max-w-2xl">
        <div className="rounded-lg border border-border bg-accent/50 p-8">
          <div className="flex flex-col items-center gap-4">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p className="text-muted">
              {status === "loading" ? "Fetching secret..." : "Decrypting..."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="w-full max-w-2xl">
        <div className="rounded-lg border border-destructive bg-destructive/10 p-8">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive" />
            <div>
              <h2 className="text-lg font-medium text-destructive">Unable to view secret</h2>
              <p className="mt-1 text-sm text-muted">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-primary">
          <Lock className="h-5 w-5" />
          <span className="font-medium">Decrypted secret</span>
        </div>
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className="rounded-lg border border-border bg-accent/30">
        <pre className="max-h-96 overflow-auto p-4 font-mono text-sm">{content}</pre>
      </div>

      {metadata && (
        <div className="flex flex-wrap gap-4 text-sm text-muted">
          <div className="flex items-center gap-1">
            <Eye className="h-4 w-4" />
            <span>
              View {metadata.viewCount}
              {metadata.maxViews && ` of ${metadata.maxViews}`}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>Expires {formatExpiry(metadata.expiresAt)}</span>
          </div>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        This secret was decrypted locally in your browser. The server never saw the plaintext.
      </p>
    </div>
  );
}
