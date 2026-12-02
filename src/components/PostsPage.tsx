"use client";

import { useEffect, useMemo, useState } from "react";
import { GlassCard, EmptyState, ProgressBar } from "@/components/ui";
import PostCard from "@/components/PostCard";
import SemInstagram from "@/components/SemInstagram";
import { METRICAS, PERIODOS, melhores, valor, type Metrica, type PeriodoId } from "@/lib/periodos";
import type { PostRow } from "@/lib/services/posts";

type Ordem = "recentes" | Metrica;
const ORDENS: { id: Ordem; label: string }[] = [
  { id: "recentes", label: "Mais recentes" },
  { id: "views", label: "Mais visualizações" },
  { id: "reach", label: "Maior alcance" },
  { id: "likes", label: "Mais curtidas" },
  { id: "comments", label: "Mais comentários" },
  { id: "shares", label: "Mais compartilhamentos" },
  { id: "saves", label: "Mais salvamentos" },
  { id: "engajamento", label: "Maior engajamento" },
];
type Tipo = "todos" | "reels" | "fotos";

const sel = "rounded-xl border border-ink-200 bg-white/70 px-3 py-2 text-sm text-ink-700 outline-none";

export default function PostsPage() {
  const [posts, setPosts] = useState<PostRow[] | null>(null);
  const [temInstagram, setTemInstagram] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [aba, setAba] = useState<"todos" | "melhores">("todos");
  const [ordem, setOrdem] = useState<Ordem>("recentes");
  const [tipo, setTipo] = useState<Tipo>("todos");
  const [periodo, setPeriodo] = useState<PeriodoId>("30d");
  const [metrica, setMetrica] = useState<Metrica>("views");
  const [top, setTop] = useState(10);
  const [busca, setBusca] = useState("");
  const [limite, setLimite] = useState(50);
  const [sincronizando, setSincronizando] = useState(false);
  const [resumo, setResumo] = useState<string | null>(null);

  async function carregar() {
    try {
      const r = await fetch("/api/posts");
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setPosts(d.posts);
      setTemInstagram(d.tem_instagram);
      setErro(null);
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function sincronizar() {
    setSincronizando(true);
    setResumo(null);
    try {
      const r = await fetch("/api/posts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ limite }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setResumo(`${d.lidos} posts atualizados${d.novos ? ` (${d.novos} novos)` : ""}.`);
      await carregar();
    } catch (e) {
      setResumo((e as Error).message);
    } finally {
      setSincronizando(false);
    }
  }

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return (posts ?? []).filter((p) => {
      if (tipo === "reels" && !(p.media_type === "REELS" || p.media_type === "VIDEO")) return false;
      if (tipo === "fotos" && !(p.media_type === "IMAGE" || p.media_type === "CAROUSEL_ALBUM")) return false;
      return !termo || (p.caption ?? "").toLowerCase().includes(termo);
    });
  }, [posts, tipo, busca]);

  const todos = useMemo(() => {
    if (ordem === "recentes") return filtrados;
    return [...filtrados].sort((a, b) => valor(b, ordem) - valor(a, ordem));
  }, [filtrados, ordem]);
  const recorte = useMemo(() => melhores([...filtrados], periodo, metrica, top || undefined), [filtrados, periodo, metrica, top]);
  const lista = aba === "melhores" ? recorte.posts : todos;

  if (!temInstagram) {
    return (
      <div className="space-y-6">
        <Titulo />
        <SemInstagram />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Titulo />
        <div className="flex items-center overflow-hidden rounded-xl">
          <select
            value={limite}
            onChange={(e) => setLimite(Number(e.target.value))}
            className="h-full border border-r-0 border-gold-300 bg-white/80 px-2 py-2 text-sm text-ink-700 outline-none"
            title="Quantos posts recentes buscar"
          >
            {[25, 50, 100, 200].map((n) => (
              <option key={n} value={n}>
                {n} posts
              </option>
            ))}
          </select>
          <button onClick={sincronizar} disabled={sincronizando} className="btn-gold px-4 py-2 text-sm font-semibold">
            {sincronizando ? "Atualizando…" : "Atualizar com o Instagram"}
          </button>
        </div>
      </div>

      {sincronizando && (
        <div>
          <ProgressBar progress={0} indeterminate />
          <p className="mt-1 text-xs text-ink-400">Buscando os posts e os números de cada um na Meta. Com 100+ posts leva alguns minutos.</p>
        </div>
      )}
      {resumo && !sincronizando && <p className="text-xs text-ink-500">{resumo}</p>}
      {erro && <GlassCard className="p-4 text-sm text-rose-700">{erro}</GlassCard>}

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1 rounded-full bg-white/60 p-1">
          {[
            { id: "todos" as const, label: "Todos os posts" },
            { id: "melhores" as const, label: "Melhores do período" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setAba(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${aba === t.id ? "btn-gold" : "text-ink-500 hover:bg-white hover:text-ink-800"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <select value={tipo} onChange={(e) => setTipo(e.target.value as Tipo)} className={sel}>
          <option value="todos">Reels, fotos e carrosséis</option>
          <option value="reels">Só reels</option>
          <option value="fotos">Só fotos e carrosséis</option>
        </select>
        {aba === "todos" ? (
          <select value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)} className={sel}>
            {ORDENS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <>
            <select value={periodo} onChange={(e) => setPeriodo(e.target.value as PeriodoId)} className={sel}>
              {PERIODOS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <select value={metrica} onChange={(e) => setMetrica(e.target.value as Metrica)} className={sel}>
              {METRICAS.map((m) => (
                <option key={m.id} value={m.id}>
                  por {m.label}
                </option>
              ))}
            </select>
            <select value={top} onChange={(e) => setTop(Number(e.target.value))} className={sel}>
              {[10, 20, 50, 0].map((n) => (
                <option key={n} value={n}>
                  {n ? `Top ${n}` : "Todos do período"}
                </option>
              ))}
            </select>
          </>
        )}
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar na legenda…" className="campo min-w-[200px] flex-1 !w-auto" />
      </div>

      {aba === "melhores" && (
        <p className="text-xs text-ink-500">
          {recorte.noPeriodo} posts no período, mostrando {lista.length} por {METRICAS.find((m) => m.id === metrica)?.label.toLowerCase()}.
          {recorte.incompleto && " O período pode estar incompleto: atualize mais posts para cobrir as datas mais antigas."}
        </p>
      )}

      {!posts && !erro ? (
        <div className="p-8 text-center text-sm text-ink-400">Carregando posts…</div>
      ) : posts && posts.length === 0 ? (
        <EmptyState title="Nenhum post ainda" description="Clique em “Atualizar com o Instagram” para trazer os seus posts e os números de cada um." />
      ) : lista.length === 0 ? (
        <EmptyState title="Nenhum post com esse filtro" description="Troque o período, o tipo ou a busca." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {lista.map((p, i) => (
            <PostCard key={p.id} post={p} posicao={aba === "melhores" ? i + 1 : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

function Titulo() {
  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight text-ink-900">Todos os posts</h2>
      <p className="mt-1 text-sm text-ink-500">Os seus posts do Instagram com os números da Meta. Atualiza sozinho todo dia.</p>
    </div>
  );
}
