"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { EmptyState } from "@/components/ui";
import { BREAKDOWN_LABELS, VIDEO_METRICS, formatCount, formatMetric } from "@/lib/metricLabels";
import type { AccountMetrics } from "@/lib/meta";
import type { VideoRow } from "@/lib/types";

// mesmo painel do App do Aluno (app-alunos), com os vídeos do próprio Augusto
type PostRow = VideoRow;

/*
 * Aba "Minhas métricas" com o Instagram conectado. Ordem pensada pra leitura:
 * 1. o perfil;  2. os insights do período em 4 categorias (alcance, crescimento,
 * engajamento, ações no perfil);  3. os melhores posts num carrossel;
 * 4. onde o conteúdo performa e quem é o público;  5. todos os posts.
 */

const PERIODS = [
  { days: 1, label: "Último dia" },
  { days: 7, label: "7 dias" },
  { days: 30, label: "30 dias" },
  { days: 90, label: "90 dias" },
];

type Linha = { label: string; value: number };

const valorDe = (rows: Linha[] | undefined, label: string) => rows?.find((r) => r.label === label)?.value ?? null;
const razao = (a: number | null | undefined, b: number | null | undefined) => (a != null && b ? (a / b) * 100 : null);
function fmtPct(v: number | null) {
  if (v == null || !isFinite(v)) return "—";
  return `${v.toFixed(v < 10 ? 1 : 0).replace(".", ",")}%`;
}
const inteiro = (n: number | null | undefined) => (n == null ? "" : new Intl.NumberFormat("pt-BR").format(n));

