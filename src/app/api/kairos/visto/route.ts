import { NextResponse } from "next/server";
import { markAllSeen } from "@/lib/services/bilbo";
import { apiErrorResponse } from "@/lib/apiError";

export const dynamic = "force-dynamic";

/** Abriu o Kairós ou fechou o aviso do canto: tudo visto (somem as bolinhas). */
export async function POST() {
  try {
    await markAllSeen();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
