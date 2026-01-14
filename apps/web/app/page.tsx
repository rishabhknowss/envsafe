import { Lock, Github } from "lucide-react";
import { SecretForm } from "@/components/SecretForm";
import { CommandBox } from "@/components/CommandBox";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <Lock className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">envsafe</span>
          </div>
          <a
            href="https://github.com/envsafe/envsafe"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <Github className="h-4 w-4" />
            GitHub
          </a>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-start px-6 py-16">
        <div className="mb-12 w-full max-w-2xl text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Share secrets <span className="text-primary">securely</span>
          </h1>
          <p className="text-lg text-muted">
            Share .env files with end-to-end encryption.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <CommandBox command="npx envsafe share" />
            <CommandBox command="npx envsafe pull [link]" />
          </div>
        </div>

        <SecretForm />
      </main>

      <footer className="border-t border-border py-6">
        <div className="mx-auto max-w-5xl px-6 text-center text-sm text-muted">
          <p>© 2026 envsafe · <a href="https://github.com/envsafe/envsafe#self-hosting" target="_blank" rel="noopener noreferrer" className="hover:text-foreground">Self-host your own</a> · <a href="https://github.com/envsafe/envsafe/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">MIT License</a></p>
        </div>
      </footer>
    </div>
  );
}
