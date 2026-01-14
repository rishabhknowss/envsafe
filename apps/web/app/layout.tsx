import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "envsafe - Secure Environment Variable Sharing",
  description:
    "Share environment variables securely with zero-knowledge encryption. Your secrets never touch our servers.",
  keywords: ["env", "environment variables", "secrets", "secure", "encryption"],
  openGraph: {
    title: "envsafe - Secure Environment Variable Sharing",
    description: "Share environment variables securely with zero-knowledge encryption.",
    url: "https://envsafe.space",
    siteName: "envsafe",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
