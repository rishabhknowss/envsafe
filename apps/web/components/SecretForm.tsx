"use client";

import { useState } from "react";
import { Lock, Copy, Check, Loader2 } from "lucide-react";
import { encrypt, generateKey, createShareableUrl } from "@/lib/crypto";
import { cn } from "@/lib/utils";
import type { ExpirationOption, CreateSecretResponse } from "@envsafe/shared";

type OptionType = "viewonce" | ExpirationOption;

export function SecretForm() {
  const [content, setContent] = useState("");
  const [selected, setSelected] = useState<OptionType>("24h");
  const [isLoading, setIsLoading] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsLoading(true);
    setError(null);

    const isViewOnce = selected === "viewonce";
    const expiresIn: ExpirationOption = isViewOnce ? "24h" : selected;

    try {
      const key = await generateKey();
      const { encryptedData, iv } = await encrypt(content, key);

      const response = await fetch("/api/secrets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          encryptedData,
          iv,
          expiresIn,
          maxViews: isViewOnce ? 1 : null,
          passwordHash: null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create secret");
      }

      const data: CreateSecretResponse = await response.json();
      const url = createShareableUrl(data.id, key);
      setShareUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => {
    setContent("");
    setShareUrl(null);
    setError(null);
  };

  if (shareUrl) {
    return (
      <div className="w-full max-w-2xl space-y-6">
        <div className="rounded-lg border border-border bg-accent/50 p-6">
          <div className="mb-4 flex items-center gap-2 text-primary">
            <Lock className="h-5 w-5" />
            <span className="font-medium">Secret created successfully</span>
          </div>
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="w-full flex-1 rounded-md border border-border bg-background px-3 py-2 font-mono text-sm"
              />
              <button
                onClick={copyToClipboard}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-inner transition-colors hover:bg-primary/90 sm:w-auto"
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
            <p className="text-sm text-muted">
              This link contains the encryption key. Anyone with this link can view the secret.
            </p>
          </div>
        </div>
        <button
          onClick={reset}
          className="w-full cursor-pointer rounded-md border border-border bg-accent px-4 py-2 text-sm font-medium shadow-inner transition-colors hover:bg-accent/80"
        >
          Create another secret
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl space-y-6">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Paste your .env or secret content here..."
        className="h-56 w-full resize-none rounded-lg border border-border bg-accent/30 px-4 py-3 font-mono text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      />

      <div className="grid grid-cols-4 gap-2">
        {(["viewonce", "1h", "24h", "never"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setSelected(option)}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-2 text-sm shadow-inner transition-colors",
              selected === option
                ? "border-primary bg-primary/10 text-primary"
                : "border-border hover:border-muted-foreground"
            )}
          >
            {option === "viewonce" ? "view once" : option === "never" ? "no expiry" : option}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-md border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!content.trim() || isLoading}
        className="w-full cursor-pointer rounded-md bg-primary px-4 py-3 font-medium text-primary-foreground shadow-inner transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Encrypting...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Lock className="h-4 w-4" />
            Create secure link
          </span>
        )}
      </button>
    </form>
  );
}
