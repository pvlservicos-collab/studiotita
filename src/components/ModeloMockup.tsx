"use client";

import type { CSSProperties, ReactNode } from "react";
import type { Modelo } from "@/lib/modelos-edicao";

/**
 * Mockup animado de cada modelo de edição: um "vídeo" desenhado em CSS que passa
 * pelas cenas (momentos) do modelo, em loop. Sempre escuro, como uma tela de vídeo.
 */

const TEMPO = 1.6; // segundos por cena

/* ---------------------------------------------------------------- peças */

/** boneco: cabeça branca, corpo escuro (o `tom` ficou só por compatibilidade) */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function Pessoa({ className = "", style, tom }: { className?: string; style?: CSSProperties; tom?: string }) {
  return (
    <svg viewBox="0 0 100 120" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id="pessoaCabeca" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e9e6df" />
        </linearGradient>
      </defs>
      <path d="M8 120 C10 92 28 80 50 80 C72 80 90 92 92 120 Z" fill="#2a2d36" />
      <path d="M40 76 L60 76 L57 87 L43 87 Z" fill="#e9e6df" />
      <ellipse cx="50" cy="48" rx="21" ry="25" fill="url(#pessoaCabeca)" />
    </svg>
  );
}

function Legenda({ antes, destaque, depois = "" }: { antes: string; destaque: string; depois?: string }) {
  return (
    <div className="absolute inset-x-0 bottom-[9%] flex justify-center px-3">
      <span className="rounded-md bg-black/55 px-2 py-1 text-center text-[10px] font-bold leading-tight text-white">
        {antes} <span className="rounded bg-gold-400 px-1 text-[#2b2306]">{destaque}</span> {depois}
      </span>
    </div>
  );
}

function Rotulo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`rounded-full bg-black/60 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wider text-gold-300 ring-1 ring-gold-400/40 ${className}`}>
      {children}
    </span>
  );
}

/** fundo de "estúdio" com luz dourada */
function Fundo({ cor = "rgba(212,169,79,0.28)" }: { cor?: string }) {
  return (
    <div
      className="absolute inset-0"
      style={{ background: `radial-gradient(70% 55% at 50% 38%, ${cor}, transparent 70%), linear-gradient(180deg,#17181d,#0d0e11)` }}
    >
      <div className="absolute bottom-[38%] left-[8%] h-[22%] w-[10%] rounded-sm bg-[#ffffff]/[0.04]" />
      <div className="absolute bottom-[38%] right-[10%] h-[30%] w-[12%] rounded-sm bg-[#ffffff]/[0.04]" />
    </div>
  );
}

function Interface({ zoom = false }: { zoom?: boolean }) {
  return (
    <div
      className="absolute inset-[7%] overflow-hidden rounded-lg bg-[#f4f1ea] shadow-2xl transition-transform"
      style={zoom ? { transform: "scale(1.9)", transformOrigin: "72% 62%" } : undefined}
    >
      <div className="flex h-[12%] items-center gap-1 bg-[#e5e0d4] px-2">
        <i className="h-1.5 w-1.5 rounded-full bg-rose-400" />
        <i className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        <i className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        <i className="ml-2 h-1.5 w-1/3 rounded bg-[#ffffff]/80" />
      </div>
      <div className="flex h-[88%]">
        <div className="w-[22%] space-y-1.5 bg-[#ebe6da] p-2">
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className={`block h-1.5 rounded ${i === 1 ? "bg-gold-400" : "bg-[#d6cfbf]"}`} />
          ))}
        </div>
        <div className="relative flex-1 p-2">
          <i className="block h-2 w-1/2 rounded bg-[#cfc7b5]" />
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <i key={i} className="block h-6 rounded bg-[#ffffff] shadow-sm" />
            ))}
          </div>
          <span className="absolute bottom-[18%] right-[14%] rounded bg-gold-500 px-1.5 py-0.5 text-[6px] font-bold text-white">Exportar</span>
        </div>
      </div>
    </div>
  );
}

