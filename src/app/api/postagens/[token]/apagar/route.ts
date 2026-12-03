import { NextRequest, NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/apiError";
import { apagarPorToken } from "@/lib/services/postagens";

export const dynamic = "force-dynamic";

/** Botão Apagar da Agenda na página do link: só a postagem deste link (se publicada, apaga do Instagram). */
export async function POST(_req: NextRequest, { params }: { params: { token: string } }) {
  try {
    return NextResponse.json(await apagarPorToken(params.token));
  } catch (err) {
    return apiErrorResponse(err);
  }
}
