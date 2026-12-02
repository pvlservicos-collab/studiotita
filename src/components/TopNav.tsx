"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import KairosIcone from "@/components/bilbo/KairosIcone";
import TemaToggle from "@/components/TemaToggle";

/*
 * Mesmo menu do App do Aluno (app-alunos/src/components/TopNav.tsx), com as mesmas abas.
 * Edição, Roteiros e Concorrência saíram do menu (pedido do dono em 02/12); as telas seguem em /edicao, /roteiros e /concorrencia.
 * curto = nome no celular, pra caber tudo numa linha.
 */
const ABAS: { href: string; label: string; curto?: string; kairos?: boolean }[] = [
  { href: "/", label: "Minhas métricas", curto: "Métricas" },
  { href: "/kairos", label: "Kairós", kairos: true },
  { href: "/biblioteca", label: "Biblioteca" },
  { href: "/conector", label: "Conector Claude", curto: "Claude" },
];

export default function TopNav() {
  const pathname = usePathname();
  // bolinha do Kairós: posts que performaram e o Augusto ainda não viu
  const [unseen, setUnseen] = useState(0);
  useEffect(() => {
    fetch("/api/bilbo/unseen").then((r) => r.json()).then((d) => setUnseen(d.unseen ?? 0)).catch(() => {});
  }, [pathname]);
  // leu o aviso do Kairós no canto: some a bolinha do menu também
  useEffect(() => {
    const zerar = () => setUnseen(0);
    window.addEventListener("kairos:visto", zerar);
    return () => window.removeEventListener("kairos:visto", zerar);
  }, []);
  const ativa = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // no celular as abas rolam pro lado: deixa a aba aberta à vista
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    const aba = nav?.querySelector<HTMLElement>("[data-ativa]");
    if (!nav || !aba || nav.scrollWidth <= nav.clientWidth) return;
    const fora = aba.offsetLeft < nav.scrollLeft || aba.offsetLeft + aba.offsetWidth > nav.scrollLeft + nav.clientWidth;
    if (fora) nav.scrollLeft = aba.offsetLeft - (nav.clientWidth - aba.offsetWidth) / 2;
  }, [pathname]);

  return (
    // celular: logo e tema numa linha, abas embaixo rolando pro lado; só gruda no topo do tablet pra cima
    <header className="glass-strong z-20 flex flex-wrap items-center justify-between gap-x-3 gap-y-3 rounded-2xl px-3 py-3 shadow-glass sm:sticky sm:top-4 sm:gap-4 sm:px-5 sm:py-4">
      <div className="flex min-w-0 items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Ascensão Titã" width={36} height={36} className="h-9 w-9 shrink-0 rounded-xl shadow-goldGlow" />
        <div className="hidden min-w-0 min-[350px]:block">
          <div className="truncate text-sm font-semibold tracking-tight text-ink-900">Ascensão Titã</div>
          <div className="text-[11px] text-ink-400">Studio</div>
        </div>
      </div>

      <nav
        ref={navRef}
        className="sem-scrollbar order-last flex w-full items-center gap-1 overflow-x-auto rounded-full bg-white/60 p-1 lg:order-none lg:w-auto lg:flex-wrap lg:overflow-visible"
      >
        {ABAS.map((aba) => (
          <Link
            key={aba.href}
            href={aba.href}
            data-ativa={ativa(aba.href) || undefined}
            className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition sm:px-4 sm:text-sm ${
              ativa(aba.href) ? "btn-gold" : "text-ink-500 hover:bg-white hover:text-ink-800"
            }`}
          >
            {aba.kairos ? (
              <span className="relative inline-flex items-center gap-1.5">
                <span className="relative inline-flex leading-none">
                  <KairosIcone size={20} />
                  {unseen > 0 && !ativa(aba.href) && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                      {unseen}
                    </span>
                  )}
                </span>
                <Rotulo aba={aba} />
              </span>
            ) : (
              <Rotulo aba={aba} />
            )}
          </Link>
        ))}
      </nav>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <TemaToggle />
      </div>
    </header>
  );
}

function Rotulo({ aba }: { aba: { label: string; curto?: string } }) {
  if (!aba.curto) return <>{aba.label}</>;
  return (
    <>
      <span className="sm:hidden">{aba.curto}</span>
      <span className="hidden sm:inline">{aba.label}</span>
    </>
  );
}
