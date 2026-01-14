import { Lock } from "lucide-react";
import { SecretView } from "@/components/SecretView";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function SecretPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <a href="/" className="flex items-center gap-2">
            <Lock className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">envsafe</span>
          </a>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 py-12">
        <SecretView id={id} />
      </main>

      <footer className="border-t border-border py-6">
        <div className="mx-auto max-w-5xl px-4 text-center text-sm text-muted">
          <a href="/" className="text-primary hover:underline">
            Create your own secure link
          </a>
        </div>
      </footer>
    </div>
  );
}
