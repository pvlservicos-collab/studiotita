import { NextResponse } from "next/server";
import { queryOne } from "@/lib/db";
import { appUrl } from "@/lib/appUrl";
import { apiErrorResponse } from "@/lib/apiError";

export const dynamic = "force-dynamic";

/**
 * Aba Conector Claude do Studio. O Studio não tem login, então a chave do
 * conector (MCP_API_KEY) NUNCA sai daqui: a tela mostra o link com a chave
 * escondida e quando o Claude do Augusto usou o conector pela última vez.
 */
export async function GET() {
  try {
    const ultimo = await queryOne<{ quando: string | null }>(
      `select max(created_at) as quando from integration_logs where integration = 'claude_code'`
    ).catch(() => null);
    return NextResponse.json({
      url: `${appUrl()}/api/mcp?key=••••••••&client=augusto`,
      usado_em: ultimo?.quando ?? null,
    });
  } catch (err) {
    return apiErrorResponse(err);
  }
}
