"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import KairosIcone from "@/components/bilbo/KairosIcone";
import TemaToggle from "@/components/TemaToggle";

const TABS: { href: string; label: string; bilbo?: boolean }[] = [
  { href: "/", label: "Edição" },
  { href: "/kairos", label: "Kairós", bilbo: true },
  { href: "/posts", label: "Posts" },
  { href: "/metricas", label: "Métricas" },
  { href: "/roteiros", label: "Roteiros" },
  { href: "/biblioteca", label: "Biblioteca" },
  { href: "/concorrencia", label: "Concorrência" },
];

export default function TopNav() {
  const pathname = usePathname();
  // bolinha do Bilbo: posts que performaram e o Augusto ainda não viu
  const [unseen, setUnseen] = useState(0);
  useEffect(() => {
    fetch("/api/bilbo/unseen").then((r) => r.json()).then((d) => setUnseen(d.unseen ?? 0)).catch(() => {});
  }, [pathname]);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="glass-strong sticky top-4 z-20 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-4 shadow-glass">
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Logo" width={36} height={36} className="h-9 w-9 rounded-xl shadow-goldGlow" />
        <div>
          <div className="text-sm font-semibold tracking-tight text-ink-900">Videoteca IG</div>
          <div className="text-[11px] text-ink-400">biblioteca de edição</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <nav className="flex flex-wrap items-center gap-1 rounded-full bg-white/60 p-1">
          {TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                isActive(tab.href) ? "btn-gold" : "text-ink-500 hover:bg-white hover:text-ink-800"
              }`}
            >
              {tab.bilbo ? (
                <span className="relative inline-flex items-center gap-1.5">
                  <span className="relative inline-flex leading-none">
                    <KairosIcone size={20} />
                    {unseen > 0 && !isActive(tab.href) && (
                      <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">{unseen}</span>
                    )}
                  </span>
                  {tab.label}
                </span>
              ) : (
                tab.label
              )}
            </Link>
          ))}
        </nav>
        <TemaToggle />
      </div>
    </header>
  );
}
