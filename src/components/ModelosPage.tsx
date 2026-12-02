"use client";

import { useEffect, useMemo, useState } from "react";
import { GlassCard } from "@/components/ui";
import ModeloMockup from "@/components/ModeloMockup";
import { CATEGORIAS, MODELOS, type Categoria, type Modelo } from "@/lib/modelos-edicao";

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // http sem permissão de clipboard: plano B com textarea
    const t = document.createElement("textarea");
    t.value = texto;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

function BotaoCopiar({ modelo, className = "" }: { modelo: Modelo; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        if (await copiar(modelo.prompt)) {
          setOk(true);
          setTimeout(() => setOk(false), 2200);
        }
      }}
      className={`btn-gold rounded-full py-2.5 text-sm font-semibold ${className}`}
    >
      {ok ? "✓ Prompt copiado" : "Copiar prompt"}
    </button>
  );
}

/** o prompt com os [CAMPOS] que o aluno troca em destaque */
function PromptComCampos({ texto }: { texto: string }) {
  return (
    <div className="space-y-3 text-[13px] leading-relaxed text-ink-700">
      {texto.split("\n\n").map((par, i) => (
        <p key={i}>
          {par.split(/(\[[^\]]+\])/g).map((pedaco, j) =>
            pedaco.startsWith("[") ? (
              <mark key={j} className="rounded bg-gold-100 px-1 font-semibold text-gold-800">
                {pedaco}
              </mark>
            ) : (
              <span key={j}>{pedaco}</span>
            ),
          )}
        </p>
      ))}
    </div>
  );
}

/**
 * Modelos de edição: um card por formato, com o mockup animado do layout e o
 * botão de copiar o prompt pro aluno colar no chat dele junto com o vídeo.
 */
