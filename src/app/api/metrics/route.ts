import { NextRequest, NextResponse } from "next/server";
import { fetchAccountMetrics } from "@/lib/meta";
import { apiErrorResponse } from "@/lib/apiError";

export const dynamic = "force-dynamic";

/** Métricas da conta ao vivo da Meta. ?days=1..90 (padrão 30; acima de 30, em blocos somados). */
export async function GET(req: NextRequest) {
  try {
    const days = Number(new URL(req.url).searchParams.get("days") || 30);
    const metrics = await fetchAccountMetrics(days);
    return NextResponse.json({ metrics });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
