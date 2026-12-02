import { NextRequest, NextResponse } from "next/server";
import { guardarCapasQueFaltam } from "@/lib/services/videos";
import { apiErrorResponse } from "@/lib/apiError";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

/**
 * Guarda no Blob as capas dos posts do Augusto que ainda não têm cópia (o link
 * da Meta vence em poucos dias e a Biblioteca ficava com capas em branco).
 * { max?: número por rodada, padrão 80 } → { guardadas, faltam, falhas }.
 * A sincronização diária já faz isso sozinha para os posts que ela traz.
 */
export async function POST(req: NextRequest) {
  try {
    const { max } = await req.json().catch(() => ({}));
    return NextResponse.json(await guardarCapasQueFaltam(Math.min(Math.max(Number(max) || 80, 1), 200)));
  } catch (err) {
    return apiErrorResponse(err);
  }
}
