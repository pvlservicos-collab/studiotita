/**
 * Postador dentro do Claude (MCP App): a mesma tela de "Novo reel" do
 * public/postar.html abre do lado da conversa, com as abas Postar e Agenda.
 *
 * - postador            → abre a tela (o Claude chama quando o Augusto diz "postar" / "postador")
 * - agendar_postagem    → o Claude programa sozinho, sem clique (pedido do Augusto)
 * - atualizar_postagem  → o Claude preenche campos (é o que os botões "Gerar com Claude" pedem)
 * - transcricao_da_postagem → a fala do vídeo, base para legenda e primeiro comentário
 * - postador_app        → só a tela usa (salvar, postar, agendar, cancelar, agenda)
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { appUrl } from "@/lib/appUrl";
import { toApiError } from "@/lib/apiError";
import { getActor } from "@/mcp/actor";
import {
  agenda,
  apagarById,
  cancelarById,
  publicarById,
  rascunhoAtual,
  transcricaoById,
  updateById,
  viewById,
  type CamposPostagem,
} from "@/lib/services/postagens";

const UI = "ui://postador/app.html";
const MIME = "text/html;profile=mcp-app";
const abreTela = { ui: { resourceUri: UI }, "ui/resourceUri": UI };
const soTela = { ui: { resourceUri: UI, visibility: ["app"] }, "ui/resourceUri": UI };

function ok(value: unknown, texto?: string) {
  return {
    content: [{ type: "text" as const, text: texto ?? JSON.stringify(value, null, 2) }],
    structuredContent: value as Record<string, unknown>,
  };
}
function fail(err: unknown) {
  const { body } = toApiError(err);
  return { isError: true, content: [{ type: "text" as const, text: (body as { error?: string }).error ?? String(err) }] };
}
const run = <A>(fn: (a: A) => Promise<ReturnType<typeof ok>>) =>
  (async (a: A) => {
    try {
      return await fn(a);
    } catch (e) {
      return fail(e);
    }
  }) as any;

/** O HTML da tela: o mesmo arquivo do link /postar/<token>. */
async function telaHtml() {
  try {
    return await readFile(path.join(process.cwd(), "public", "postar.html"), "utf-8");
  } catch {
    const r = await fetch(`${appUrl()}/postar.html`, { cache: "no-store" });
    if (!r.ok) throw new Error("Não consegui carregar a tela do Postador.");
    return r.text();
  }
}

const camposSchema = {
  legenda: z.string().optional(),
  titulo: z.string().optional().describe("Nome interno (só o Augusto vê)"),
  nome_do_audio: z.string().optional().describe("Renomeia o áudio original"),
  primeiro_comentario: z.string().optional(),
  colaboradores: z.array(z.string()).optional().describe("Até 3 @"),
  marcar_pessoas: z.array(z.string()).optional().describe("Até 20 @"),
  mostrar_no_feed: z.boolean().optional(),
  permitir_comentarios: z.boolean().optional(),
};
type Campos = { legenda?: string; titulo?: string; nome_do_audio?: string; primeiro_comentario?: string; colaboradores?: string[]; marcar_pessoas?: string[]; mostrar_no_feed?: boolean; permitir_comentarios?: boolean };
const toCampos = (a: Campos): CamposPostagem => ({
  caption: a.legenda,
  title: a.titulo,
  audio_name: a.nome_do_audio,
  first_comment: a.primeiro_comentario,
  collaborators: a.colaboradores,
  user_tags: a.marcar_pessoas,
  share_to_feed: a.mostrar_no_feed,
  comments_enabled: a.permitir_comentarios,
});

