import { GlassCard } from "@/components/ui";
import { formatCount, formatDuration, formatShort } from "@/lib/metricLabels";
import type { PostRow } from "@/lib/services/posts";

function data(d: string | null) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(new Date(d));
}

const TIPO: Record<string, string> = { REELS: "reel", VIDEO: "vídeo", IMAGE: "foto", CAROUSEL_ALBUM: "carrossel" };

/** Card vertical estilo Instagram: métricas no topo, capa 9:16 e legenda embaixo. */
export default function PostCard({ post, posicao }: { post: PostRow; posicao?: number }) {
  const m = post.metrics ?? {};
  return (
    <div className="relative">
      {posicao != null && (
        <span className="absolute -left-1.5 -top-1.5 z-10 flex h-6 min-w-6 items-center justify-center rounded-full bg-ink-900 px-1.5 text-[11px] font-semibold text-white shadow">
          {posicao}
        </span>
      )}
      <GlassCard strong className="flex h-full flex-col overflow-hidden">
        <div className="space-y-1.5 px-3 pb-2 pt-3">
          <div className="flex justify-between gap-1.5 text-ink-800">
            <Stat icone={<Olho />} valor={post.views} titulo="Visualizações" />
            <Stat icone={<Coracao />} valor={post.likes} titulo="Curtidas" />
            <Stat icone={<Balao />} valor={post.comments} titulo="Comentários" />
            <Stat icone={<Marcador />} valor={post.saves} titulo="Salvamentos" />
          </div>
          <div className="flex min-h-[15px] flex-wrap gap-x-2 gap-y-0.5 text-[10.5px] text-ink-400">
            {post.shares != null && <span title={`Compartilhamentos: ${formatCount(post.shares, false)}`}>↗ {formatShort(post.shares)}</span>}
            {post.reach != null && <span title={`Alcance: ${formatCount(post.reach, false)}`}>alc. {formatShort(post.reach)}</span>}
            {m.ig_reels_avg_watch_time != null && <span title="Tempo médio assistido">⏱ {formatDuration(m.ig_reels_avg_watch_time)}</span>}
            {m.reels_skip_rate != null && <span title="Pularam nos primeiros segundos">pulo {Math.round(m.reels_skip_rate)}%</span>}
          </div>
        </div>

        <a href={post.permalink ?? undefined} target="_blank" rel="noopener noreferrer" className="group relative block aspect-[9/16] w-full overflow-hidden bg-ink-100">
          {post.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.thumbnail_url}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-ink-400">sem capa</div>
          )}
          <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10.5px] font-medium text-white backdrop-blur">
            {data(post.posted_at)}
          </span>
          {post.media_type && TIPO[post.media_type] && (
            <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10.5px] font-semibold text-ink-700 shadow">
              {TIPO[post.media_type]}
            </span>
          )}
        </a>

        <p className="line-clamp-2 min-h-[2.5rem] px-3 py-2 text-xs leading-snug text-ink-700">
          {post.caption || <span className="text-ink-400">Sem legenda</span>}
        </p>
      </GlassCard>
    </div>
  );
}

function Stat({ icone, valor, titulo }: { icone: React.ReactNode; valor: number | null; titulo: string }) {
  return (
    <div
      className="flex items-center gap-1 whitespace-nowrap"
      title={valor == null ? `${titulo}: a Meta não informa` : `${titulo}: ${formatCount(valor, false)}`}
    >
      <span className="text-ink-500">{icone}</span>
      <span className={`text-xs font-semibold ${valor == null ? "text-ink-300" : ""}`}>{formatShort(valor)}</span>
    </div>
  );
}

const p = {
  width: 14,
  height: 14,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
const Olho = () => (
  <svg {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
const Coracao = () => (
  <svg {...p}>
    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />
  </svg>
);
const Balao = () => (
  <svg {...p}>
    <path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5Z" />
  </svg>
);
const Marcador = () => (
  <svg {...p}>
    <path d="m19 21-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
  </svg>
);
