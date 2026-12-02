import { NextRequest, NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/apiError";
import { agenda, getByToken } from "@/lib/services/postagens";

export const dynamic = "force-dynamic";

/** A aba Agenda da página /postar/<token>: o token válido é a senha. */
export async function GET(_req: NextRequest, { params }: { params: { token: string } }) {
  try {
    await getByToken(params.token);
    return NextResponse.json(await agenda());
  } catch (err) {
    return apiErrorResponse(err);
  }
}
