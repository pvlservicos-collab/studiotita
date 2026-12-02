import { NextRequest, NextResponse } from "next/server";
import { listVideos, syncVideosFromMeta } from "@/lib/services/videos";
import { apiErrorResponse } from "@/lib/apiError";

// Sincronizar 100+ posts com as métricas de cada um leva mais que o padrão.
export const maxDuration = 300;
export const dynamic = "force-dynamic";

/**
 * Mesmo formato do /api/posts do App do Aluno, pras telas copiadas de lá
 * (Biblioteca e Posts). Os posts são os vídeos do próprio Augusto.
 */
export async function GET() {
  try {
    // só o que veio do Instagram (vídeo subido à mão não é post)
    const posts = (await listVideos({ scope: "own" })).filter((v) => v.ig_media_id);
    return NextResponse.json({ posts, tem_instagram: true, conectado: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

// uma atualização por vez (a aba pode estar aberta duas vezes)
let emAndamento = false;

/** { limite: 25 | 50 | 100 | 200 } — puxa os posts mais recentes com as métricas. */
export async function POST(req: NextRequest) {
  if (emAndamento) return NextResponse.json({ error: "Já está atualizando. Espere terminar." }, { status: 429 });
  emAndamento = true;
  try {
    const { limite } = await req.json().catch(() => ({}));
    const r = await syncVideosFromMeta([25, 50, 100, 200].includes(limite) ? limite : 50);
    return NextResponse.json({ lidos: r.total, novos: r.created });
  } catch (err) {
    return apiErrorResponse(err);
  } finally {
    emAndamento = false;
  }
}
