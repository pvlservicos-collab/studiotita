"use client";

/**
 * Kairós do Studio: a mesma tela do App do Aluno (app-alunos/src/components/KairosPage.tsx),
 * com o que só o Augusto tem: "Pegar roteiro" em cada vídeo e a aba Roteiros salvos.
 */

import { useCallback, useEffect, useState } from "react";
import { GlassCard, EmptyState, ProgressBar } from "@/components/ui";

type Video = {
  id: string;
  caption: string | null;
  permalink: string | null;
  posted_at: string | null;
  views: number | null;
  likes: number | null;
  comments: number | null;
  thumb: string | null;
};
type Melhor = Video & {
  vezes_o_normal: number | null;
  estourou: boolean;
  saved_at: string | null;
  analysis_status: string | null;
};
type Salvo = Video & {
  video_id: string;
  username: string | null;
  score: number | null;
  saved_at: string;
  analysis_status: string | null;
  analysis_error: string | null;
  hook: string | null;
  structure: string | null;
};
type Aba = "vigia" | "salvos";
type Destaque = Melhor & { username: string };
type Concorrente = {
  id: string;
  username: string;
  name: string | null;
  followers_count: number | null;
  media_count: number | null;
  profile_picture_url: string | null;
  last_synced_at: string | null;
  ultimo_erro: string | null;
};
type Card = {
  concorrente: Concorrente;
  views_tipicas: number | null;
  recentes: Video[];
  melhores: Melhor[];
};
type Dados = {
  dias: number;
  fator_viral: number;
  max_concorrentes: number;
  ultima_varredura: string | null;
  destaques: Destaque[];
  cards: Card[];
  tem_instagram: boolean;
};

const PERIODOS = [
  { dias: 7, label: "Semana" },
  { dias: 14, label: "14 dias" },
  { dias: 30, label: "30 dias" },
];

const nf = (n: number | null | undefined) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("pt-BR", {
        notation: n >= 10000 ? "compact" : "standard",
        maximumFractionDigits: 1,
      }).format(n);
const vezes = (n: number | null) =>
  n == null ? null : `${n.toFixed(1).replace(".", ",")}×`;
const ha = (d: string | null) => {
  if (!d) return "";
  const min = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  if (min < 60) return `há ${Math.max(min, 1)} min`;
  const h = Math.round(min / 60);
  return h < 24 ? `há ${h}h` : `há ${Math.round(h / 24)} dias`;
};

