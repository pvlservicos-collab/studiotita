"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * A bolinha do Kairós no canto de baixo da tela. Aparece quando algum vídeo dos
 * concorrentes estourou desde a última visita ao Kairós; clicando, abre o popup
 * com os 5 vídeos que mais passaram do normal na semana. Leu (fechou o popup ou
 * foi pro Kairós), a bolinha some até aparecer novidade de novo. A aba Kairós
 * continua no menu para quando o aluno quiser.
 */

type Viralizado = {
  id: string;
  username: string;
  foto: string | null;
  caption: string | null;
  permalink: string | null;
  posted_at: string | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  thumb: string | null;
  vezes_o_normal: number;
  novo: boolean;
};

const nf = (n: number | null | undefined) =>
  n == null ? "—" : new Intl.NumberFormat("pt-BR", { notation: n >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
const vezes = (n: number) => `${n.toFixed(1).replace(".", ",")}×`;
const ha = (d: string | null) => {
  if (!d) return "";
  const h = Math.round((Date.now() - new Date(d).getTime()) / 3_600_000);
  if (h < 1) return "agora";
  return h < 24 ? `há ${h}h` : `há ${Math.round(h / 24)} d`;
};

export default function KairosAviso() {
  const pathname = usePathname();
  const [novidades, setNovidades] = useState(0);
  const [top, setTop] = useState<Viralizado[]>([]);
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const naAbaDoKairos = pathname.startsWith("/kairos");

  useEffect(() => {
    if (naAbaDoKairos) return; // lá a página já mostra tudo e marca como visto
    let vivo = true;
    fetch("/api/kairos?so=aviso")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!vivo || !d) return;
        setNovidades(d.novidades ?? 0);
        setTop(d.top ?? []);
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [pathname, naAbaDoKairos]);

  /** Leu: grava no servidor e some com as duas bolinhas. */
  function lido() {
    fetch("/api/kairos/visto", { method: "POST" }).catch(() => {});
    window.dispatchEvent(new Event("kairos:visto"));
    setAberto(false);
    setNovidades(0);
    setTop([]);
  }

  // clicar fora ou apertar Esc fecha o popup = leu
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) lido();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && lido();
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]); // eslint-disable-line react-hooks/exhaustive-deps

  if (naAbaDoKairos || novidades <= 0 || !top.length) return null;

  return (
    <div ref={caixa} className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {aberto && (
        <div
          role="dialog"
          aria-label="Kairós: viralizados da semana"
          className="glass-strong absolute bottom-[4.75rem] right-0 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl shadow-glass"
        >
          <div className="flex items-start gap-3 border-b border-ink-100 px-4 py-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/kairos-rosto.webp" alt="" className="h-10 w-10 shrink-0 rounded-full bg-[#1a140c] object-cover ring-2 ring-gold-300/70" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-ink-900">Kairós</div>
              <div className="text-xs leading-snug text-ink-500">
                {novidades === 1 ? "1 vídeo novo estourou" : `${novidades} vídeos novos estouraram`} nos seus concorrentes. Os 5 que mais
                passaram do normal na semana:
              </div>
            </div>
            <button onClick={lido} className="-mr-1 -mt-1 px-1 text-lg leading-none text-ink-400 hover:text-ink-700" aria-label="Fechar">
              ×
            </button>
          </div>

          <ol className="max-h-[min(420px,60vh)] divide-y divide-ink-100 overflow-y-auto">
            {top.map((v, i) => (
              <li key={v.id}>
                <a
                  href={v.permalink ?? `https://www.instagram.com/${v.username}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-gold-50"
                >
                  <span className="w-3 shrink-0 text-center text-xs font-semibold text-ink-400">{i + 1}</span>
                  <div className="h-14 w-10 shrink-0 overflow-hidden rounded-md bg-ink-100">
                    {v.thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={v.thumb} alt="" referrerPolicy="no-referrer" loading="lazy" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-semibold text-ink-800">@{v.username}</span>
                      {v.novo && <span className="shrink-0 rounded-full bg-rose-500 px-1.5 py-px text-[9px] font-bold uppercase text-white">novo</span>}
                      <span className="ml-auto shrink-0 text-[10px] text-ink-400">{ha(v.posted_at)}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-ink-500">{v.caption || "sem legenda"}</div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-ink-500">
                      <span className="rounded-full bg-gold-100 px-1.5 py-px font-semibold text-gold-700">{vezes(v.vezes_o_normal)} o normal</span>
                      <span>{nf(v.views)} views</span>
                      <span>{nf(v.likes)} curtidas</span>
                    </div>
                  </div>
                </a>
              </li>
            ))}
          </ol>

          <div className="flex gap-2 border-t border-ink-100 px-4 py-3">
            <button onClick={lido} className="flex-1 rounded-xl py-2 text-xs font-semibold text-ink-600 ring-1 ring-ink-200 hover:bg-white/70">
              Entendi
            </button>
            <Link href="/kairos" onClick={lido} className="btn-gold flex-1 rounded-xl py-2 text-center text-xs font-semibold">
              Ver tudo no Kairós
            </Link>
          </div>
        </div>
      )}

      <button
        onClick={() => (aberto ? lido() : setAberto(true))}
        className="relative block h-14 w-14 rounded-full shadow-goldGlow transition hover:scale-105 sm:h-16 sm:w-16"
        aria-label={`Kairós: ${novidades} ${novidades === 1 ? "vídeo novo estourou" : "vídeos novos estouraram"} nos concorrentes`}
        aria-expanded={aberto}
      >
        {!aberto && <span className="absolute inset-0 motion-safe:animate-ping rounded-full bg-gold-400/40" aria-hidden />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/kairos-rosto.webp" alt="" className="relative h-full w-full rounded-full bg-[#1a140c] object-cover ring-2 ring-gold-300" />
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
          {novidades}
        </span>
      </button>
    </div>
  );
}
