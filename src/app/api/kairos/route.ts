import { NextRequest, NextResponse } from "next/server";
import { novidadesKairos, viralizadosDaSemana, visaoGeral } from "@/lib/services/bilbo";
import { apiErrorResponse } from "@/lib/apiError";

export const dynamic = "force-dynamic";

/**
 * Tela do Kairós, no mesmo formato do App do Aluno. ?dias=7|14|30.
 * ?so=novidades: só o número da bolinha do menu.
 * ?so=aviso: o número + o top 5 da semana (a bolinha do Kairós no canto da tela).
 */
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    if (sp.get("so") === "novidades") return NextResponse.json({ novidades: await novidadesKairos() });
    if (sp.get("so") === "aviso") {
      const n = await novidadesKairos();
      return NextResponse.json({ novidades: n, top: n > 0 ? await viralizadosDaSemana(5) : [] });
    }
    return NextResponse.json(await visaoGeral(Number(sp.get("dias")) || 7));
  } catch (err) {
    return apiErrorResponse(err);
  }
}
