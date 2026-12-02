"use client";

import { useEffect, useMemo, useState } from "react";
import { GlassCard } from "@/components/ui";
import PostCard from "@/components/PostCard";
import PostsPage from "@/components/PostsPage";
import ModelosPage from "@/components/ModelosPage";
import type { PostRow } from "@/lib/services/posts";

const nf = (n: number | null | undefined) =>
  n == null ? "—" : new Intl.NumberFormat("pt-BR", { notation: n >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
const n0 = (x: unknown) => (typeof x === "number" ? x : Number(x) || 0);

type Grupo = { id: string; titulo: string; resumo: string; posts: PostRow[] };

const TIPOS: { id: string; titulo: string; resumo: string }[] = [
  { id: "REELS", titulo: "Reels", resumo: "Os seus Reels, do que mais teve views pro que menos teve." },
  { id: "CAROUSEL_ALBUM", titulo: "Carrosséis", resumo: "Posts com várias imagens ou vídeos." },
  { id: "IMAGE", titulo: "Fotos", resumo: "Posts de uma imagem só." },
  { id: "VIDEO", titulo: "Vídeos", resumo: "Vídeos que não são Reels." },
];

/**
 * Biblioteca: os conteúdos do aluno no modelo dos cards de formato do Studio
 * (capas empilhadas + 6 números), e embaixo todos os posts com filtros.
 */
export default function BibliotecaPage() {
  const [posts, setPosts] = useState<PostRow[] | null>(null);
  const [conectado, setConectado] = useState(true);
  const [aberto, setAberto] = useState<Grupo | null>(null);

  // na primeira entrada os posts chegam em segundo plano: confere até aparecerem (máx. ~3 min)
  useEffect(() => {
    let vivo = true;
    let tentativas = 0;
    const buscar = () =>
      fetch("/api/posts")
        .then((r) => r.json())
        .then((d) => {
          if (!vivo) return;
          const lista: PostRow[] = d.posts ?? [];
          setPosts(lista);
          setConectado(d.conectado !== false);
          if (lista.length === 0 && d.tem_instagram && ++tentativas < 22) setTimeout(buscar, 8000);
        })
        .catch(() => vivo && setPosts([]));
    buscar();
    return () => {
      vivo = false;
    };
  }, []);

  const grupos = useMemo<Grupo[]>(() => {
    if (!posts) return [];
    const porViews = (a: PostRow, b: PostRow) => n0(b.views) - n0(a.views);
    const desde = Date.now() - 30 * 86400_000;
    const mes = posts.filter((p) => p.posted_at && new Date(p.posted_at).getTime() >= desde);
    const lista: Grupo[] = [];
    if (mes.length) lista.push({ id: "mes", titulo: "Últimos 30 dias", resumo: "Tudo o que você postou no último mês.", posts: [...mes].sort(porViews) });
    for (const t of TIPOS) {
      const doTipo = posts.filter((p) => p.media_type === t.id);
      if (doTipo.length) lista.push({ ...t, posts: [...doTipo].sort(porViews) });
    }
    return lista;
  }, [posts]);

  return (
    <div className="space-y-10">
      {/* modelos de edição: o formato, o mockup e o prompt pra copiar */}
      <ModelosPage />

      <section className="border-t border-gold-200/60 pt-10">
        <div className="mb-5">
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">
            Os seus <span className="gold-gradient-text">conteúdos</span>
          </h1>
          <p className="mt-1 text-sm text-ink-500">Os seus conteúdos agrupados por formato, com os números de cada um. Toque num card para ver post a post.</p>
        </div>
        {!conectado && (
          <p className="mb-4 rounded-xl border border-gold-200 bg-gold-50/60 px-4 py-2.5 text-xs text-ink-600">
            Por enquanto são os números públicos do seu perfil (views, curtidas e comentários). Alcance, salvamentos e compartilhamentos aparecem quando
            você liberar as suas métricas em <a href="/" className="font-semibold text-gold-700 underline">Minhas métricas</a>.
          </p>
        )}
        {posts === null ? (
          <GlassCard className="p-6 text-sm text-ink-500">Carregando…</GlassCard>
        ) : grupos.length === 0 ? (
          <GlassCard className="p-6 text-sm text-ink-500">
            Puxando os seus posts e as métricas de cada um na Meta. Na primeira vez leva um ou dois minutos…
          </GlassCard>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {grupos.map((g) => (
              <CardDoGrupo key={g.id} grupo={g} onAbrir={() => setAberto(g)} />
            ))}
          </div>
        )}
      </section>

      <PostsPage />

      {aberto && <Gaveta grupo={aberto} onFechar={() => setAberto(null)} />}
    </div>
  );
}

function resumoDoGrupo(posts: PostRow[]) {
  const soma = (k: "views" | "reach" | "saves" | "shares") => posts.reduce((a, p) => a + n0(p[k]), 0);
  const interacoes = posts.reduce((a, p) => a + (p.metrics?.total_interactions ?? n0(p.likes) + n0(p.comments) + n0(p.shares) + n0(p.saves)), 0);
  const views = soma("views");
  const base = soma("reach") || views;
  const qtd = posts.length || 1;
  return {
    views,
    media: Math.round(views / qtd),
    salvamentos: Math.round(soma("saves") / qtd),
    compart: Math.round(soma("shares") / qtd),
    engajamento: base ? (interacoes / base) * 100 : null,
  };
}

/** Mesmo modelo do card de formato do Studio: capas empilhadas, título, botão e 6 números. */
function CardDoGrupo({ grupo, onAbrir }: { grupo: Grupo; onAbrir: () => void }) {
  const capas = grupo.posts.filter((p) => p.thumbnail_url).slice(0, 5);
  const r = resumoDoGrupo(grupo.posts);
  const stats: [string, string][] = [
    ["views totais", nf(r.views)],
    ["posts", String(grupo.posts.length)],
    ["média/post", nf(r.media)],
    ["salv./post", nf(r.salvamentos)],
    ["compart./post", nf(r.compart)],
    ["engajamento", r.engajamento != null ? `${r.engajamento.toFixed(2).replace(".", ",")}%` : "—"],
  ];
  return (
    <GlassCard className="flex flex-col overflow-hidden p-0 transition hover:-translate-y-0.5 hover:shadow-goldGlow">
      <button onClick={onAbrir} className="relative block h-72 w-full overflow-hidden border-b border-gold-200/70 bg-gradient-to-b from-[#fbf7ee] to-white text-left">
        {capas.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-gold-500">sem capas</div>
        ) : (
          <div className="absolute inset-y-4 left-4 right-0">
            {capas.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.id}
                src={p.thumbnail_url!}
                alt=""
                loading="lazy"
                referrerPolicy="no-referrer"
                className="absolute top-0 h-full rounded-xl object-cover shadow-[0_10px_24px_rgba(120,90,30,0.22)] ring-1 ring-gold-200"
                style={{
                  left: i * 26,
                  aspectRatio: "9 / 16",
                  zIndex: 10 - i,
                  opacity: [1, 0.72, 0.48, 0.28, 0.14][i],
                  transform: `scale(${1 - i * 0.045})`,
                  transformOrigin: "left center",
                }}
              />
            ))}
          </div>
        )}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-white to-transparent" />
      </button>

      <div className="flex flex-1 flex-col p-4">
        <button onClick={onAbrir} className="text-left">
          <div className="line-clamp-2 text-sm font-semibold leading-snug text-ink-900">{grupo.titulo}</div>
          <p className="mt-1 line-clamp-2 text-xs text-ink-500">{grupo.resumo}</p>
        </button>
        <button onClick={onAbrir} className="btn-gold mt-3 w-full rounded-full py-2 text-xs font-semibold">
          Ver posts
        </button>
        <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-2">
          {stats.map(([label, valor]) => (
            <div key={label} className="min-w-0">
              <div className="truncate text-[12px] font-semibold text-ink-800">{valor}</div>
              <div className="truncate text-[9px] leading-tight text-ink-400">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}

/** Lateral com os posts do grupo, do que mais teve views pro que menos teve. */
function Gaveta({ grupo, onFechar }: { grupo: Grupo; onFechar: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onFechar]);
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink-900/30 backdrop-blur-sm" onClick={onFechar}>
      <div className="h-full w-full max-w-4xl overflow-y-auto bg-[#fbfaf7] p-5 shadow-2xl md:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">{grupo.posts.length} posts · por views</div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink-900">{grupo.titulo}</h2>
          </div>
          <button onClick={onFechar} className="rounded-full bg-ink-100 px-3 py-1.5 text-sm">
            ✕
          </button>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {grupo.posts.map((p, i) => (
            <PostCard key={p.id} post={p} posicao={i + 1} />
          ))}
        </div>
      </div>
    </div>
  );
}