export default function ModelosPage() {
  const [filtro, setFiltro] = useState<Categoria | "todos">("todos");
  const [aberto, setAberto] = useState<Modelo | null>(null);
  const lista = useMemo(() => (filtro === "todos" ? MODELOS : MODELOS.filter((m) => m.categoria === filtro)), [filtro]);

  return (
    <div className="space-y-8">
      {/* topo */}
      <section className="grid items-center gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Biblioteca de edição · {MODELOS.length} modelos</div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
            Escolha o formato. <span className="gold-gradient-text">Copie o prompt.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-500">
            Cada modelo é um jeito de editar o seu vídeo. Veja como fica, copie o prompt, cole no chat do seu Claude junto com o seu vídeo e troque os
            campos em <mark className="rounded bg-gold-100 px-1 font-semibold text-gold-800">[DESTAQUE]</mark> pelos seus arquivos.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["1", "Escolha", "o formato que combina com o que o seu vídeo precisa mostrar"],
            ["2", "Copie", "o prompt do modelo com um clique"],
            ["3", "Cole", "no chat com o seu vídeo e troque os [CAMPOS]"],
          ].map(([n, t, d]) => (
            <GlassCard key={n} className="p-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold-400 text-sm font-bold text-[#2b2306]">{n}</div>
              <div className="mt-2 text-sm font-semibold text-ink-900">{t}</div>
              <div className="mt-0.5 text-[11px] leading-snug text-ink-500">{d}</div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* skills */}
      <GlassCard className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-semibold text-ink-900">Primeira vez? Instale as 7 skills de edição no seu Claude</div>
          <div className="text-xs text-ink-500">
            Os prompts chamam as skills pelo nome (cp-direcao-de-edicao, cp-apresentador-em-cena…). Baixe o ZIP, arraste a pasta pro Claude Code e peça
            pra ele instalar.
          </div>
        </div>
        <a href="/arquivos/skills-edicao.zip" download className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-ink-800 ring-1 ring-gold-300 hover:bg-white">
          Baixar skills ↓
        </a>
      </GlassCard>

      {/* filtros */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIAS.map((c) => (
          <button
            key={c.id}
            onClick={() => setFiltro(c.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              filtro === c.id ? "btn-gold" : "bg-white/60 text-ink-500 ring-1 ring-ink-200 hover:bg-white hover:text-ink-800"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {lista.map((m) => (
          <GlassCard key={m.n} className="flex flex-col overflow-hidden p-0 transition hover:-translate-y-0.5 hover:shadow-goldGlow">
            <button
              onClick={() => setAberto(m)}
              aria-label={`Ver o modelo ${m.titulo}`}
              className="relative block h-[380px] w-full overflow-hidden p-5"
              style={{ background: "radial-gradient(60% 50% at 50% 45%, rgba(212,169,79,0.22), transparent 70%), linear-gradient(180deg,#16171c,#0c0d10)" }}
            >
              <ModeloMockup modelo={m} />
              <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-300 ring-1 ring-gold-400/30">
                Modelo {m.n}
              </span>
            </button>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex flex-wrap gap-1.5 text-[10px] font-medium text-ink-500">
                <span className="rounded-full bg-ink-100 px-2 py-0.5">{m.formatoTexto}</span>
                <span className="rounded-full bg-ink-100 px-2 py-0.5">{m.duracao}</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink-900">{m.titulo}</h3>
              <p className="mt-1 text-sm text-ink-500">{m.resumo}</p>
              <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Você vai precisar</div>
              <ul className="mt-1 flex-1 space-y-0.5 text-xs text-ink-600">
                {m.precisa.map((p) => (
                  <li key={p} className="flex gap-1.5">
                    <span className="text-gold-500">●</span>
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
                <BotaoCopiar modelo={m} />
                <button onClick={() => setAberto(m)} className="rounded-full px-4 text-sm font-medium text-ink-600 ring-1 ring-ink-200 hover:bg-white">
                  Ver prompt
                </button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      {aberto && <Detalhe modelo={aberto} onFechar={() => setAberto(null)} />}
    </div>
  );
}

function Detalhe({ modelo: m, onFechar }: { modelo: Modelo; onFechar: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [onFechar]);

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink-900/30 backdrop-blur-sm" onClick={onFechar}>
      <div className="flex h-full w-full max-w-5xl flex-col overflow-y-auto bg-[#fbfaf7] shadow-2xl lg:flex-row" onClick={(e) => e.stopPropagation()}>
        <div
          className="flex shrink-0 items-center justify-center p-6 lg:sticky lg:top-0 lg:h-full lg:w-[44%]"
          style={{ background: "radial-gradient(60% 50% at 50% 45%, rgba(212,169,79,0.25), transparent 70%), linear-gradient(180deg,#16171c,#0c0d10)" }}
        >
          <div className={m.formato === "vertical" ? "h-[460px]" : "w-full"}>
            <ModeloMockup modelo={m} grande={m.formato === "vertical"} />
          </div>
        </div>
        <div className="flex-1 p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">Modelo {m.n}</div>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">{m.titulo}</h2>
            </div>
            <button onClick={onFechar} className="rounded-full bg-ink-100 px-3 py-1.5 text-sm" aria-label="Fechar">
              ✕
            </button>
          </div>
          <p className="mt-2 text-sm text-ink-500">{m.quando}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {m.momentos.map((mo, i) => (
              <span key={mo} className="rounded-full bg-gold-50 px-2.5 py-1 text-xs font-medium text-gold-800 ring-1 ring-gold-200">
                {i + 1}. {mo}
              </span>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-white/70 p-3 ring-1 ring-ink-100">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Precisa ter</div>
              <ul className="mt-1 space-y-0.5 text-xs text-ink-700">{m.precisa.map((p) => <li key={p}>● {p}</li>)}</ul>
            </div>
            <div className="rounded-xl bg-white/70 p-3 ring-1 ring-ink-100">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">Opcional</div>
              <ul className="mt-1 space-y-0.5 text-xs text-ink-700">{m.opcional.map((p) => <li key={p}>○ {p}</li>)}</ul>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-ink-900">O prompt</div>
            <BotaoCopiar modelo={m} className="px-6" />
          </div>
          <div className="mt-3 rounded-2xl bg-white/80 p-4 ring-1 ring-gold-200">
            <PromptComCampos texto={m.prompt} />
          </div>
          <p className="mt-3 text-[11px] text-ink-400">Troque cada campo em destaque pelo nome do seu arquivo ou pela sua informação antes de enviar.</p>
        </div>
      </div>
    </div>
  );
}
