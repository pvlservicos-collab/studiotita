import { NextRequest, NextResponse } from "next/server";
import { addCompetitors } from "@/lib/services/competitors";
import { MAX_WATCH, listWatched, pararDeVigiar } from "@/lib/services/bilbo";
import { apiErrorResponse } from "@/lib/apiError";

export const dynamic = "force-dynamic";
// buscar cada perfil novo na Meta (posts + métricas) leva alguns segundos por @
export const maxDuration = 300;

/** { input: "@a @b ou links" } → passa a vigiar (e entra em Concorrência). */
export async function POST(req: NextRequest) {
  try {
    const { input } = await req.json().catch(() => ({}));
    if ((await listWatched()).length >= MAX_WATCH) {
      return NextResponse.json({ error: `O Kairós já vigia o máximo de ${MAX_WATCH} perfis. Tire um antes de adicionar.` }, { status: 400 });
    }
    const r = await addCompetitors(String(input ?? ""));
    return NextResponse.json({ resultado: r.map((x) => ({ username: x.username, ok: x.ok, ...(x.ok ? {} : { erro: (x as { error?: string }).error }) })) });
  } catch (err) {
    return apiErrorResponse(err);
  }
}

/** ?id= → para de vigiar (o perfil continua em Concorrência, com o histórico). */
export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Falta o id." }, { status: 400 });
    await pararDeVigiar(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