export default function MetricsDashboard() {
  const [days, setDays] = useState(30);
  const [metrics, setMetrics] = useState<AccountMetrics | null>(null);
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`/api/metrics?days=${days}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Erro ao buscar métricas.");
        if (!cancelled) setMetrics(data.metrics);
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [days]);

  useEffect(() => {
    fetch("/api/videos")
      .then((r) => r.json())
      .then((d) => setPosts(d.videos ?? []))
      .catch(() => {});
  }, []);

  const periodo = PERIODS.find((p) => p.days === (metrics?.period.days ?? days))?.label ?? `${days} dias`;
  const esmaecido = `transition-opacity duration-300 ${loading ? "opacity-50" : ""}`;

  return (
    <div className="space-y-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">Painel do Instagram</div>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-[-0.02em] text-ink-900 sm:text-[40px] sm:leading-[1.1]">
            Minhas <span className="gold-gradient-text">métricas</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-500">O que a Meta informa sobre a sua conta, ao vivo, e o que cada post entregou.</p>
        </div>
        <div className="painel-card inline-flex gap-1 rounded-full p-1" role="tablist" aria-label="Período">
          {PERIODS.map((p) => (
            <button
              key={p.days}
              role="tab"
              aria-selected={days === p.days}
              onClick={() => setDays(p.days)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${days === p.days ? "btn-gold" : "text-ink-500 hover:text-ink-900"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </header>

      {error && <div className="painel-card p-5 text-sm text-rose-600">{error}</div>}
      {!metrics && loading && <Carregando />}

      {metrics && (
        <div className={`space-y-12 ${esmaecido}`}>
          <Perfil profile={metrics.profile} />
          <Insights metrics={metrics} periodo={periodo} />
        </div>
      )}

      {posts.length > 0 && <MelhoresPosts posts={posts} />}

      {metrics && (
        <div className={`space-y-12 ${esmaecido}`}>
          <Distribuicoes metrics={metrics} periodo={periodo} />
          {metrics.errors.length > 0 && (
            <div className="painel-card p-5 text-xs text-ink-500">
              <div className="mb-1 font-medium text-ink-700">A Meta não devolveu alguns blocos:</div>
              <ul className="list-disc space-y-0.5 pl-4">
                {metrics.errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <TodosOsPosts posts={posts} />
    </div>
  );
}

// ------------------------------------------------------------------ peças

function Secao({ eyebrow, titulo, sub, acao, children }: { eyebrow: string; titulo: string; sub?: string; acao?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 px-1">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">{eyebrow}</div>
          <h2 className="mt-1 text-xl font-semibold tracking-[-0.01em] text-ink-900 sm:text-2xl">{titulo}</h2>
          {sub && <p className="mt-1 text-[13px] text-ink-500">{sub}</p>}
        </div>
        {acao}
      </div>
      {children}
    </section>
  );
}

function Categoria({ icone, titulo, sub, className = "", children }: { icone: ReactNode; titulo: string; sub: string; className?: string; children: ReactNode }) {
  return (
    <section className={`painel-card flex flex-col p-6 sm:p-7 ${className}`}>
      <header className="flex items-center gap-3">
        <span className="icone-ouro flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]">{icone}</span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold tracking-tight text-ink-900">{titulo}</h3>
          <p className="text-xs text-ink-500">{sub}</p>
        </div>
      </header>
      <div className="mt-6 flex flex-1 flex-col">{children}</div>
    </section>
  );
}

/** Número grande de uma categoria. */
function Destaque({ valor, label, completo, tom }: { valor: string; label: string; completo?: string; tom?: "positivo" | "negativo" }) {
  const cor = tom === "positivo" ? "text-emerald-600 dark:text-emerald-400" : tom === "negativo" ? "text-rose-600 dark:text-rose-400" : "text-ink-900";
  return (
    <div title={completo}>
      <div className={`text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums sm:text-[42px] ${cor}`}>{valor}</div>
      <div className="mt-2 text-[13px] text-ink-500">{label}</div>
    </div>
  );
}

function Tile({ label, valor, completo, dica }: { label: string; valor: string; completo?: string; dica?: string }) {
  return (
    <div className="painel-tile px-4 py-3.5" title={[completo, dica].filter(Boolean).join(" · ") || undefined}>
      <div className="text-[19px] font-semibold leading-tight tracking-tight tabular-nums text-ink-900">{valor}</div>
      <div className="mt-1 text-[11px] leading-snug text-ink-500">{label}</div>
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100/70 px-3 py-1 text-xs font-medium text-gold-800 ring-1 ring-gold-200/80">{children}</span>;
}

const Ico = {
  olho: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  subida: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </svg>
  ),
  coracao: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
      <path d="M12 20s-7-4.4-9.3-9C1 7.6 3.2 4 6.6 4c2 0 3.4 1.1 4.4 2.5C12 5.1 13.4 4 15.4 4 18.8 4 21 7.6 21.3 11 19 15.6 12 20 12 20z" />
    </svg>
  ),
  clique: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 9l11 4-5 2-2 5z" />
      <path d="M4 4l2.5 2.5M9 2v3M2 9h3" />
    </svg>
  ),
};

function Carregando() {
  return (
    <div className="space-y-4" aria-busy>
      <div className="painel-card h-32 animate-pulse" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="painel-card h-80 animate-pulse lg:col-span-2" />
        <div className="painel-card h-80 animate-pulse" />
      </div>
      <p className="text-center text-sm text-ink-400">Buscando as suas métricas na Meta…</p>
    </div>
  );
}

// ------------------------------------------------------------------ perfil

function Perfil({ profile }: { profile: AccountMetrics["profile"] }) {
  return (
    <section className="painel-card painel-ouro relative overflow-hidden p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-6">
        <div className="rounded-full bg-gradient-to-br from-[#f0dcab] via-[#c79a3c] to-[#7a5a22] p-[3px] shadow-goldGlow">
          {profile.profile_picture_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.profile_picture_url} alt="" referrerPolicy="no-referrer" className="h-20 w-20 rounded-full object-cover ring-[3px] ring-white dark:ring-[#17181d]" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-ink-100 text-2xl font-semibold text-ink-500 ring-[3px] ring-white dark:ring-[#17181d]">
              {profile.username.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-2xl font-semibold tracking-[-0.02em] text-ink-900">@{profile.username}</div>
          {profile.name && <div className="mt-0.5 truncate text-sm text-ink-500">{profile.name}</div>}
        </div>
        <div className="grid w-full grid-cols-3 gap-2 sm:w-auto sm:gap-3">
          {[
            { label: "Seguidores", value: profile.followers_count },
            { label: "Seguindo", value: profile.follows_count },
            { label: "Publicações", value: profile.media_count },
          ].map((s) => (
            <div key={s.label} className="painel-tile px-4 py-3 text-center sm:min-w-[112px]" title={inteiro(s.value)}>
              <div className="text-xl font-semibold tracking-tight tabular-nums text-ink-900 sm:text-2xl">{formatCount(s.value)}</div>
              <div className="mt-0.5 text-[11px] text-ink-500">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ------------------------------------------------------------------ insights em categorias

function Insights({ metrics, periodo }: { metrics: AccountMetrics; periodo: string }) {
  const t = metrics.totals;
  const v = (k: string) => (t[k] != null ? t[k] : null);
  const naoSeguidores = razao(valorDe(metrics.breakdowns.reach_by_follow_type, "NON_FOLLOWER"), v("reach"));
  const ganhos = valorDe(metrics.breakdowns.follows_and_unfollows, "FOLLOWER");
  const perdidos = valorDe(metrics.breakdowns.follows_and_unfollows, "NON_FOLLOWER");
  const saldo = ganhos != null || perdidos != null ? (ganhos ?? 0) - (perdidos ?? 0) : null;
  // acima de 30 dias a Meta só entrega em blocos somados: pessoas únicas viram aproximadas
  const aprox = metrics.period.aproximado ? " (aprox.)" : "";

  return (
    <Secao
      eyebrow={`Insights · ${periodo}`}
      titulo="Como a sua conta foi"
      sub={
        aprox
          ? "Passe o mouse num número pra ver o valor exato. Em 90 dias, contas alcançadas e contas que interagiram são aproximadas: a Meta só entrega 30 dias por vez e quem apareceu em mais de um mês conta mais de uma vez."
          : "Passe o mouse num número pra ver o valor exato."
      }
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {/* alcance */}
        <Categoria icone={Ico.olho} titulo="Alcance e descoberta" sub="Quantas pessoas o seu conteúdo encontrou" className="lg:col-span-2">
          <div className="flex flex-wrap items-end gap-x-12 gap-y-5">
            <Destaque valor={formatCount(v("views"))} completo={inteiro(v("views"))} label="Visualizações" />
            <Destaque valor={formatCount(v("reach"))} completo={inteiro(v("reach"))} label={`Contas alcançadas${aprox}`} />
            {naoSeguidores != null && (
              <div className="pb-1">
                <Chip>
                  <b className="font-semibold">{fmtPct(naoSeguidores)}</b> de quem te viu ainda não te segue
                </Chip>
              </div>
            )}
          </div>
          {metrics.daily.reach.length > 1 && <GraficoDiario data={metrics.daily.reach} />}
        </Categoria>

        {/* crescimento */}
        <Categoria icone={Ico.subida} titulo="Crescimento" sub="Seguidores que entraram e saíram">
          <Destaque
            valor={saldo == null ? "—" : `${saldo > 0 ? "+" : ""}${formatCount(saldo)}`}
            completo={saldo == null ? undefined : inteiro(saldo)}
            label="Saldo de seguidores"
            tom={saldo == null || saldo === 0 ? undefined : saldo > 0 ? "positivo" : "negativo"}
          />
          {ganhos != null && perdidos != null && ganhos + perdidos > 0 && (
            <div className="mt-6">
              <div className="flex h-2.5 overflow-hidden rounded-full bg-ink-100">
                <div className="barra-ouro h-full" style={{ width: `${(ganhos / (ganhos + perdidos)) * 100}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-ink-500">
                <span>entraram</span>
                <span>saíram</span>
              </div>
            </div>
          )}
          <div className="mt-auto grid grid-cols-2 gap-2.5 pt-6">
            <Tile label="Começaram a seguir" valor={formatCount(ganhos)} completo={inteiro(ganhos)} />
            <Tile label="Deixaram de seguir" valor={formatCount(perdidos)} completo={inteiro(perdidos)} />
          </div>
        </Categoria>

        {/* engajamento */}
        <Categoria icone={Ico.coracao} titulo="Engajamento" sub="Como as pessoas reagiram ao que você postou" className="lg:col-span-2">
          <div className="flex flex-wrap items-end gap-x-12 gap-y-5">
            <Destaque valor={formatCount(v("total_interactions"))} completo={inteiro(v("total_interactions"))} label="Interações" />
            <Destaque valor={formatCount(v("accounts_engaged"))} completo={inteiro(v("accounts_engaged"))} label={`Contas que interagiram${aprox}`} />
            <Destaque valor={fmtPct(razao(v("total_interactions"), v("reach")))} label={`Taxa de engajamento${aprox}`} />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <Tile label="Curtidas" valor={formatCount(v("likes"))} completo={inteiro(v("likes"))} />
            <Tile label="Comentários" valor={formatCount(v("comments"))} completo={inteiro(v("comments"))} />
            <Tile label="Compartilhamentos" valor={formatCount(v("shares"))} completo={inteiro(v("shares"))} />
            <Tile label="Salvamentos" valor={formatCount(v("saves"))} completo={inteiro(v("saves"))} />
            <Tile label="Reposts" valor={formatCount(v("reposts"))} completo={inteiro(v("reposts"))} />
            <Tile label="Respostas aos stories" valor={formatCount(v("replies"))} completo={inteiro(v("replies"))} />
          </div>
          <p className="mt-3 text-[11px] text-ink-400">Taxa de engajamento = interações ÷ contas alcançadas.</p>
        </Categoria>

        {/* ações no perfil */}
        <Categoria icone={Ico.clique} titulo="Ações no perfil" sub="O caminho de quem te viu até o seu link">
          <Funil
            etapas={[
              { label: "Contas alcançadas", valor: v("reach") },
              { label: "Visitas ao perfil", valor: v("profile_views") },
              { label: "Cliques no link da bio", valor: v("website_clicks") },
            ]}
          />
          <div className="mt-auto pt-5">
            <Tile label="Toques em botões do perfil" valor={formatCount(v("profile_links_taps"))} completo={inteiro(v("profile_links_taps"))} dica="e-mail, ligar, rota…" />
          </div>
        </Categoria>
      </div>
    </Secao>
  );
}