function Produto({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 80 100" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id="prodA" x1="0" x2="1">
          <stop offset="0" stopColor="#e0c078" />
          <stop offset="1" stopColor="#a87c2c" />
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="94" rx="30" ry="4" fill="black" opacity="0.4" />
      <rect x="22" y="6" width="36" height="10" rx="3" fill="#2a2d36" />
      <path d="M18 18 h44 a6 6 0 0 1 6 6 v62 a6 6 0 0 1 -6 6 h-44 a6 6 0 0 1 -6 -6 v-62 a6 6 0 0 1 6 -6z" fill="url(#prodA)" />
      <rect x="20" y="42" width="40" height="22" rx="3" fill="#fbf7ee" opacity="0.92" />
      <rect x="26" y="48" width="28" height="3" rx="1.5" fill="#a87c2c" />
      <rect x="30" y="55" width="20" height="2" rx="1" fill="#c79a3c" opacity="0.6" />
      <rect x="16" y="22" width="5" height="60" rx="2.5" fill="white" opacity="0.25" />
    </svg>
  );
}

/* ---------------------------------------------------------------- cenas de cada modelo */

const pessoaCheia = "absolute bottom-0 left-1/2 w-[92%] -translate-x-1/2";

function cenas(n: string): ReactNode[] {
  switch (n) {
    case "01":
      return [
        <>
          <Fundo />
          <Pessoa className={pessoaCheia} />
          <Legenda antes="olha o que essa" destaque="edição" depois="fez" />
        </>,
        <>
          <Fundo cor="rgba(212,169,79,0.08)" />
          <div className="absolute inset-x-[6%] top-[10%] h-[52%] overflow-hidden rounded-lg ring-2 ring-gold-400">
            <Interface />
          </div>
          <Rotulo className="absolute left-[9%] top-[12%]">Prova · exemplo real</Rotulo>
          <div className="absolute bottom-[20%] right-[7%] h-[20%] w-[30%] overflow-hidden rounded-lg bg-[#1d1f25] ring-1 ring-white/20">
            <Pessoa className="absolute -bottom-1 left-1/2 w-[110%] -translate-x-1/2" />
          </div>
          <Legenda antes="com" destaque="motion" depois="e lettering" />
        </>,
        <>
          <Fundo cor="rgba(212,169,79,0.08)" />
          <div className="absolute inset-x-[6%] top-[10%] grid h-[60%] grid-rows-2 gap-1.5">
            <div className="relative overflow-hidden rounded-lg bg-[#3a3d45]">
              <Pessoa className="absolute -bottom-2 left-1/2 w-[55%] -translate-x-1/2 opacity-60 grayscale" />
              <Rotulo className="absolute left-1.5 top-1.5">Antes</Rotulo>
            </div>
            <div className="relative overflow-hidden rounded-lg ring-2 ring-gold-400" style={{ background: "radial-gradient(circle at 50% 60%, rgba(212,169,79,.5), #1a1b20)" }}>
              <Pessoa className="absolute -bottom-2 left-1/2 w-[55%] -translate-x-1/2" />
              <Rotulo className="absolute left-1.5 top-1.5">Depois</Rotulo>
            </div>
          </div>
          <Legenda antes="a" destaque="diferença" depois="é clara" />
        </>,
        <>
          <Fundo />
          <Pessoa className={pessoaCheia} />
          <div className="absolute inset-x-0 top-[14%] text-center text-[15px] font-black uppercase leading-none text-white">
            Link na <span className="text-gold-400">bio</span>
          </div>
          <Legenda antes="quer isso no" destaque="seu" depois="vídeo?" />
        </>,
      ];
    case "02":
      return [
        <>
          <Fundo />
          <Pessoa className={pessoaCheia} />
          <div className="absolute inset-x-[8%] top-[9%] rounded-xl bg-[#ffffff] p-2.5 shadow-xl">
            <div className="text-[7px] font-semibold uppercase tracking-wider text-gold-600">Pergunta</div>
            <div className="mt-0.5 text-[11px] font-bold leading-tight text-[#1b1c21]">
              Como eu sei se o meu <span className="text-gold-600">conteúdo</span> está funcionando?
            </div>
          </div>
        </>,
        <>
          <Fundo />
          <Pessoa className="absolute bottom-0 left-1/2 w-[125%] -translate-x-1/2" />
          <Legenda antes="você não mede pela" destaque="curtida" />
        </>,
        <>
          <Fundo />
          <Pessoa className="absolute bottom-0 left-1/2 w-[125%] -translate-x-1/2" />
          <div className="absolute inset-x-0 top-[12%] text-center">
            <div className="inline-block text-[20px] font-black leading-none text-white">
              Pelo resultado.
              <div className="mt-1 h-[3px] rounded-full bg-gold-400" />
            </div>
          </div>
          <Legenda antes="você mede" destaque="pelo resultado" />
        </>,
      ];
    case "03":
      return [
        <>
          <div className="absolute inset-0 bg-[#121317]" />
          <Interface />
          <div className="absolute bottom-[12%] left-[42%] h-3 w-3 rotate-[-20deg] border-l-[6px] border-r-[6px] border-t-[12px] border-l-transparent border-r-transparent border-t-white drop-shadow" />
        </>,
        <>
          <div className="absolute inset-0 bg-[#121317]" />
          <Interface zoom />
          <div className="absolute left-[50%] top-[42%] h-[26%] w-[30%] rounded-xl ring-4 ring-gold-400/80" />
          <Rotulo className="absolute left-[6%] top-[8%]">Clique em Exportar</Rotulo>
        </>,
        <>
          <div className="absolute inset-0 bg-[#121317]" />
          <Interface />
          <div className="absolute bottom-[6%] right-[4%] h-[34%] w-[20%] overflow-hidden rounded-lg bg-[#1d1f25] ring-2 ring-gold-400">
            <Pessoa className="absolute -bottom-1 left-1/2 w-[120%] -translate-x-1/2" />
          </div>
          <Rotulo className="absolute left-[6%] top-[8%]">Passo 2 de 4</Rotulo>
        </>,
      ];
    case "04": {
      const itens = ["Caminho", "Projeto", "Habilidades"];
      const etapa = (k: number) => (
        <>
          <Fundo cor="rgba(212,169,79,0.12)" />
          <div className="absolute inset-x-[8%] top-[7%] text-[8px] text-white/70">O que você precisa ter:</div>
          <div className="absolute inset-x-[8%] top-[12%] space-y-1.5">
            {itens.slice(0, k + 1).map((t, i) => (
              <div
                key={t}
                className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-black uppercase tracking-wide text-white ring-1 ${
                  i === k ? "bg-gold-400/25 ring-gold-400" : "bg-[#ffffff]/5 ring-white/15"
                }`}
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded text-[8px] ${i === k ? "bg-gold-400 text-[#2b2306]" : "bg-[#ffffff]/15"}`}>{i + 1}</span>
                {t}
              </div>
            ))}
          </div>
          <div className="absolute inset-x-[8%] bottom-[5%] h-[36%] overflow-hidden rounded-xl bg-[#1d1f25] ring-1 ring-white/15">
            <Pessoa className="absolute -bottom-2 left-1/2 w-[70%] -translate-x-1/2" />
          </div>
        </>
      );
      return [etapa(0), etapa(1), etapa(2)];
    }
    case "05": {
      const camada = (i: number, ativa: boolean, abre: boolean) => (
        <div
          key={i}
          className={`absolute left-1/2 h-[26%] w-[64%] rounded-lg ring-1 transition-all ${ativa ? "bg-gold-400/40 ring-gold-300" : "bg-[#ffffff]/10 ring-white/25"}`}
          style={{ top: `${(abre ? 18 : 30) + i * (abre ? 15 : 5)}%`, transform: "translateX(-50%) perspective(300px) rotateX(58deg) rotateZ(-30deg)" }}
        />
      );
      return [
        <>
          <Fundo />
          <Pessoa className={pessoaCheia} />
          <Legenda antes="pensa em" destaque="camadas" />
        </>,
        <>
          <Fundo cor="rgba(212,169,79,0.1)" />
          {[0, 1, 2].map((i) => camada(i, i === 2, false))}
          <div className="absolute bottom-[5%] left-[5%] h-[24%] w-[28%] overflow-hidden rounded-lg bg-[#1d1f25] ring-1 ring-white/20">
            <Pessoa className="absolute -bottom-1 left-1/2 w-[110%] -translate-x-1/2" />
          </div>
        </>,
        <>
          <Fundo cor="rgba(212,169,79,0.1)" />
          {[0, 1, 2].map((i) => camada(i, i === 1, true))}
          {["Público", "Oferta", "Conteúdo"].map((t, i) => (
            <div key={t} className="absolute right-[4%]" style={{ top: `${22 + i * 15}%` }}>
              <Rotulo>{t}</Rotulo>
            </div>
          ))}
        </>,
      ];
    }
    case "06":
      return [
        <>
          <Fundo />
          <Pessoa className={pessoaCheia} />
          <div className="absolute inset-x-0 top-[14%] text-center">
            <div className="inline-block text-[22px] font-black uppercase leading-none tracking-tight text-white">
              Economizar
              <div className="mt-1 h-[3px] rounded-full bg-gold-400" />
            </div>
          </div>
          <Legenda antes="pra" destaque="economizar" depois="tempo" />
        </>,
        <>
          <Fundo />
          <Pessoa className={pessoaCheia} />
          <div className="absolute inset-x-0 top-[11%] text-center leading-none">
            <div className="text-[26px] font-black uppercase tracking-tight text-white">Evitar</div>
            <div className="mt-1 text-[10px] font-semibold uppercase text-white/80">tentativas</div>
            <span className="mt-1 inline-block bg-gold-400 px-1.5 py-0.5 text-[11px] font-black uppercase text-[#2b2306]">desnecessárias</span>
          </div>
          <Legenda antes="e" destaque="evitar" depois="retrabalho" />
        </>,
        <>
          <Fundo />
          <Pessoa className="absolute bottom-0 left-1/2 w-[118%] -translate-x-1/2" />
          <Legenda antes="uma ideia" destaque="por vez" />
        </>,
      ];
    case "07":
      return [
        <>
          <Fundo />
          <Pessoa className="absolute bottom-0 left-1/2 w-[48%] -translate-x-1/2" />
          <Rotulo className="absolute left-[4%] top-[8%]">Apresentação</Rotulo>
        </>,
        <>
          <Fundo cor="rgba(212,169,79,0.08)" />
          <div className="absolute left-[4%] top-[10%] h-[80%] w-[62%] overflow-hidden rounded-lg ring-2 ring-gold-400">
            <Interface />
          </div>
          <div className="absolute bottom-[10%] right-[4%] h-[60%] w-[30%] overflow-hidden rounded-lg bg-[#1d1f25] ring-1 ring-white/15">
            <Pessoa className="absolute -bottom-1 left-1/2 w-[120%] -translate-x-1/2" />
          </div>
          <Rotulo className="absolute left-[6%] top-[13%]">Prova · edição real</Rotulo>
        </>,
        <>
          <Fundo />
          <Pessoa className="absolute bottom-0 right-[6%] w-[42%]" />
          <div className="absolute left-[6%] top-1/2 -translate-y-1/2">
            <div className="text-[8px] font-semibold uppercase tracking-[0.2em] text-gold-400">Parte 2</div>
            <div className="text-[18px] font-black leading-none text-white">O método</div>
          </div>
        </>,
        <>
          <Fundo />
          <Pessoa className="absolute bottom-0 left-[6%] w-[40%]" />
          <div className="absolute right-[6%] top-1/2 w-[44%] -translate-y-1/2 rounded-xl bg-[#ffffff]/5 p-2 ring-1 ring-gold-400/50">
            <div className="text-[10px] font-black text-white">Garanta sua vaga</div>
            <div className="btn-gold mt-1.5 rounded-full py-1 text-center text-[8px] font-bold">Quero entrar</div>
          </div>
        </>,
      ];
    case "08":
      return [
        <>
          <Fundo cor="rgba(212,169,79,0.35)" />
          <div className="absolute bottom-[28%] left-0 right-0 h-px bg-[#ffffff]/10" />
          <Produto className="absolute bottom-[22%] left-1/2 w-[46%] -translate-x-1/2" />
          <Rotulo className="absolute left-1/2 top-[10%] -translate-x-1/2">Conjunto</Rotulo>
        </>,
        <>
          <Fundo cor="rgba(212,169,79,0.35)" />
          <Produto className="absolute left-1/2 top-[2%] w-[120%] -translate-x-1/2" />
          <div className="absolute left-[12%] top-[50%] flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-gold-400 ring-4 ring-gold-400/30" />
            <Rotulo>Rótulo original</Rotulo>
          </div>
        </>,
        <>
          <Fundo />
          <Pessoa className="absolute bottom-0 left-[-6%] w-[80%]" />
          <Produto className="absolute bottom-[8%] right-[8%] w-[34%] rotate-[8deg]" />
          <Legenda antes="eu uso" destaque="todo dia" />
        </>,
        <>
          <Fundo cor="rgba(212,169,79,0.35)" />
          <Produto className="absolute bottom-[30%] left-1/2 w-[38%] -translate-x-1/2" />
          <div className="absolute inset-x-0 bottom-[14%] text-center">
            <div className="text-[14px] font-black uppercase text-white">Nome do produto</div>
            <div className="text-[8px] text-gold-300">disponível no link</div>
          </div>
        </>,
      ];
    case "09":
      return [
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#2c2a27,#1a1917)]">
            <div className="absolute bottom-[30%] left-[6%] h-[30%] w-[18%] rounded bg-[#4b4136]" />
            <div className="absolute bottom-[30%] right-[8%] h-[40%] w-[14%] rounded bg-[#3e3a33]" />
          </div>
          <Pessoa className={pessoaCheia} tom="#b9926a" />
          <Rotulo className="absolute left-[6%] top-[6%]">Gravação original</Rotulo>
        </>,
        <>
          <div className="absolute inset-0" style={{ background: "radial-gradient(70% 60% at 50% 40%, rgba(212,169,79,.55), #120f0a 75%)" }} />
          <div className="absolute inset-x-0 top-[22%] text-center leading-none">
            <div className="text-[9px] font-black uppercase tracking-[0.3em] text-white/80">Fontes</div>
            <div className="text-[34px] font-black uppercase tracking-tight text-[#fbf2dc]" style={{ textShadow: "0 4px 20px rgba(0,0,0,.4)" }}>
              Criativas
            </div>
          </div>
          <Pessoa className={pessoaCheia} tom="#b9926a" />
        </>,
        <>
          <div className="absolute inset-0" style={{ background: "radial-gradient(70% 60% at 50% 40%, rgba(212,169,79,.55), #120f0a 75%)" }} />
          <div className="absolute inset-x-0 top-[22%] text-center leading-none">
            <div className="text-[9px] font-black uppercase tracking-[0.3em] text-white/80">Fontes</div>
            <div className="text-[34px] font-black uppercase tracking-tight text-[#fbf2dc]">Criativas</div>
          </div>
          <Pessoa className={pessoaCheia} tom="#b9926a" />
          <div className="absolute bottom-[16%] right-[6%] flex h-[16%] w-[26%] rotate-[6deg] items-center justify-center rounded-lg bg-[#ffffff] text-[18px] font-black text-[#1b1c21] shadow-2xl">
            Aa
          </div>
        </>,
        <>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#2c2a27,#1a1917)]">
            <div className="absolute bottom-[30%] left-[6%] h-[30%] w-[18%] rounded bg-[#4b4136]" />
            <div className="absolute bottom-[30%] right-[8%] h-[40%] w-[14%] rounded bg-[#3e3a33]" />
          </div>
          <Pessoa className={pessoaCheia} tom="#b9926a" />
          <Legenda antes="e as" destaque="fontes" depois="certas" />
        </>,
      ];
    case "10": {
      const quadro = (ativo: "a" | "b") => (
        <>
          <div className="absolute inset-0 bg-[#0f1013]" />
          {(["a", "b"] as const).map((q, i) => (
            <div
              key={q}
              className={`absolute inset-x-[4%] overflow-hidden rounded-lg ${ativo === q ? "ring-2 ring-gold-400" : "opacity-55"}`}
              style={{ top: i === 0 ? "4%" : "50%", height: "44%", background: i === 0 ? "radial-gradient(circle at 50% 70%, #3a2f1c, #16171b)" : "radial-gradient(circle at 50% 70%, #2a2f3a, #16171b)" }}
            >
              <Pessoa className="absolute -bottom-2 left-1/2 w-[52%] -translate-x-1/2" tom={i === 0 ? "#c9a26a" : "#a7845d"} />
              {ativo === q && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />}
            </div>
          ))}
          <Legenda antes={ativo === "a" ? "o segredo é" : "concordo, e"} destaque={ativo === "a" ? "constância" : "paciência"} />
        </>
      );
      return [
        quadro("a"),
        quadro("b"),
        <>
          <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 70%, #3a2f1c, #101114)" }} />
          <Pessoa className="absolute bottom-0 left-1/2 w-[115%] -translate-x-1/2" />
          <div className="absolute inset-x-0 top-[14%] text-center text-[19px] font-black uppercase leading-none text-white">
            Constância <span className="block text-gold-400">vence</span>
          </div>
          <Legenda antes="constância" destaque="vence" depois="talento" />
        </>,
      ];
    }
  }
  return [];
}

