import { NextRequest, NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/apiError";
import { gerarCampo, getByToken, publicView } from "@/lib/services/postagens";

export const dynamic = "force-dynamic";
// transcrever o vídeo no Gemini pode levar 1 a 2 minutos na primeira vez
export const maxDuration = 300;

/** Botão "Gerar" da página do link (fora do Claude): escreve o campo a partir da fala do vídeo. */
export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const { campo } = await req.json().catch(() => ({}));
    const p = await getByToken(params.token);
    await gerarCampo(p.id, campo);
    return NextResponse.json(await publicView(params.token));
  } catch (err) {
    return apiErrorResponse(err);
  }
}
