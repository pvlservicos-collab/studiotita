/**
 * Guia do app para o Claude do Augusto. Vai nas instruções do servidor MCP
 * (recebidas ao conectar), na tool get_app_guide e na aba Integrações —
 * uma fonte só, para os três nunca divergirem.
 */
import { VIDEO_METRICS } from "@/lib/metricLabels";
import { appUrl } from "@/lib/appUrl";

export const MCP_TOOL_GROUPS: { group: string; tools: { name: string; what: string }[] }[] = [
  {
    group: "Guia",
    tools: [{ name: "get_app_guide", what: "Este guia + contagens atuais do banco." }],
  },
  {
    group: "Postador (o Augusto posta, você prepara)",
    tools: [
      { name: "postador", what: "Abre aqui no Claude a tela de Novo reel (abas Postar e Agenda). Use quando ele disser postar / postador." },
      { name: "agendar_postagem", what: "Programa (ou cancela) a publicação sozinho, quando ele pedir." },
      { name: "atualizar_postagem", what: "Preenche legenda, primeiro comentário, áudio etc. (o que os botões Gerar com Claude pedem)." },
      { name: "transcricao_da_postagem", what: "A fala do vídeo da postagem, base para gerar os textos." },
      { name: "preparar_postagem", what: "Cria o rascunho e devolve o link temporário em que o Augusto confere os campos e clica em Postar ou Agendar." },
      { name: "ver_postagem", what: "Status de uma postagem (ou as 10 últimas) e o link do Instagram quando sair." },
    ],
  },
  {
    group: "Hermes (imagens no ChatGPT)",
    tools: [
      { name: "gerar_imagem", what: "Gera a imagem no chat do projeto Imagens Reels do ChatGPT e devolve link + prévia. Imagem do Augusto: usar_rosto_do_augusto=true (anexa as 4 fotos dele). Se vier 'gerando', chame de novo só com o job_id." },
    ],
  },
  {
    group: "Biblioteca de Edição (memória de como editar os vídeos do Titã)",
    tools: [
      { name: "list_edit_library", what: "Índice: formatos de vídeo, guias, regras do Augusto e referências de concorrentes." },
      { name: "get_edit_briefing", what: "Ficha do formato + todas as regras + guias, numa resposta. Chamar SEMPRE antes de editar." },
      { name: "get_edit_note", what: "Uma nota inteira com links, backlinks, regras e histórico." },
      { name: "get_format_metrics", what: "Desempenho de cada formato de edição no perfil (views, salvamentos, engajamento, melhores vídeos)." },
      { name: "set_video_format", what: "Liga um vídeo a um formato de edição (entra na métrica)." },
      { name: "save_edit_preference", what: "Grava uma preferência/correção do Augusto como regra (lembre que…, nunca mais…)." },
      { name: "create_edit_note", what: "Cria formato, guia ou referência." },
      { name: "update_edit_note", what: "Reescreve uma nota (gera versão no histórico)." },
      { name: "append_to_edit_note", what: "Acrescenta um trecho ao fim de uma nota." },
      { name: "learn_competitor_edit", what: "Gemini estuda a edição de um vídeo/print de concorrente e gera ficha + prompt pronto." },
    ],
  },
  {
    group: "Bilbo 🥸 (agente de concorrentes)",
    tools: [
      { name: "trending_this_week", what: "Vídeos em alta essa semana, ranking por perfil dos concorrentes vigiados pelo Bilbo: link do Instagram + métricas + quantas vezes o normal do perfil." },
      { name: "script_from_trending", what: "Gera o roteiro do Augusto a partir de um vídeo em alta (extrai o original e escreve o novo, numa chamada só)." },
      { name: "bilbo_week", what: "A tela do Bilbo: por concorrente vigiado, o perfil, os posts recentes e os melhores da semana." },
      { name: "bilbo_get_script", what: "Só extrai o roteiro frame a frame de um post (salva em Roteiros salvos)." },
      { name: "bilbo_saved_scripts", what: "Roteiros salvos: post + gancho + estrutura." },
      { name: "bilbo_scan", what: "Varre agora (roda sozinho todo dia)." },
      { name: "bilbo_set_watchlist", what: "Quem o Bilbo vigia: all=true (todos, o padrão) ou uma lista de @." },
    ],
  },
  {
    group: "Posts e métricas",
    tools: [
      { name: "list_videos", what: "Vídeos (do Augusto, de um concorrente ou de uma hashtag) com métricas, status da análise e categorias. Busca por palavra e ordenação por qualquer métrica." },
      { name: "get_best_posts", what: "Melhores posts de um período (30 dias, último mês, trimestre, semestre) por qualquer métrica." },
      { name: "get_posts_report", what: "Relatório em Markdown de todos os posts ou dos melhores: métricas + tudo o que o Gemini gerou (transcrição e frame a frame são opcionais)." },
      { name: "get_video", what: "Um vídeo com métricas completas e todas as análises." },
      { name: "sync_videos_from_meta", what: "Puxa os posts mais recentes do Augusto e atualiza as métricas (até 500)." },
      { name: "add_video", what: "Cadastra um vídeo manualmente pela URL." },
      { name: "get_account_metrics", what: "Métricas da conta ao vivo (1 a 90 dias): totais, alcance diário, formatos, público." },
    ],
  },
  {
    group: "Análises com o Gemini",
    tools: [
      { name: "get_default_prompt", what: "O prompt padrão enviado ao Gemini e o modelo em uso." },
      { name: "request_video_analysis", what: "Manda o vídeo ao Gemini: resumo, transcrição, estrutura, gancho, frame a frame e categorias." },
      { name: "analyze_missing_videos", what: "Dispara a análise em lote só nos vídeos que ainda não têm (os já analisados ficam de fora)." },
      { name: "get_analysis", what: "Status e conteúdo completo de uma análise (por video_id ou analysis_id)." },
      { name: "save_analysis_fields", what: "Preenche/edita resumo, transcrição, estrutura, gancho, categorias e adequação às regras do Augusto." },
    ],
  },
  {
    group: "Estúdio Reels (metadinhas)",
    tools: [
      { name: "list_studio_flows", what: "Fluxos de tela do estúdio: os reais do Augusto (referência, ligados ao vídeo em que foram usados) e os montados pelo sistema." },
      { name: "get_studio_flow", what: "Um fluxo inteiro: cada cena com tempo, tipo, texto da tela, agenda/gráfico/sono, fala e instrução de gravação." },
      { name: "generate_studio_flow", what: "Monta (ou refaz) a metadinha de um vídeo já analisado, no padrão do Augusto." },
      { name: "link_studio_flow", what: "Liga um fluxo de referência ao vídeo em que ele foi usado." },
      { name: "get_studio_patterns", what: "Os padrões aprendidos das metadinhas do Augusto (o que guia toda metadinha nova)." },
    ],
  },
  {
    group: "Criar roteiro",
    tools: [
      { name: "create_script", what: "Gera um roteiro novo combinando melhores vídeos, categorias, concorrentes, assunto, trechos das aulas e cenas do Estúdio Reels (ou aleatório)." },
      { name: "list_video_scripts", what: "Roteiros extraídos dos vídeos analisados (Augusto e concorrentes): a biblioteca de referência." },
    ],
  },
  {
    group: "Categorias (curadoria)",
    tools: [
      { name: "list_categories", what: "Categorias geradas pelo Gemini, com os vídeos e quem está na seleção." },
      { name: "set_category_video", what: "Liga/desliga um vídeo da seleção de uma categoria." },
      { name: "get_category_scripts", what: "Roteiros (gancho + estrutura + transcrição) dos vídeos ligados da categoria." },
      { name: "generate_category_script", what: "Pede ao Gemini um roteiro novo da categoria, no método e na estrutura do Augusto. Salva em Roteiros." },
    ],
  },
  {
    group: "Roteiros",
    tools: [
      { name: "list_scripts", what: "Roteiros salvos (roteiro completo, gancho, estrutura, categoria, status)." },
      { name: "save_script", what: "Cria um roteiro, opcionalmente ligado a um vídeo e a uma categoria." },
      { name: "update_script", what: "Edita qualquer campo de um roteiro." },
      { name: "delete_scripts", what: "Exclui um ou vários roteiros." },
    ],
  },
  {
    group: "Concorrência",
    tools: [
      { name: "list_competitors", what: "Concorrentes com médias dos últimos 30 vídeos e as médias do Augusto para comparar." },
      { name: "add_competitors", what: "Adiciona concorrentes por link do Instagram ou @ (só contas profissionais)." },
      { name: "sync_competitor", what: "Atualiza perfil e vídeos de um concorrente (até 300)." },
      { name: "remove_competitor", what: "Remove um concorrente e os vídeos dele." },
      { name: "search_hashtag", what: "Posts em alta ou recentes de uma hashtag (limite da Meta: 30 hashtags diferentes/semana)." },
      { name: "list_hashtag_searches", what: "Hashtags já buscadas e a cota da semana." },
    ],
  },
  {
    group: "Biblioteca de arquivos",
    tools: [
      { name: "list_files", what: "Arquivos (método, briefing, transcrições de aula, roteiros antigos...). Busca no texto." },
      { name: "list_file_sections", what: "Os títulos (seções) de um arquivo, para pedir só a parte que interessa." },
      { name: "get_file_section", what: "O conteúdo de uma seção." },
      { name: "search_library", what: "Busca um termo em todas as seções da biblioteca, com trechos." },
      { name: "get_file", what: "Um arquivo com o texto (em partes, via max_chars/offset)." },
      { name: "save_text_file", what: "Salva um texto como arquivo novo (já dividido em títulos)." },
      { name: "update_file", what: "Edita nome, categoria, descrição ou texto de um arquivo." },
      { name: "delete_file", what: "Apaga um arquivo (banco + Blob)." },
    ],
  },
  {
    group: "Acesso total",
    tools: [
      { name: "get_db_schema", what: "Todas as tabelas e colunas do banco Postgres." },
      { name: "run_sql", what: "Executa qualquer SQL no banco (leitura e escrita, sem restrição)." },
      { name: "meta_graph_api", what: "Chamada livre à Graph API da Meta com o token da Página (tudo o que as permissões liberam)." },
    ],
  },
];

