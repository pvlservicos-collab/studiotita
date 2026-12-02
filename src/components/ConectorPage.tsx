"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui";
import KairosIcone from "@/components/bilbo/KairosIcone";

/**
 * Aba Conector Claude. O aluno conecta uma vez: o link é criado na primeira visita
 * (POST /api/conector) e fica o mesmo até ele trocar. Cada link abre só os dados
 * de quem é dono dele — as ferramentas do conector (src/mcp/ferramentas.ts) não
 * recebem id de aluno, tudo sai da chave.
 */

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // sem permissão de clipboard: plano B com textarea
    const t = document.createElement("textarea");
    t.value = texto;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

function BotaoCopiar({ texto, rotulo = "Copiar", className = "" }: { texto: string; rotulo?: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        if (await copiar(texto)) {
          setOk(true);
          setTimeout(() => setOk(false), 2000);
        }
      }}
      className={className}
    >
      {ok ? "Copiado ✓" : rotulo}
    </button>
  );
}

const PODERES: { titulo: string; icone: string; texto: string; perguntas: string[] }[] = [
  {
    titulo: "O que viralizou nos concorrentes",
    icone: "kairos",
    texto: "Os vídeos que o Kairós viu estourar, com link do Instagram, views, curtidas, comentários, legenda e quantas vezes passaram do normal do perfil.",
    perguntas: ["O que viralizou nos meus concorrentes essa semana?", "Me mostra os 5 vídeos que mais estouraram e o que eles têm em comum"],
  },
  {
    titulo: "Seus concorrentes",
    icone: "👥",
    texto: "Adicione, troque ou tire os perfis que o Kairós vigia pra você e veja o raio-x de cada um: seguidores, views típicas e os reels mais engajados.",
    perguntas: ["Adiciona o @perfil nos meus concorrentes", "Troca o @perfil1 pelo @perfil2 no Kairós", "Faz o raio-x do @perfil"],
  },
  {
    titulo: "Todas as suas métricas",
    icone: "📊",
    texto: "Alcance, views, interações, visitas, cliques no link, seguidores ganhos e perdidos, público e cada post com views, salvamentos, compartilhamentos e retenção.",
    perguntas: ["Como foi meu Instagram nos últimos 28 dias?", "Quais foram meus 5 melhores reels do mês e por quê?"],
  },
  {
    titulo: "Os prompts da Biblioteca",
    icone: "🎬",
    texto: "Os 10 modelos de edição com o prompt completo. O Claude escolhe o formato certo pro seu vídeo e já te entrega o prompt pronto.",
    perguntas: ["Qual modelo de edição combina com um vídeo de pergunta e resposta?", "Me passa o prompt do modelo 06"],
  },
];

