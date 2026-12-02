/** Recortes de "Melhores posts" e métricas de ranking da aba Posts. */
import type { PostRow } from "@/lib/services/posts";

export type PeriodoId = "30d" | "mes_passado" | "trimestre" | "semestre";

export const PERIODOS: { id: PeriodoId; label: string }[] = [
  { id: "30d", label: "Últimos 30 dias" },
  { id: "mes_passado", label: "Mês passado" },
  { id: "trimestre", label: "Trimestre (90 dias)" },
  { id: "semestre", label: "Semestre (180 dias)" },
];

export function intervalo(id: PeriodoId, agora = new Date()) {
  if (id === "mes_passado") {
    return { de: new Date(agora.getFullYear(), agora.getMonth() - 1, 1), ate: new Date(agora.getFullYear(), agora.getMonth(), 1) };
  }
  const dias = id === "30d" ? 30 : id === "trimestre" ? 90 : 180;
  return { de: new Date(agora.getTime() - dias * 86400000), ate: agora };
}

export type Metrica = "views" | "reach" | "saves" | "shares" | "comments" | "likes" | "engajamento";

export const METRICAS: { id: Metrica; label: string }[] = [
  { id: "views", label: "Visualizações" },
  { id: "reach", label: "Alcance" },
  { id: "saves", label: "Salvamentos" },
  { id: "shares", label: "Compartilhamentos" },
  { id: "comments", label: "Comentários" },
  { id: "likes", label: "Curtidas" },
  { id: "engajamento", label: "Engajamento (%)" },
];

/** Engajamento = interações ÷ alcance. */
export function valor(p: PostRow, m: Metrica): number {
  const n = (x: unknown) => (typeof x === "number" ? x : Number(x) || 0);
  if (m === "engajamento") {
    const interacoes = p.metrics?.total_interactions ?? n(p.likes) + n(p.comments) + n(p.shares) + n(p.saves);
    const base = n(p.reach) || n(p.views);
    return base ? (interacoes / base) * 100 : 0;
  }
  return n(p[m]);
}

export function melhores(posts: PostRow[], periodo: PeriodoId, metrica: Metrica, top?: number) {
  const { de, ate } = intervalo(periodo);
  const noPeriodo = posts.filter((p) => {
    const d = p.posted_at ? new Date(p.posted_at) : null;
    return d && d >= de && d < ate;
  });
  const ordenados = noPeriodo.sort((a, b) => valor(b, metrica) - valor(a, metrica));
  // o período pode estar incompleto se os posts mais antigos ainda não foram puxados
  const maisAntigo = posts.reduce<Date | null>((min, p) => {
    const d = p.posted_at ? new Date(p.posted_at) : null;
    return d && (!min || d < min) ? d : min;
  }, null);
  return { posts: top ? ordenados.slice(0, top) : ordenados, noPeriodo: noPeriodo.length, incompleto: !maisAntigo || maisAntigo > de };
}