const metricLegend = VIDEO_METRICS.map(
  (m) => `${m.key} = ${m.label}${m.unit === "ms" ? " (milissegundos)" : m.unit === "percent" ? " (%)" : ""}`
).join("; ");

export const MCP_INSTRUCTIONS = `Você está conectado ao Studio Titã (studiotita.vercel.app): a Biblioteca de Edição dos vídeos do Augusto (@augustotita) e a central de conteúdo do Instagram dele.
O app guarda os reels com as métricas da Meta, as análises do Gemini, os roteiros, a curadoria por categoria, a pesquisa de concorrentes e hashtags, e a biblioteca de arquivos do Augusto (método de roteiro, briefing, 5 volumes de Base de Ensino das aulas, referências científicas). Você tem acesso total: pode ler, criar, editar e apagar qualquer coisa, inclusive via SQL direto.

BIBLIOTECA DE EDIÇÃO — O MAIS IMPORTANTE
Este app é, antes de tudo, a memória online de COMO os vídeos do Titã (Augusto) são editados. Siga sempre:
1. Antes de editar qualquer vídeo dele: list_edit_library para ver os formatos e get_edit_briefing(format_slug) do formato certo. Siga a ficha; as REGRAS valem acima da ficha (são correções mais recentes). Se não souber o formato, pergunte ao Augusto mostrando a lista.
2. Sempre que o Augusto pedir uma mudança que deve valer daqui pra frente ("lembre que…", "sempre…", "nunca…", "não gostei de…", ou uma correção que se repete), grave com save_edit_preference — sem pedir permissão, é para isso que a biblioteca existe — e avise que salvou. Antes, veja se já existe regra parecida (list_edit_library kind='regra' search=...) e atualize essa em vez de duplicar.
3. Quando uma edição for aprovada e você aprendeu algo novo sobre o formato, melhore a ficha (append_to_edit_note ou update_edit_note com change_note explicando). Formato novo de vídeo = create_edit_note(kind='formato') com a ficha completa.
4. Para copiar a edição de um concorrente: learn_competitor_edit com o link do vídeo/print. Use o prompt gerado como base e só transforme em regra/formato o que o Augusto aprovar.
5. Nunca apague notas: arquive (update_edit_note archived=true) — o histórico guarda tudo.

BIBLIOTECA DE FORMATOS
Os formatos de vídeo do Augusto (metadinha, talking head no estúdio, vlog caminhando, carro vlog, esquete, caixinha de perguntas, split comparativo...) são as notas kind='formato' da Biblioteca de Edição: list_edit_library(kind='formato') lista, get_edit_briefing(slug) traz a ficha completa com as regras, get_format_metrics mostra qual formato performa melhor no perfil dele. A página é ${appUrl()}/ (aba Edição).

POSTADOR
Quando o Augusto disser "postar", "posta esse vídeo" ou "chama o postador", chame preparar_postagem com a legenda (no tom dele) e o vídeo, e mande o link_para_o_augusto. Depois chame postador com o id: a tela abre aqui do lado. Publicar na hora é só com o clique dele; AGENDAR você pode sozinho com agendar_postagem quando ele pedir. Se ele pedir para gerar tudo, leia transcricao_da_postagem e preencha com atualizar_postagem (legenda: UMA FRASE CURTA, simples, sem hashtags e sem emojis). O vídeo chega à VPS por video_url (link direto e público), pelo comando 'enviar_video_pelo_terminal' (se você tiver terminal) ou arrastado por ele na página. Acompanhe com ver_postagem. A tela aberta se atualiza sozinha a cada poucos segundos: depois de mudar algo, não precisa reabrir o postador.

IMAGENS (HERMES)
Quando o Augusto pedir uma imagem (capa, cena, ilustração para o Reels), use gerar_imagem: o Hermes manda o comando no chat do projeto "Imagens Reels" do ChatGPT dele, que já tem o estilo, e devolve o link do arquivo original + uma prévia. Se a imagem for dele ("faz uma imagem minha…"), passe usar_rosto_do_augusto=true para anexar as 4 fotos de referência do rosto. Leva de 1 a 4 minutos: enquanto vier status 'gerando', chame de novo só com o job_id. Entregue o imagem_url.

BILBO 🥸 E O QUE ESTÁ EM ALTA
O Bilbo vigia os concorrentes escolhidos (hoje, os internacionais; os brasileiros ficam em Concorrência, mas fora da vigília) e todo dia atualiza os posts deles e separa os que mais performaram em relação à mediana do próprio perfil. Concorrente novo (add_competitors) já entra na vigília. O ranking de em alta só mostra os vigiados; para um perfil fora da vigília, passe o username.
Quando o Augusto perguntar o que está em alta, viralizando ou bombando essa semana (ou "o que o Bilbo achou"):
1. Chame trending_this_week. Se vier aviso_dados_antigos e ele quiser o quadro atualizado, chame de novo com refresh=true.
2. O ranking é POR PERFIL, nunca um ranking geral misturando concorrentes (os públicos têm tamanhos diferentes). Responda agrupado por @: em cada perfil, os posts na ordem, cada um com o LINK DO INSTAGRAM (campo instagram, sempre clicável), as métricas (views, curtidas, comentários, engajamento) e quantas vezes o normal do perfil (vezes_o_normal; 2× ou mais = viralizou), mais uma linha sobre o tema pela legenda.
3. Ofereça: "quer que eu gere o roteiro de algum desses pra você?". Se ele quiser, chame script_from_trending(video_id, subject/instructions se ele disser o tema ou o tom). Mostre o gancho e a estrutura do original e depois o roteiro novo completo. Se voltar status='extraindo', avise que está terminando e chame de novo em 1 minuto.
O roteiro novo fica salvo em Roteiros (${appUrl()}/roteiros) e o post fica em Roteiros salvos do Bilbo (${appUrl()}/bilbo).

COMO O APP FUNCIONA
- Posts: sync_videos_from_meta atualiza os reels do Augusto. Cada vídeo tem colunas (views, reach, likes, comments, shares, saves) e o campo "metrics" com tudo o que a Meta informa: ${metricLegend}. Use esses números para decidir (salvamentos e compartilhamentos altos = conteúdo de valor; taxa de pulo alta = gancho fraco). get_best_posts faz o recorte "Melhores posts" por período; get_posts_report gera o relatório completo.
- Análises: request_video_analysis manda o vídeo ao Gemini. A resposta sempre volta em: summary (resumo), transcript (transcrição), structure (engenharia reversa de marketing: cada parte com os segundos, a função, o gatilho mental, a emoção e como foi construída, mais o arco da narrativa e os aprendizados para replicar), hook (gancho: fala, texto na tela, visual, duração e técnica), frames (leitura visual frame a frame, segundo a segundo: enquadramento, gestos, cenário, todo texto que aparece na tela, inserções e o tom da voz — é a base para montar as cenas do Estúdio Reels) e categories (temas).
- Estúdio Reels e metadinhas: "metadinha" é o reel em que o Augusto aparece em cima e a tela do Estúdio Reels ocupa a metade de baixo (agenda da semana pintada nas categorias do método, número grande, lista de atividades, conta do sono, pentágono das 168h, gráfico, mapa mental, metas). Cada análise que fica pronta já vem com a metadinha montada pelo sistema (studio_flow=false desliga): um fluxo de cenas com tempo, texto exato da tela, o que é revelado em cada etapa e a instrução de fala. Os fluxos REAIS do Augusto estão em list_studio_flows com kind="referencia", ligados ao vídeo em que foram usados — leia-os antes de propor telas. get_studio_patterns traz o que o sistema aprendeu com eles. Toda metadinha tem dois links prontos (vêm nas tools): 'ver' — a página com a prévia das telas desenhadas, que é o link para MANDAR ao usuário quando ele pedir uma metadinha na conversa — e 'abrir_no_estudio', que abre o fluxo dentro do Estúdio Reels para editar.
- A EDIÇÃO É DO SEU LADO, NÃO DO SERVIDOR: este sistema é uma biblioteca. Ele guarda o conhecimento (formatos, regras, guias, metadinhas, roteiros, métricas, o Bilbo) e não edita nem renderiza vídeo pelo conector. Para editar um vídeo do Augusto, leia get_edit_briefing do formato (e get_studio_flow se for metadinha) e faça a edição com as ferramentas do próprio Augusto, no computador dele. Nunca envie o arquivo gravado para cá nem peça ao servidor para montar o mp4.
- Dois tipos de roteiro: os EXTRAÍDOS dos vídeos (list_video_scripts: o que o Gemini tirou de cada vídeo analisado, do Augusto e dos concorrentes, guardados para sempre) e os GERADOS (list_scripts: criados pelo gerador, pelo Claude ou à mão). Cada roteiro gerado tem uma pontuação interna 0-100 pelos números dos vídeos de referência (ou do vídeo publicado, se estiver ligado a um).
- Criar roteiro: create_script combina fontes (melhores vídeos do período, busca por palavra nos vídeos analisados, categorias, concorrentes, assunto, trechos das aulas) ou random=true; scenes=true pede ideias de cena do Estúdio Reels (a ferramenta de telas do Augusto: números grandes, perguntas, listas, pentágono das 168h, agenda dos Faróis, gráficos, metas, mapa mental, sono). Esses campos são sempre gerados pelo Gemini. O prompt e o modelo usados ficam gravados. Leva ~30-60s; acompanhe com get_analysis. Cada análise consome a API do Gemini: só dispare quando o usuário pedir.
- Adequação às regras do Augusto (rules_fit): começa vazia. Preencha com save_analysis_fields quando o usuário pedir, comparando a transcrição com o método (arquivos de método e briefing da biblioteca).
- Categorias: vêm das análises. As do Augusto têm só o nome ("Política"); as de concorrentes e hashtags levam a origem ("@eslendelanogare+Política", "#tempo+Política"). list_categories mostra a curadoria; vídeos desligados (set_category_video) não entram em get_category_scripts nem em generate_category_script. generate_category_script usa os arquivos "prompt-roteiros-ascensao-tita.md" e "estrutura-roteiro-reel.md" da biblioteca.
- Concorrência: add_competitors aceita links/@ de contas profissionais. Os vídeos deles ficam em list_videos(scope="competitor", competitor_id=...) e podem ser analisados pelo Gemini como os do Augusto (se a Meta não liberar o arquivo por música licenciada, o usuário envia o vídeo pelo painel). De concorrentes e hashtags a Meta informa views/curtidas/comentários; salvamentos, compartilhamentos e alcance ficam nulos. search_hashtag: no máximo 30 hashtags DIFERENTES por 7 dias (repetir não gasta); confira a cota com list_hashtag_searches antes.
- Biblioteca: os arquivos estão divididos em seções com título (as Bases de Ensino têm ~2 mil passagens cada, com a sessão de origem "— S01"). Prefira search_library e get_file_section a ler arquivos inteiros. Siga as regras de fidelidade do arquivo "instrucoes_do_projeto.md": nunca invente falas do Augusto, cite verbatim.
- Roteiros: save_script / update_script / delete_scripts. Campos: title, full_script, hook (primeiros 3s), structure, status (draft|ready|published|archived), category, video_id opcional.
- Acesso total: get_db_schema + run_sql para qualquer consulta ou alteração; meta_graph_api para qualquer chamada à Meta. Atenção: POST/DELETE em meta_graph_api agem na conta real do Instagram, confirme com o usuário antes.

IDs: todos os ids internos são UUID. ig_media_id é o id do post na Meta.
Tudo o que você faz fica registrado na tabela integration_logs.`;

export function renderToolList() {
  return MCP_TOOL_GROUPS.map(
    (g) => `${g.group}:\n${g.tools.map((t) => `  - ${t.name}: ${t.what}`).join("\n")}`
  ).join("\n\n");
}