export default function ConectorPage() {
  const [url, setUrl] = useState<string | null>(null);
  const [usadoEm, setUsadoEm] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  // Studio sem login: a chave do conector não aparece na tela (fica no MCP_API_KEY da Vercel)
  useEffect(() => {
    fetch("/api/conector")
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || "Não foi possível ler o conector.");
        setUrl(d.url);
        setUsadoEm(d.usado_em);
      })
      .catch((err) => setErro((err as Error).message));
  }, []);

  return (
    <div className="space-y-8">
      {/* topo */}
      <section className="grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Conector Claude</div>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
            Conecte uma vez. <span className="gold-gradient-text">Pergunte quando quiser.</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ink-500">
            Com o conector, o seu Claude enxerga o seu Instagram, os concorrentes que o Kairós vigia pra você e os prompts da Biblioteca. Você conversa
            com ele no claude.ai, no computador ou no celular.
          </p>
        </div>

        {/* o link */}
        <GlassCard strong className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm font-semibold text-ink-900">Seu link do conector</div>
            {url && (
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${usadoEm ? "bg-emerald-100 text-emerald-700" : "bg-ink-100 text-ink-500"}`}>
                {usadoEm ? `Conectado · usado em ${new Date(usadoEm).toLocaleDateString("pt-BR")}` : "Ainda não conectado"}
              </span>
            )}
          </div>
          {url ? (
            <>
              <div className="mt-3 select-all break-all rounded-lg bg-ink-50 px-3 py-2.5 font-mono text-[11px] text-ink-700">{url}</div>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-400">
                A chave do link fica guardada com a equipe e não aparece nesta tela: quem tiver o link completo enxerga e mexe no Studio. Se precisar
                conectar um Claude novo, peça o link pra equipe.
              </p>
            </>
          ) : erro ? null : (
            <div className="mt-3 h-20 animate-pulse rounded-lg bg-ink-100" />
          )}
          {erro && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{erro}</p>}
        </GlassCard>
      </section>

      {/* passo a passo */}
      <section>
        <h2 className="text-lg font-semibold text-ink-900">Como conectar (uma vez só)</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["1", "Peça o link", "O link completo (com a chave) fica com a equipe."],
            ["2", "Abra os conectores", "No Claude (claude.ai ou o app no computador): Configurações → Conectores."],
            ["3", "Adicione", "Clique em Adicionar conector personalizado. Nome: Ascensão Titã. URL: cole o link. Deixe o resto em branco."],
            ["4", "Pronto", "Numa conversa nova, confira se o Ascensão Titã está ligado no botão de ferramentas e pergunte. Vale também no celular."],
          ].map(([n, t, d]) => (
            <GlassCard key={n} className="p-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold-400 text-sm font-bold text-[#2b2306]">{n}</div>
              <div className="mt-2 text-sm font-semibold text-ink-900">{t}</div>
              <div className="mt-0.5 text-xs leading-snug text-ink-500">{d}</div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* o que o Claude faz */}
      <section>
        <h2 className="text-lg font-semibold text-ink-900">O que o seu Claude passa a fazer</h2>
        <p className="mt-1 text-xs text-ink-500">Copie uma pergunta e cole na conversa com o Claude.</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {PODERES.map((p) => (
            <GlassCard key={p.titulo} className="flex flex-col p-5">
              <div className="flex items-center gap-2.5">
                {p.icone === "kairos" ? <KairosIcone size={28} /> : <span className="text-2xl leading-none">{p.icone}</span>}
                <div className="text-sm font-semibold text-ink-900">{p.titulo}</div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ink-500">{p.texto}</p>
              <ul className="mt-3 space-y-1.5">
                {p.perguntas.map((q) => (
                  <li key={q} className="flex items-center justify-between gap-2 rounded-lg bg-white/60 px-3 py-2 ring-1 ring-ink-100">
                    <span className="text-xs text-ink-700">“{q}”</span>
                    <BotaoCopiar texto={q} className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold text-gold-700 ring-1 ring-gold-300 hover:bg-white" />
                  </li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* privacidade */}
      <GlassCard className="flex items-start gap-3 p-5">
        <span className="text-2xl leading-none">🔒</span>
        <div className="text-xs leading-relaxed text-ink-600">
          <div className="text-sm font-semibold text-ink-900">Só os seus dados</div>
          O link do conector abre só a sua conta: o seu Instagram, os seus concorrentes e a Biblioteca. Ninguém puxa os seus números sem a chave do conector.
          Dos concorrentes, o Kairós só traz o que a Meta deixa público (views, curtidas e comentários dos
          posts), nunca as métricas internas da conta deles.
        </div>
      </GlassCard>

      {/* skills */}
      <GlassCard className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-semibold text-ink-900">Vai editar com os prompts da Biblioteca?</div>
          <div className="text-xs text-ink-500">Os prompts chamam as 7 skills de edição pelo nome. Baixe o ZIP e peça pro Claude Code instalar.</div>
        </div>
        <a href="/arquivos/skills-edicao.zip" download className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-ink-800 ring-1 ring-gold-300 hover:bg-white">
          Baixar skills ↓
        </a>
      </GlassCard>
    </div>
  );
}