/* ---------------------------------------------------------------- moldura */

export default function ModeloMockup({ modelo, grande = false }: { modelo: Modelo; grande?: boolean }) {
  const lista = cenas(modelo.n);
  const total = lista.length * TEMPO;
  const vertical = modelo.formato === "vertical";
  const anim = (i: number): CSSProperties => ({
    animation: `mk-cena-${lista.length} ${total}s ${i * TEMPO}s infinite`,
    opacity: i === 0 ? 1 : 0,
  });

  return (
    <div className="mk relative flex h-full w-full items-center justify-center">
      <div
        className={`relative overflow-hidden bg-black shadow-[0_24px_50px_-12px_rgba(0,0,0,0.55)] ring-1 ring-white/10 ${
          vertical ? "rounded-[22px] border-[5px] border-[#1b1c21]" : "rounded-xl border-[4px] border-[#1b1c21]"
        }`}
        style={vertical ? { height: grande ? 460 : "100%", aspectRatio: "9 / 16" } : { width: grande ? 640 : "94%", aspectRatio: "16 / 9" }}
      >
        {lista.map((c, i) => (
          <div key={i} className="mk-cena absolute inset-0" style={anim(i)}>
            {c}
          </div>
        ))}
        {vertical && <div className="absolute left-1/2 top-1.5 z-10 h-1.5 w-10 -translate-x-1/2 rounded-full bg-black/70" />}
        {/* linha do tempo com os momentos */}
        <div className="absolute inset-x-2 bottom-1.5 z-10 flex gap-1">
          {modelo.momentos.map((m, i) => (
            <div key={m} className="flex-1">
              <div className="h-[3px] overflow-hidden rounded-full bg-[#ffffff]/20">
                <div className="mk-barra h-full bg-gold-400" style={{ animation: `mk-barra-${lista.length} ${total}s ${i * TEMPO}s infinite linear` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