export function registerPostador(server: McpServer) {
  const vps = process.env.VPS_VIDEOS_URL?.replace(/\/+$/, "");
  const dominios = vps ? [new URL(vps).origin] : [];

  server.registerResource("Postador", UI, { mimeType: MIME, description: "Tela de Novo reel (Postar e Agenda)" }, async () => ({
    contents: [
      {
        uri: UI,
        mimeType: MIME,
        text: await telaHtml(),
        // a tela toca o vídeo e envia o arquivo direto para a VPS
        _meta: { ui: { csp: { connectDomains: dominios, resourceDomains: dominios }, prefersBorder: false } },
      },
    ],
  }));

  server.registerTool(
    "postador",
    {
      title: "Postador (postar no Instagram)",
      description:
        "POSTAR / POSTADOR: abre aqui no Claude a tela de Novo reel do Instagram do Augusto, com as abas Postar e Agenda. " +
        "Use sempre que ele disser 'postar', 'posta esse vídeo', 'chama o postador', 'abre o postador' ou pedir para ver a agenda de posts. " +
        "Sem id abre o rascunho mais recente (ou um novo). Com aba='agenda' abre direto na agenda. " +
        "Na tela ele envia o vídeo, escolhe a capa, edita os campos e clica em Compartilhar ou Programar; cada campo tem 'Gerar com Claude'. Ao abrir com vídeo e legenda vazia, a tela já pede sozinha uma descrição de 1 linha (pela fala do vídeo): escreva e salve com atualizar_postagem. Nunca publique: quem aprova e posta é o Augusto, no botão.",
      inputSchema: {
        id: z.string().optional().describe("id da postagem (de preparar_postagem). Vazio = rascunho mais recente"),
        aba: z.enum(["postar", "agenda"]).optional(),
      },
      _meta: abreTela,
    },
    run(async (a: { id?: string; aba?: "postar" | "agenda" }) => {
      const id = a.id ?? (await rascunhoAtual(`claude:${getActor()}`)).id;
      const v = await viewById(id);
      return ok({ aba: a.aba ?? "postar", ...v }, `Postador aberto (postagem ${id}, status ${v.postagem.status}). Link fora do Claude: ${v.link}`);
    })
  );

  server.registerTool(
    "agendar_postagem",
    {
      title: "Postador: programar uma postagem (sem clique)",
      description:
        "Programa a publicação de uma postagem que já tem vídeo, para a data/hora pedida. O Augusto autorizou o Claude a agendar sozinho: " +
        "use quando ele pedir para agendar/programar. Mínimo 5 minutos à frente e até a validade do link (14 dias). " +
        "Pode mandar campos junto (legenda etc.) que são salvos antes. Para desfazer, cancelar=true.",
      inputSchema: {
        id: z.string(),
        quando: z.string().optional().describe("Data e hora ISO 8601 com fuso, ex.: 2026-12-05T19:00:00-03:00"),
        cancelar: z.boolean().optional().describe("true = cancela o agendamento (volta a rascunho)"),
        ...camposSchema,
      },
      _meta: abreTela,
    },
    run(async (a: Campos & { id: string; quando?: string; cancelar?: boolean }) => {
      if (a.cancelar) return ok({ aba: "agenda", ...(await cancelarById(a.id)) }, "Agendamento cancelado.");
      if (!a.quando) throw new Error("Diga quando: data e hora em ISO 8601 (ex.: 2026-12-05T19:00:00-03:00).");
      const campos = toCampos(a);
      if (Object.values(campos).some((v) => v !== undefined)) await updateById(a.id, campos);
      const v = await publicarById(a.id, a.quando);
      return ok({ aba: "agenda", ...v }, `Programado para ${new Date(v.postagem.scheduled_at!).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })} no @${v.conta}.`);
    })
  );

  server.registerTool(
    "apagar_postagem",
    {
      title: "Postador: apagar uma postagem (também do Instagram)",
      description:
        "Apaga uma postagem. Se já foi publicada, APAGA O POST DO INSTAGRAM (não tem volta). Se está agendada ou em rascunho, só descarta. " +
        "Só use quando o Augusto pedir com todas as letras para apagar ESTE post: antes, mostre qual é (data, começo da legenda, link) e espere ele confirmar. " +
        "Nunca apague por conta própria nem em lote.",
      inputSchema: {
        id: z.string(),
        confirmado: z.literal(true).describe("Só true depois que o Augusto confirmou na conversa qual post apagar."),
      },
      annotations: { destructiveHint: true },
    },
    run(async (a: { id: string }) => {
      const r = await apagarById(a.id);
      return ok(r, r.instagram ? `Apagado do Instagram (${r.instagram}).` : "Postagem descartada (não tinha saído no Instagram).");
    })
  );

  server.registerTool(
    "atualizar_postagem",
    {
      title: "Postador: preencher campos da postagem",
      description:
        "Preenche/edita os campos de uma postagem (legenda, primeiro comentário, nome do áudio, título, colaboradores, marcações, feed, comentários). " +
        "É o que os botões 'Gerar com Claude' da tela pedem: leia a fala com transcricao_da_postagem, escreva no tom do Augusto e salve aqui. " +
        "A tela aberta atualiza sozinha. Não publica.",
      inputSchema: { id: z.string(), ...camposSchema },
    },
    run(async (a: Campos & { id: string }) => {
      const v = await updateById(a.id, toCampos(a));
      return ok({ id: a.id, status: v.postagem.status, legenda: v.postagem.caption }, "Campos salvos. A tela do Postador já mostra.");
    })
  );

  server.registerTool(
    "transcricao_da_postagem",
    {
      title: "Postador: a fala do vídeo da postagem",
      description: "Transcreve (Gemini) o que é falado no vídeo da postagem, para gerar legenda, gancho, primeiro comentário ou nome do áudio. Fica guardada: chamar de novo é instantâneo.",
      inputSchema: { id: z.string() },
    },
    run(async (a: { id: string }) => ok(await transcricaoById(a.id)))
  );

  server.registerTool(
    "postador_app",
    {
      title: "Postador (uso interno da tela)",
      description: "Usada só pela tela do Postador.",
      inputSchema: {
        acao: z.enum(["ver", "salvar", "publicar", "cancelar", "agenda", "apagar"]),
        id: z.string().optional(),
        campos: z.record(z.any()).optional(),
        quando: z.string().nullable().optional(),
      },
      _meta: soTela,
    },
    run(async (a: { acao: string; id?: string; campos?: CamposPostagem; quando?: string | null }) => {
      if (a.acao === "agenda") return ok(await agenda());
      if (!a.id) throw new Error("Falta o id da postagem.");
      if (a.acao === "salvar") return ok(await updateById(a.id, a.campos ?? {}));
      if (a.acao === "publicar") return ok(await publicarById(a.id, a.quando ?? null));
      if (a.acao === "cancelar") return ok(await cancelarById(a.id));
      if (a.acao === "apagar") return ok(await apagarById(a.id));
      return ok(await viewById(a.id));
    })
  );
}
