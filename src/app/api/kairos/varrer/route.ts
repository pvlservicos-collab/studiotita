import { NextResponse } from "next/server";
import { scan } from "@/lib/services/bilbo";
import { apiErrorResponse } from "@/lib/apiError";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Botão "Atualizar agora" do Kairós: a mesma varredura do cron diário. */
export async function POST() {
  try {
    const r = await scan();
    return NextResponse.json({ ...r, relatorio: r.vigiados });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