/** Etapas em sequência, com a conversão de uma pra outra. */
function Funil({ etapas }: { etapas: { label: string; valor: number | null }[] }) {
  return (
    <ol className="space-y-1">
      {etapas.map((e, i) => {
        const conv = i > 0 ? razao(e.valor, etapas[i - 1].valor) : null;
        return (
          <li key={e.label}>
            {i > 0 && (
              <div className="flex items-center gap-2 py-1.5 pl-[13px] text-[11px] text-ink-400">
                <span className="h-4 w-px bg-ink-200" />
                <span>
                  <b className="font-semibold text-gold-700">{fmtPct(conv)}</b> avançaram
                </span>
              </div>
            )}
            <div className="flex items-center gap-3">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${i === etapas.length - 1 ? "btn-gold" : "bg-ink-100 text-ink-600"}`}>
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                <span className="truncate text-[13px] text-ink-600">{e.label}</span>
                <span className="text-lg font-semibold tabular-nums tracking-tight text-ink-900" title={inteiro(e.valor)}>
                  {formatCount(e.valor)}
                </span>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Curva suave (Catmull-Rom → Bézier) pelos pontos, sem passar do chão do gráfico. */
function curva(p: [number, number][], chao: number) {
  if (p.length < 2) return "";
  const t = 0.18;
  let d = `M ${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] ?? p2;
    const c1y = Math.min(chao, p1[1] + (p2[1] - p0[1]) * t);
    const c2y = Math.min(chao, p2[1] - (p3[1] - p1[1]) * t);
    d += ` C ${p1[0] + (p2[0] - p0[0]) * t} ${c1y}, ${p2[0] - (p3[0] - p1[0]) * t} ${c2y}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** Linha do alcance diário com área em degradê; o ponto marca o pico (ou o dia sob o mouse/dedo). */
function GraficoDiario({ data }: { data: { date: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const uid = useId().replace(/:/g, "");
  const W = 1000;
  const H = 200;
  const max = Math.max(...data.map((d) => d.value), 1) * 1.12;
  const pts = data.map((d, i) => [(i / (data.length - 1)) * W, H - (d.value / max) * H] as [number, number]);
  const linha = curva(pts, H);
  const pico = data.reduce((best, d, i) => (d.value > data[best].value ? i : best), 0);
  const ativo = hover ?? pico;
  const x = (pts[ativo][0] / W) * 100;
  const y = (1 - pts[ativo][1] / H) * 100;
  const dia = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");
  const media = data.reduce((s, d) => s + d.value, 0) / data.length;

  function mover(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  }

  return (
    <div className="mt-8">
      <div className="mb-12 flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-ink-700">Alcance por dia</span>
        <span className="text-ink-400">média de {formatCount(Math.round(media))} por dia</span>
      </div>
      <div className="relative h-44 touch-pan-y" onPointerMove={mover} onPointerDown={mover} onPointerLeave={() => setHover(null)}>
        {[0.25, 0.5, 0.75].map((f) => (
          <div key={f} className="absolute inset-x-0 border-t border-dashed border-ink-200/70" style={{ top: `${f * 100}%` }} />
        ))}
        <div className="absolute inset-x-0 bottom-0 border-t border-ink-200" />
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d4a94f" stopOpacity="0.34" />
              <stop offset="1" stopColor="#d4a94f" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`linha-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#b8892f" />
              <stop offset="0.5" stopColor="#e9cf8f" />
              <stop offset="1" stopColor="#c79a3c" />
            </linearGradient>
          </defs>
          <path d={`${linha} L ${W} ${H} L 0 ${H} Z`} fill={`url(#area-${uid})`} />
          <path d={linha} fill="none" stroke={`url(#linha-${uid})`} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* guia vertical + ponto do dia ativo */}
        <div className="pointer-events-none absolute bottom-0 w-px bg-gradient-to-t from-transparent to-[#d4a94f]/60" style={{ left: `${x}%`, height: `${y}%` }} />
        <div
          className="pointer-events-none absolute h-3.5 w-3.5 rounded-full bg-[#f0dcab] shadow-[0_0_0_5px_rgba(212,169,79,0.22),0_4px_12px_rgba(199,154,60,0.6)]"
          style={{ left: `${x}%`, bottom: `${y}%`, transform: "translate(-50%, 50%)" }}
        />
        <div
          className="pointer-events-none absolute z-10 whitespace-nowrap rounded-full bg-ink-900 px-2.5 py-1 text-[11px] font-medium text-white shadow-lg dark:bg-white dark:text-[#111216]"
          style={{ left: `${x}%`, bottom: `calc(${y}% + 14px)`, transform: `translateX(${x < 12 ? "-15%" : x > 88 ? "-85%" : "-50%"})` }}
        >
          {dia(data[ativo].date)} · {formatCount(data[ativo].value, false)}
        </div>
      </div>
      <div className="mt-2 flex justify-between text-[10px] uppercase tracking-wide text-ink-400">
        <span>{dia(data[0].date)}</span>
        <span>{dia(data[data.length - 1].date)}</span>
      </div>
      <details className="mt-3 text-xs">
        <summary className="cursor-pointer text-ink-500 hover:text-ink-700">Ver dia a dia</summary>
        <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-0.5 tabular-nums text-ink-600 sm:grid-cols-4">
          {data.map((d) => (
            <div key={d.date} className="flex justify-between border-b border-ink-100 py-1">
              <span>{dia(d.date)}</span>
              <span>{formatCount(d.value, false)}</span>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

// ------------------------------------------------------------------ melhores posts

function valorPost(p: PostRow, key: string): number | null {
  const m = p.metrics ?? {};
  if (m[key] != null) return m[key];
  const reserva: Record<string, number | null> = { views: p.views, reach: p.reach, likes: p.likes, comments: p.comments, shares: p.shares, saved: p.saves };
  if (key === "total_interactions") {
    const partes = [p.likes, p.comments, p.shares, p.saves];
    return partes.every((x) => x == null) ? null : partes.reduce<number>((s, x) => s + (x ?? 0), 0);
  }
  return reserva[key] ?? null;
}
const engajamento = (p: PostRow) => razao(valorPost(p, "total_interactions"), valorPost(p, "reach"));

const CRITERIOS: { key: string; label: string; valor: (p: PostRow) => number | null }[] = [
  { key: "views", label: "Mais vistos", valor: (p) => valorPost(p, "views") },
  // engajamento só conta com alcance mínimo, senão um post visto por 10 pessoas ganha de todos
  { key: "eng", label: "Mais engajamento", valor: (p) => ((valorPost(p, "reach") ?? 0) >= 200 ? engajamento(p) : null) },
  { key: "saved", label: "Mais salvos", valor: (p) => valorPost(p, "saved") },
  { key: "shares", label: "Mais compartilhados", valor: (p) => valorPost(p, "shares") },
];

function tituloDoPost(p: PostRow) {
  const linha = (p.caption || "").split("\n").map((l) => l.replace(/#[\p{L}\p{N}_]+/gu, "").trim()).find(Boolean);
  return linha || "Post sem legenda";
}
const tipoDoPost = (p: PostRow) => (p.media_type === "CAROUSEL_ALBUM" ? "Carrossel" : p.media_type === "IMAGE" ? "Foto" : "Reels");

function MelhoresPosts({ posts }: { posts: PostRow[] }) {
  const [criterio, setCriterio] = useState("views");
  const trilho = useRef<HTMLDivElement>(null);
  const [pode, setPode] = useState({ voltar: false, ir: false });

  const top = useMemo(() => {
    const c = CRITERIOS.find((x) => x.key === criterio)!;
    return posts
      .map((p) => ({ p, v: c.valor(p) }))
      .filter((x) => x.v != null && x.v > 0)
      .sort((a, b) => b.v! - a.v!)
      .slice(0, 10)
      .map((x) => x.p);
  }, [posts, criterio]);

  const atualizarSetas = useCallback(() => {
    const el = trilho.current;
    if (!el) return;
    setPode({ voltar: el.scrollLeft > 4, ir: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    trilho.current?.scrollTo({ left: 0 });
    atualizarSetas();
    window.addEventListener("resize", atualizarSetas);
    return () => window.removeEventListener("resize", atualizarSetas);
  }, [top, atualizarSetas]);

  function passo(dir: 1 | -1) {
    const el = trilho.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 20), behavior: "smooth" });
  }

  const seta = (dir: 1 | -1, ativo: boolean) => (
    <button
      onClick={() => passo(dir)}
      disabled={!ativo}
      aria-label={dir === 1 ? "Próximos" : "Anteriores"}
      className="painel-card flex h-10 w-10 items-center justify-center rounded-full text-ink-700 transition hover:text-ink-900 disabled:opacity-35"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={dir === 1 ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
      </svg>
    </button>
  );

  return (
    <Secao
      eyebrow="Melhores posts"
      titulo="O que mais funcionou"
      sub={`Os ${top.length > 1 ? `${top.length} melhores` : "melhores"} entre os seus ${posts.length} posts mais recentes.`}
      acao={
        <div className="flex items-center gap-2">
          {seta(-1, pode.voltar)}
          {seta(1, pode.ir)}
        </div>
      }
    >
      <div className="mb-5 flex flex-wrap gap-2 px-1">
        {CRITERIOS.map((c) => (
          <button
            key={c.key}
            onClick={() => setCriterio(c.key)}
            className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition ${
              criterio === c.key ? "btn-gold" : "bg-white/60 text-ink-500 ring-1 ring-ink-200 hover:text-ink-900"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>
      {top.length === 0 ? (
        <EmptyState title="Ainda sem números suficientes" description="Atualize os posts na aba Biblioteca pra montar o ranking." />
      ) : (
        <div ref={trilho} onScroll={atualizarSetas} className="sem-scrollbar -mx-2 -my-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-2 py-4">
          {top.map((p, i) => (
            <CardPost key={p.id} post={p} posicao={i + 1} />
          ))}
        </div>
      )}
    </Secao>
  );
}

/** Card no formato dos "Formatos do Titã": palco escuro com a capa em pilha e os números embaixo. */
function CardPost({ post: p, posicao }: { post: PostRow; posicao: number }) {
  const capa = p.thumbnail_url;
  const fantasma = (dx: number, escala: number, opacidade: number, z: number) =>
    capa && (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={capa}
        alt=""
        referrerPolicy="no-referrer"
        aria-hidden
        className="absolute left-1/2 top-1/2 aspect-[9/16] h-[236px] rounded-2xl object-cover ring-1 ring-white/10"
        style={{ transform: `translate(calc(-50% + ${dx}px), -50%) scale(${escala})`, opacity: opacidade, zIndex: z, filter: "brightness(.55) saturate(.85)" }}
      />
    );
  const numeros = [
    { label: "views", valor: formatCount(valorPost(p, "views")) },
    { label: "alcance", valor: formatCount(valorPost(p, "reach")) },
    { label: "curtidas", valor: formatCount(valorPost(p, "likes")) },
    { label: "comentários", valor: formatCount(valorPost(p, "comments")) },
    { label: "salvos", valor: formatCount(valorPost(p, "saved")) },
    { label: "engajamento", valor: fmtPct(engajamento(p)) },
  ];
  const data = p.posted_at ? new Date(p.posted_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "") : null;

  return (
    <article className="painel-card group flex w-[84%] shrink-0 snap-start flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-goldGlow sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
      <a href={p.permalink ?? undefined} target="_blank" rel="noopener noreferrer" className="palco relative block h-[300px] overflow-hidden" aria-label="Abrir no Instagram">
        {fantasma(70, 0.8, 0.35, 1)}
        {fantasma(38, 0.9, 0.6, 2)}
        {capa ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={capa}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute left-1/2 top-1/2 z-[3] aspect-[9/16] h-[236px] rounded-2xl object-cover shadow-[0_20px_40px_-12px_rgba(0,0,0,0.8)] ring-1 ring-white/15 transition duration-500 group-hover:scale-[1.03]"
            style={{ translate: "calc(-50% - 14px) -50%" }}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-xs text-white/40">sem capa</div>
        )}
        <span className="absolute left-4 top-4 z-[4] rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-[#e3c47e] ring-1 ring-[#d4a94f]/35 backdrop-blur">
          #{posicao}
        </span>
        <span className="absolute right-4 top-4 z-[4] rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white/80 backdrop-blur">
          {tipoDoPost(p)}
        </span>
      </a>
      <div className="flex flex-1 flex-col p-5">
        {data && <div className="text-[11px] text-ink-400">{data}</div>}
        <h3 className="mt-1 line-clamp-2 min-h-[2.6em] text-[15px] font-semibold leading-snug tracking-tight text-ink-900">{tituloDoPost(p)}</h3>
        <a
          href={p.permalink ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold mt-4 flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-semibold"
        >
          Ver no Instagram
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M7 17L17 7M9 7h8v8" />
          </svg>
        </a>
        <dl className="mt-5 grid grid-cols-3 gap-x-3 gap-y-4">
          {numeros.map((n) => (
            <div key={n.label}>
              <dd className="text-base font-semibold tabular-nums tracking-tight text-ink-900">{n.valor}</dd>
              <dt className="text-[10px] uppercase tracking-wider text-ink-400">{n.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

// ------------------------------------------------------------------ formatos e público

function Distribuicoes({ metrics, periodo }: { metrics: AccountMetrics; periodo: string }) {
  const pub = metrics.demographics.followers;
  return (
    <>
      <Secao eyebrow={`Formatos · ${periodo}`} titulo="Onde o seu conteúdo rende" sub="Quanto cada formato trouxe de visualizações e de interações.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Barras titulo="Visualizações por formato" rows={metrics.breakdowns.views_by_media_type} />
          <Barras titulo="Interações por formato" rows={metrics.breakdowns.interactions_by_media_type} />
        </div>
      </Secao>

      <Secao eyebrow="Público" titulo="Quem te segue" sub="Retrato atual dos seus seguidores.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Barras titulo="Idade" rows={[...pub.age].sort((a, b) => a.label.localeCompare(b.label, "pt-BR", { numeric: true }))} manterOrdem />
          <Barras titulo="Cidades" rows={pub.city.slice(0, 8)} />
          <Proporcao titulo="Gênero" rows={pub.gender} />
          <Barras titulo="Países" rows={pub.country.slice(0, 6)} />
        </div>
      </Secao>
    </>
  );
}

function Barras({ titulo, rows, manterOrdem = false }: { titulo: string; rows: Linha[]; manterOrdem?: boolean }) {
  const visiveis = rows.filter((r) => r.value > 0);
  const lista = manterOrdem ? visiveis : [...visiveis].sort((a, b) => b.value - a.value);
  const max = Math.max(...lista.map((r) => r.value), 1);
  const total = lista.reduce((s, r) => s + r.value, 0);
  return (
    <div className="painel-card p-6">
      <h3 className="text-[15px] font-semibold tracking-tight text-ink-900">{titulo}</h3>
      {lista.length === 0 ? (
        <p className="mt-4 text-xs text-ink-400">A Meta não tem dados deste recorte.</p>
      ) : (
        <div className="mt-5 space-y-3.5">
          {lista.map((r) => {
            const nome = BREAKDOWN_LABELS[r.label] ?? r.label;
            return (
              <div key={r.label}>
                <div className="flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="truncate text-ink-600" title={nome}>
                    {nome}
                  </span>
                  <span className="shrink-0 tabular-nums text-ink-900" title={inteiro(r.value)}>
                    <b className="font-semibold">{fmtPct((r.value / total) * 100)}</b>
                    <span className="ml-2 text-xs text-ink-400">{formatCount(r.value)}</span>
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
                  <div className="barra-ouro h-full rounded-full" style={{ width: `${Math.max((r.value / max) * 100, 1.5)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Uma barra só, dividida (bom pra poucas fatias, como gênero). */
function Proporcao({ titulo, rows }: { titulo: string; rows: Linha[] }) {
  const lista = rows.filter((r) => r.value > 0).sort((a, b) => b.value - a.value);
  const total = lista.reduce((s, r) => s + r.value, 0);
  const cores = ["barra-ouro", "bg-ink-400", "bg-ink-200"];
  const maior = lista[0];
  return (
    <div className="painel-card flex flex-col p-6">
      <h3 className="text-[15px] font-semibold tracking-tight text-ink-900">{titulo}</h3>
      {lista.length === 0 ? (
        <p className="mt-4 text-xs text-ink-400">A Meta não tem dados deste recorte.</p>
      ) : (
        <>
          <div className="mt-5">
            <div className="text-[40px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink-900">{fmtPct((maior.value / total) * 100)}</div>
            <div className="mt-2 text-[13px] text-ink-500">dos seus seguidores: {(BREAKDOWN_LABELS[maior.label] ?? maior.label).toLowerCase()}</div>
          </div>
          <div className="mt-6 flex h-3 gap-1 overflow-hidden rounded-full">
            {lista.map((r, i) => (
              <div key={r.label} className={`h-full rounded-full ${cores[i] ?? "bg-ink-100"}`} style={{ width: `${(r.value / total) * 100}%` }} />
            ))}
          </div>
          <div className="mt-auto grid grid-cols-3 gap-2.5 pt-6">
            {lista.map((r, i) => (
              <div key={r.label} className="painel-tile px-4 py-3.5" title={inteiro(r.value)}>
                <div className="flex items-center gap-1.5 text-[11px] text-ink-500">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${cores[i] ?? "bg-ink-100"}`} />
                  <span className="leading-tight">{BREAKDOWN_LABELS[r.label] ?? r.label}</span>
                </div>
                <div className="mt-1 text-[22px] font-semibold tracking-tight tabular-nums text-ink-900">{fmtPct((r.value / total) * 100)}</div>
                <div className="text-[11px] tabular-nums text-ink-400">{formatCount(r.value)}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ todos os posts

const COLUNAS = VIDEO_METRICS.filter((m) =>
  ["views", "reach", "likes", "comments", "shares", "saved", "reposts", "ig_reels_avg_watch_time", "reels_skip_rate"].includes(m.key)
);
const LIMITE_INICIAL = 10;

function TodosOsPosts({ posts }: { posts: PostRow[] }) {
  const [ordem, setOrdem] = useState("views");
  const [todos, setTodos] = useState(false);
  const ordenados = useMemo(() => [...posts].sort((a, b) => (valorPost(b, ordem) ?? -1) - (valorPost(a, ordem) ?? -1)), [posts, ordem]);
  const lista = todos ? ordenados : ordenados.slice(0, LIMITE_INICIAL);

  return (
    <Secao eyebrow="Todos os posts" titulo="Desempenho por post" sub="Clique no nome de uma coluna para ordenar. Números da última atualização com a Meta (aba Biblioteca).">
      <div className="painel-card overflow-hidden">
        {posts.length === 0 ? (
          <div className="p-6">
            <EmptyState title="Nenhum post ainda" description="Atualize na aba Biblioteca para ver o ranking." />
          </div>
        ) : (
          <>
            <div className="scrollbar-thin overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-[13px]">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-ink-400">
                    <th className="w-10 py-4 pl-6 pr-2 font-medium">#</th>
                    <th className="px-2 py-4 font-medium">Post</th>
                    {COLUNAS.map((c) => (
                      <th key={c.key} className="px-3 py-4 text-right font-medium">
                        <button
                          onClick={() => setOrdem(c.key)}
                          title={c.hint}
                          className={`rounded-full px-2 py-1 uppercase tracking-wider transition ${
                            ordem === c.key ? "bg-gold-100 font-semibold text-gold-800" : "hover:text-ink-800"
                          }`}
                        >
                          {c.label}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lista.map((p, i) => (
                    <tr key={p.id} className="border-t border-ink-100 transition hover:bg-gold-50/50">
                      <td className="py-3 pl-6 pr-2 tabular-nums text-ink-400">{i + 1}</td>
                      <td className="px-2 py-3">
                        <a href={p.permalink ?? undefined} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-ink-800 hover:text-gold-700">
                          <span className="block h-14 w-8 shrink-0 overflow-hidden rounded-lg bg-ink-100 ring-1 ring-ink-200/60">
                            {p.thumbnail_url && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={p.thumbnail_url} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                            )}
                          </span>
                          <span className="line-clamp-2 max-w-[260px] leading-snug">{tituloDoPost(p)}</span>
                        </a>
                      </td>
                      {COLUNAS.map((c) => (
                        <td key={c.key} className={`px-3 py-3 text-right tabular-nums ${ordem === c.key ? "font-semibold text-ink-900" : "text-ink-600"}`}>
                          {formatMetric(valorPost(p, c.key), c.unit)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {ordenados.length > LIMITE_INICIAL && (
              <div className="border-t border-ink-100 p-3 text-center">
                <button onClick={() => setTodos(!todos)} className="rounded-full px-5 py-2 text-[13px] font-medium text-ink-600 ring-1 ring-ink-200 transition hover:text-ink-900">
                  {todos ? "Mostrar só os 10 primeiros" : `Ver todos os ${ordenados.length} posts`}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Secao>
  );
}