export default function KairosPage() {
  const [dias, setDias] = useState(7);
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  const [entrada, setEntrada] = useState("");
  const [adicionando, setAdicionando] = useState(false);
  const [aba, setAba] = useState<Aba>("vigia");
  const [salvos, setSalvos] = useState<Salvo[] | null>(null);
  const [pegando, setPegando] = useState<Record<string, boolean>>({});

  const carregarSalvos = useCallback(async () => {
    const r = await fetch("/api/bilbo/roteiros");
    const d = await r.json().catch(() => ({}));
    if (r.ok) setSalvos(d.scripts ?? []);
  }, []);

  useEffect(() => {
    if (window.location.hash === "#salvos") setAba("salvos");
    carregarSalvos();
  }, [carregarSalvos]);

  // enquanto algum roteiro está sendo extraído, atualiza sozinho
  useEffect(() => {
    if (
      !salvos?.some(
        (x) =>
          x.analysis_status === "pending" || x.analysis_status === "processing",
      )
    )
      return;
    const t = setInterval(carregarSalvos, 8000);
    return () => clearInterval(t);
  }, [salvos, carregarSalvos]);

  function trocarAba(a: Aba) {
    setAba(a);
    history.replaceState(
      null,
      "",
      a === "salvos" ? "#salvos" : window.location.pathname,
    );
  }

  /** "Pegar roteiro": o Gemini lê o vídeo frame a frame e o roteiro fica em Roteiros salvos. */
  async function pegar(videoId: string) {
    setPegando((p) => ({ ...p, [videoId]: true }));
    try {
      const r = await fetch("/api/bilbo/roteiro", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ video_id: videoId }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      await Promise.all([carregar(), carregarSalvos()]);
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setPegando((p) => ({ ...p, [videoId]: false }));
    }
  }

  const carregar = useCallback(async () => {
    try {
      const r = await fetch(`/api/kairos?dias=${dias}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setDados(d);
      setErro(null);
    } catch (e) {
      setErro((e as Error).message);
    }
  }, [dias]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // abriu o Kairós = viu as novidades (some a bolinha do menu)
  useEffect(() => {
    fetch("/api/kairos/visto", { method: "POST" }).catch(() => {});
  }, []);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!entrada.trim()) return;
    setAdicionando(true);
    setAviso(null);
    try {
      const r = await fetch("/api/kairos/concorrentes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: entrada }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      const falhas = (
        d.resultado as { username: string; ok: boolean; erro?: string }[]
      ).filter((x) => !x.ok);
      if (falhas.length)
        setAviso(falhas.map((f) => `@${f.username}: ${f.erro}`).join("\n"));
      setEntrada("");
      await carregar();
    } catch (e) {
      setAviso((e as Error).message);
    } finally {
      setAdicionando(false);
    }
  }

  async function remover(c: Concorrente) {
    if (!confirm(`Parar de vigiar @${c.username}?`)) return;
    await fetch(`/api/kairos/concorrentes?id=${c.id}`, { method: "DELETE" });
    await carregar();
  }

  async function atualizarAgora() {
    setAtualizando(true);
    setAviso(null);
    try {
      const r = await fetch("/api/kairos/varrer", { method: "POST" });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      const falhas = (
        d.relatorio as { username: string; ok: boolean; erro?: string }[]
      ).filter((x) => !x.ok);
      if (falhas.length)
        setAviso(falhas.map((f) => `@${f.username}: ${f.erro}`).join("\n"));
      await carregar();
    } catch (e) {
      setAviso((e as Error).message);
    } finally {
      setAtualizando(false);
    }
  }

  const concorrentes = dados?.cards.map((c) => c.concorrente) ?? [];
  const periodo =
    PERIODOS.find((p) => p.dias === dias)?.label.toLowerCase() ??
    `${dias} dias`;

  return (
    <div className="space-y-6">
      {/* faixa do Kairós: a foto dele (quadrada) ao lado do título */}
      <section className="relative overflow-hidden rounded-2xl bg-[#070605] shadow-glass ring-1 ring-gold-300/30">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(520px_240px_at_10%_30%,rgba(214,150,40,0.22),transparent_70%)]" />
        <div className="relative flex flex-wrap items-center justify-between gap-5 p-5 sm:gap-6 sm:p-6 md:p-8">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/kairos-busto.webp"
              alt="Kairós"
              width={136}
              height={136}
              className="h-20 w-20 shrink-0 rounded-xl object-cover ring-1 ring-[#e0b25a]/50 shadow-[0_0_36px_rgba(224,178,90,0.3)] sm:h-28 sm:w-28 md:h-[136px] md:w-[136px]"
            />
            <div className="min-w-0">
              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e0b25a] sm:text-xs">
                Vigia de concorrentes
              </div>
              <h1 className="mt-0.5 text-3xl font-semibold tracking-tight text-white sm:mt-1 sm:text-4xl">
                Kairós
              </h1>
              <p className="mt-1 max-w-xl text-[13px] leading-snug text-white/60 sm:text-sm">
                {!dados
                  ? "Consultando os seus concorrentes…"
                  : !concorrentes.length
                    ? "Me diga quem vigiar: adicione um concorrente aqui embaixo e eu acompanho todo dia."
                    : dados.destaques.length
                      ? `${dados.destaques.length === 1 ? "Um vídeo estourou" : `${dados.destaques.length} vídeos estouraram`} nos últimos ${dias} dias. Estão logo abaixo.`
                      : `Tudo calmo entre os ${concorrentes.length} perfis que eu vigio. Quando um vídeo estourar, eu te aviso.`}
              </p>
            </div>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
            <div className="flex gap-1 rounded-full bg-white/[0.06] p-1 ring-1 ring-white/10">
              {PERIODOS.map((p) => (
                <button
                  key={p.dias}
                  onClick={() => setDias(p.dias)}
                  className={`flex-1 rounded-full px-4 py-2 text-xs font-medium sm:flex-none sm:py-1.5 ${dias === p.dias ? "btn-gold" : "text-white/65 hover:text-white"}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
              <button
                onClick={atualizarAgora}
                disabled={atualizando || !concorrentes.length}
                className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-white/85 sm:px-5 ring-1 ring-[#e0b25a]/40 hover:bg-white/[0.06] disabled:opacity-40"
              >
                {atualizando ? "Atualizando…" : "Atualizar agora"}
              </button>
              <span className="whitespace-nowrap text-right text-xs text-white/45">
                {dados?.ultima_varredura
                  ? `atualizado ${ha(dados.ultima_varredura)}`
                  : "atualiza sozinho todo dia"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="flex w-full gap-1 rounded-full bg-white/60 p-1 sm:w-fit">
        {(
          [
            { id: "vigia", label: "Concorrentes" },
            { id: "salvos", label: "Roteiros salvos" },
          ] as { id: Aba; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => trocarAba(t.id)}
            className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition sm:flex-none sm:px-5 sm:text-sm ${
              aba === t.id
                ? "btn-gold"
                : "text-ink-500 hover:bg-white hover:text-ink-800"
            }`}
          >
            {t.label}
            {t.id === "salvos" && salvos && salvos.length > 0 && (
              <span className="ml-2 rounded-full bg-white/70 px-1.5 text-[11px]">
                {salvos.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {aba === "salvos" &&
        (!salvos ? (
          <ProgressBar progress={0} indeterminate />
        ) : salvos.length === 0 ? (
          <EmptyState
            title="Nenhum roteiro salvo ainda"
            description='Na aba Concorrentes, clique em "Pegar roteiro" num vídeo.'
          />
        ) : (
          <div className="space-y-5">
            {salvos.map((x) => (
              <RoteiroSalvo
                key={x.video_id}
                s={x}
                tentando={!!pegando[x.video_id]}
                onTentar={() => pegar(x.video_id)}
              />
            ))}
          </div>
        ))}

      {aba === "vigia" && (
        <>
          {erro && (
            <GlassCard className="p-4 text-sm text-rose-700">{erro}</GlassCard>
          )}
          {aviso && (
            <GlassCard className="whitespace-pre-line p-4 text-sm text-amber-800">
              {aviso}
            </GlassCard>
          )}
          {atualizando && (
            <div>
              <ProgressBar progress={0} indeterminate />
              <p className="mt-1 text-xs text-ink-400">
                Buscando os vídeos de cada concorrente na Meta…
              </p>
            </div>
          )}

          {dados && (
            <GlassCard className="p-4 sm:p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-ink-900">
                    Concorrentes vigiados
                  </h2>
                  <p className="text-xs text-ink-400">
                    {concorrentes.length} de {dados.max_concorrentes}. Só contas
                    profissionais (criador ou empresa) — é o que a Meta deixa
                    consultar. Pode colar vários de uma vez.
                  </p>
                </div>
                <form
                  onSubmit={adicionar}
                  className="flex w-full max-w-md flex-col gap-2 min-[360px]:flex-row"
                >
                  <input
                    value={entrada}
                    onChange={(e) => setEntrada(e.target.value)}
                    placeholder="@perfil ou link do Instagram"
                    className="campo min-w-0 flex-1"
                  />
                  <button
                    type="submit"
                    disabled={adicionando || !entrada.trim()}
                    className="btn-gold shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold min-[360px]:py-0"
                  >
                    {adicionando ? "Buscando…" : "Adicionar"}
                  </button>
                </form>
              </div>
              {concorrentes.length > 0 && (
                // celular: duas linhas que rolam pro lado; do tablet pra cima, quebra linha normal
                <div
                  className={`sem-scrollbar -mx-4 mt-4 grid auto-cols-max grid-flow-col gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex sm:flex-wrap sm:overflow-visible sm:px-0 ${
                    concorrentes.length > 4 ? "grid-rows-2" : "grid-rows-1"
                  }`}
                >
                  {concorrentes.map((c) => (
                    <span
                      key={c.id}
                      title={
                        c.ultimo_erro
                          ? `Última atualização falhou: ${c.ultimo_erro}`
                          : (c.name ?? undefined)
                      }
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full py-1 pl-1 pr-1 text-xs ring-1 ${
                        c.ultimo_erro
                          ? "bg-amber-50 text-amber-800 ring-amber-200"
                          : "bg-white text-ink-700 ring-ink-100"
                      }`}
                    >
                      {c.profile_picture_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={c.profile_picture_url}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-6 w-6 rounded-full object-cover"
                        />
                      ) : (
                        <span className="h-6 w-6 rounded-full bg-ink-100" />
                      )}
                      @{c.username}
                      {c.ultimo_erro && <span className="font-bold">!</span>}
                      <button
                        onClick={() => remover(c)}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-sm text-ink-300 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remover @${c.username}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </GlassCard>
          )}

          {!dados && !erro && <ProgressBar progress={0} indeterminate />}

          {dados && dados.cards.length === 0 && (
            <EmptyState
              title="O Kairós ainda não está vigiando ninguém"
              description="Adicione acima os perfis de referência do seu nicho. Ele busca os vídeos de cada um e mostra os que mais performaram."
            />
          )}

          {dados && dados.cards.length > 0 && (
            <section>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
                    Estouraram · {periodo}
                  </div>
                  <h2 className="mt-1 text-base font-semibold leading-snug text-ink-900 sm:text-lg">
                    Os vídeos acima do normal de cada perfil
                  </h2>
                </div>
                <span className="text-xs text-ink-400">
                  {dados.fator_viral}× ou mais as views típicas do próprio
                  perfil
                </span>
              </div>
              {dados.destaques.length === 0 ? (
                <p className="rounded-xl bg-white/60 p-4 text-sm text-ink-500 sm:p-5">
                  Nenhum vídeo passou de {dados.fator_viral}× o normal neste
                  período. Veja abaixo os melhores de cada perfil.
                </p>
              ) : (
                // celular: carrossel que desliza pro lado; do tablet pra cima, grade
                <div className="sem-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 xl:grid-cols-6">
                  {dados.destaques.map((v) => (
                    <a
                      key={v.id}
                      href={v.permalink ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="group w-[42%] shrink-0 snap-start overflow-hidden rounded-2xl bg-white/70 ring-1 ring-gold-200 transition hover:shadow-goldGlow sm:w-auto"
                    >
                      <div className="relative aspect-[9/16] bg-ink-100">
                        {v.thumb && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={v.thumb}
                            alt=""
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        )}
                        <span className="absolute left-2 top-2 rounded-md bg-gold-500 px-1.5 py-0.5 text-[11px] font-bold text-white shadow">
                          {vezes(v.vezes_o_normal)}
                        </span>
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2 pt-8 text-white">
                          <div className="truncate text-xs font-semibold">
                            @{v.username}
                          </div>
                          <div className="truncate text-[11px] opacity-90">
                            ▶ {nf(v.views)} · {ha(v.posted_at)}
                          </div>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </section>
          )}

          {dados && dados.cards.length > 0 && (
            <div className="space-y-6">
              {dados.cards.map((c) => (
                <CartaoDoConcorrente
                  key={c.concorrente.id}
                  card={c}
                  periodo={periodo}
                  pegando={pegando}
                  onPegar={pegar}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Grade 3×3 dos últimos posts do perfil (a mesma do mockup e do "Últimos posts" do celular). */
function GradeRecentes({ recentes }: { recentes: Video[] }) {
  return (
    <div className="grid grid-cols-3 gap-0.5 overflow-hidden rounded-lg">
      {recentes.map((p) => (
        <a
          key={p.id}
          href={p.permalink ?? "#"}
          target="_blank"
          rel="noreferrer"
          className="relative block aspect-[3/4] bg-ink-100"
        >
          {p.thumb && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.thumb}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          )}
          <span className="absolute bottom-1 left-1 text-[10px] font-semibold text-white drop-shadow">
            ▶ {nf(p.views)}
          </span>
        </a>
      ))}
    </div>
  );
}

function Foto({ c, className }: { c: Concorrente; className: string }) {
  return (
    <div className="shrink-0 rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-fuchsia-600 p-[2px]">
      {c.profile_picture_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={c.profile_picture_url}
          alt=""
          referrerPolicy="no-referrer"
          className={`${className} rounded-full border-2 border-white object-cover`}
        />
      ) : (
        <div
          className={`${className} rounded-full border-2 border-white bg-ink-100`}
        />
      )}
    </div>
  );
}

/**
 * Concorrente. Do tablet pra cima: mockup do Instagram à esquerda, os melhores do período à direita.
 * No celular: cabeçalho compacto (foto, nome, números), últimos posts recolhidos e os melhores em lista enxuta.
 */
function CartaoDoConcorrente({
  card,
  periodo,
  pegando,
  onPegar,
}: {
  card: Card;
  periodo: string;
  pegando: Record<string, boolean>;
  onPegar: (videoId: string) => void;
}) {
  const c = card.concorrente;
  const numeros = [
    { v: nf(c.media_count), l: "posts" },
    { v: nf(c.followers_count), l: "seguidores" },
    { v: nf(card.views_tipicas), l: "views típicas" },
  ];
  return (
    <GlassCard className="relative overflow-hidden p-0">
      <div className="grid md:grid-cols-[320px_1fr] lg:grid-cols-[380px_1fr]">
        {/* celular */}
        <div className="border-b border-gold-100 bg-gradient-to-b from-[#fbf7ee] to-white px-4 pb-3 pt-4 md:hidden">
          <div className="flex items-center gap-3">
            <Foto c={c} className="h-12 w-12" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold text-ink-900">
                {c.name || `@${c.username}`}
              </div>
              <a
                href={`https://instagram.com/${c.username}`}
                target="_blank"
                rel="noreferrer"
                className="block truncate text-xs text-ink-500"
              >
                @{c.username} ↗
              </a>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 rounded-xl bg-white/70 py-2 text-center ring-1 ring-ink-100">
            {numeros.map((n) => (
              <div key={n.l}>
                <div className="text-sm font-semibold text-ink-900">{n.v}</div>
                <div className="text-[10px] text-ink-500">{n.l}</div>
              </div>
            ))}
          </div>
          {card.recentes.length > 0 && (
            <details className="group mt-2">
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-1 py-1.5 text-xs font-semibold text-ink-600 [&::-webkit-details-marker]:hidden">
                Últimos {card.recentes.length} posts
                <span className="text-ink-400 transition group-open:rotate-180">
                  ▾
                </span>
              </summary>
              <div className="mt-1">
                <GradeRecentes recentes={card.recentes} />
              </div>
            </details>
          )}
        </div>

        {/* tablet e computador: mockup do Instagram */}
        <div className="hidden border-r border-gold-100 bg-gradient-to-b from-[#fbf7ee] to-white p-6 md:block">
          <div className="mx-auto max-w-[330px] rounded-[2.2rem] border-[6px] border-ink-900 bg-white p-3 shadow-[0_20px_50px_rgba(120,90,30,0.18)]">
            <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-ink-200" />
            <div className="flex items-center gap-3 px-1">
              <Foto c={c} className="h-14 w-14" />
              <div className="grid flex-1 grid-cols-3 text-center">
                {numeros.map((n) => (
                  <div key={n.l}>
                    <div className="text-sm font-semibold text-ink-900">
                      {n.v}
                    </div>
                    <div className="text-[10px] text-ink-500">{n.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-2 px-1">
              <div className="text-[13px] font-semibold text-ink-900">
                {c.name}
              </div>
              <a
                href={`https://instagram.com/${c.username}`}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-ink-500 hover:underline"
              >
                @{c.username}
              </a>
            </div>
            <div className="mt-3">
              <GradeRecentes recentes={card.recentes} />
            </div>
          </div>
        </div>

        <div className="min-w-0 p-4 md:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
                Melhores · {periodo}
              </div>
              <h3 className="mt-1 hidden text-lg font-semibold text-ink-900 md:block">
                @{c.username}
              </h3>
            </div>
            <span className="hidden text-xs text-ink-400 md:inline">
              × o normal = views do vídeo ÷ views típicas do perfil
            </span>
          </div>
          {c.ultimo_erro && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Última atualização falhou: {c.ultimo_erro}
            </p>
          )}
          {card.melhores.length === 0 ? (
            <p className="mt-3 rounded-xl bg-ink-50 p-4 text-sm text-ink-500 md:mt-6 md:p-5">
              Nenhum vídeo desse perfil no período.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5 md:mt-4 md:space-y-3">
              {card.melhores.map((p, i) => {
                const salvo = !!p.saved_at;
                const gerando =
                  p.analysis_status === "pending" ||
                  p.analysis_status === "processing";
                return (
                  <div
                    key={p.id}
                    className={`flex gap-3 rounded-2xl border p-2.5 transition hover:shadow-glass md:gap-4 md:p-3 ${p.estourou ? "border-gold-300 bg-gold-50/50" : "border-ink-100 bg-white/70"}`}
                  >
                    <a
                      href={p.permalink ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="relative block h-28 w-[4.5rem] shrink-0 overflow-hidden rounded-xl bg-ink-100 md:h-36 md:w-24"
                    >
                      {p.thumb && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.thumb}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      )}
                      <span className="absolute left-1.5 top-1.5 rounded-md bg-ink-900/80 px-1.5 text-[11px] font-bold text-white">
                        {i + 1}º
                      </span>
                    </a>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {p.estourou && (
                          <span className="rounded-md bg-gold-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                            estourou
                          </span>
                        )}
                        <span className="text-sm font-semibold text-ink-900">
                          {nf(p.views)} views
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-ink-500">
                        {p.vezes_o_normal != null && (
                          <span className="font-semibold text-gold-700">
                            {vezes(p.vezes_o_normal)} o normal dele
                          </span>
                        )}
                        {p.vezes_o_normal != null && p.posted_at ? " · " : ""}
                        <span className="text-ink-400">{ha(p.posted_at)}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-600 md:text-sm">
                        {p.caption}
                      </p>
                      <div className="mt-1 text-[11px] text-ink-400 md:text-xs">
                        {p.likes == null
                          ? "curtidas ocultas"
                          : `${nf(p.likes)} curtidas`}{" "}
                        · {nf(p.comments)} comentários
                        {p.views && p.likes != null
                          ? ` · ${(((p.likes + (p.comments ?? 0)) / p.views) * 100).toFixed(1).replace(".", ",")}% engaj.`
                          : ""}
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                        <button
                          onClick={() => onPegar(p.id)}
                          disabled={
                            (salvo && p.analysis_status !== "error") ||
                            pegando[p.id]
                          }
                          className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition md:px-5 md:py-2 md:text-sm ${
                            salvo
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : "btn-gold"
                          } disabled:cursor-default`}
                        >
                          {pegando[p.id]
                            ? "Pegando…"
                            : salvo
                              ? gerando
                                ? "Extraindo roteiro…"
                                : p.analysis_status === "error"
                                  ? "Tentar de novo"
                                  : "Roteiro salvo ✓"
                              : "Pegar roteiro"}
                        </button>
                        <a
                          href={p.permalink ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="hidden text-xs font-semibold text-gold-700 hover:underline md:inline"
                        >
                          Ver no Instagram ↗
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

function mensagemDeErro(e: string | null) {
  if (!e) return "erro desconhecido.";
  if (/prepayment credits are depleted|RESOURCE_EXHAUSTED|402/i.test(e))
    return "os créditos da API do Gemini acabaram. Recarregue em aistudio.google.com (Billing) e clique em Tentar de novo.";
  if (/não libera o arquivo|música licenciada/i.test(e))
    return "a Meta não liberou o arquivo deste vídeo (música licenciada).";
  return e.length > 300 ? e.slice(0, 300) + "…" : e;
}

/** Roteiro salvo: o post de um lado, gancho e estrutura do outro. */
function RoteiroSalvo({
  s,
  tentando,
  onTentar,
}: {
  s: Salvo;
  tentando: boolean;
  onTentar: () => void;
}) {
  const gerando =
    s.analysis_status === "pending" || s.analysis_status === "processing";
  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="grid md:grid-cols-[260px_1fr]">
        <div className="border-b border-gold-100 bg-gradient-to-b from-[#fbf7ee] to-white p-5 md:border-b-0 md:border-r">
          <a
            href={s.permalink ?? "#"}
            target="_blank"
            rel="noreferrer"
            className="block overflow-hidden rounded-2xl bg-ink-100 shadow-[0_12px_30px_rgba(120,90,30,0.18)]"
          >
            {s.thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.thumb}
                alt=""
                referrerPolicy="no-referrer"
                className="aspect-[9/16] w-full object-cover"
              />
            ) : (
              <div className="aspect-[9/16]" />
            )}
          </a>
          <div className="mt-3 text-sm font-semibold text-ink-900">
            @{s.username}
          </div>
          <div className="text-xs text-ink-500">
            {nf(s.views)} views · {nf(s.likes)} curtidas
            {s.score != null
              ? ` · ${s.score.toFixed(1).replace(".", ",")}× o normal`
              : ""}
          </div>
          <p className="mt-2 line-clamp-3 text-xs text-ink-400">{s.caption}</p>
        </div>
        <div className="p-6">
          {gerando ? (
            <div className="py-10 text-center">
              <ProgressBar progress={0} indeterminate />
              <p className="mt-3 text-sm text-ink-500">
                O Gemini está lendo o vídeo frame a frame… (cerca de 1 minuto)
              </p>
            </div>
          ) : s.analysis_status === "error" ? (
            <div className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              Não deu para extrair o roteiro: {mensagemDeErro(s.analysis_error)}
              <div className="mt-3">
                <button
                  onClick={onTentar}
                  disabled={tentando}
                  className="btn-gold rounded-full px-5 py-2 text-sm font-semibold disabled:opacity-60"
                >
                  {tentando ? "Tentando…" : "Tentar de novo"}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <section>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
                  Gancho
                </div>
                <div className="mt-2 whitespace-pre-wrap rounded-2xl bg-gold-50/60 p-4 text-sm leading-relaxed text-ink-800 ring-1 ring-gold-100">
                  {s.hook || "—"}
                </div>
              </section>
              <section>
                <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
                  Estrutura
                </div>
                <div className="mt-2 max-h-[520px] overflow-y-auto whitespace-pre-wrap rounded-2xl bg-white p-4 text-sm leading-relaxed text-ink-700 ring-1 ring-ink-100">
                  {s.structure || "—"}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
