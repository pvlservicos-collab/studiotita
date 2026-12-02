import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import TopNav from "@/components/TopNav";
import KairosAviso from "@/components/KairosAviso";
import { SCRIPT_TEMA } from "@/components/TemaToggle";
import { LEGAL, LEGAL_LINKS } from "@/lib/legal";
import { googleFontsHref } from "@/lib/video/fonts";

export const metadata: Metadata = {
  title: "Ascensão Titã — Studio",
  description: "Kairós, posts e métricas do Instagram do Titã.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* tema escolhido no sol/lua (sem escolha: escuro), aplicado antes de pintar */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
        {/* fontes usadas nos vídeos (legendas e textos na tela) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={googleFontsHref()} />
      </head>
      <body className="font-sans antialiased">
        <div className="mx-auto flex min-h-screen max-w-[1400px] flex-col px-4 pb-16 pt-6 sm:px-8">
          <TopNav />
          <main className="mt-6 flex-1">{children}</main>
          <footer className="mt-12 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-ink-400">
            <span>© {new Date().getFullYear()} {LEGAL.appName}</span>
            {LEGAL_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-ink-600 hover:underline">
                {link.label}
              </Link>
            ))}
          </footer>
        </div>
        {/* bolinha do Kairós no canto quando um vídeo dos concorrentes estoura (igual ao App do Aluno) */}
        <KairosAviso />
      </body>
    </html>
  );
}
