import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "炎上中",
  description: "ニュースとXの論点を静かに整理して読むディベートメディア",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
