import { PROMPTS } from "@/lib/modelos-prompts";

/** Pra que serve cada um, no quadro "o que o espectador precisa ver" do livro. */
export type Categoria = "prova" | "fala" | "tela" | "produto" | "conversa";

export type Modelo = {
  n: string;
  titulo: string;
  resumo: string;
  categoria: Categoria;
  /** formato do mockup (e da entrega sugerida) */
  formato: "vertical" | "horizontal";
  formatoTexto: string;
  duracao: string;
  /** a pergunta "o vídeo depende de..." */
  dependeDe: string;
  /** o que o aluno precisa ter antes de colar o prompt */
  precisa: string[];
  opcional: string[];
  /** as cenas que o mockup mostra, em ordem */
  momentos: string[];
  quando: string;
  prompt: string;
};

const BASE: Omit<Modelo, "quando" | "prompt">[] = [
  {
    n: "01",
    titulo: "Anúncio com prova visual",
    resumo: "Você fala, e a prova aparece grande na hora em que é citada. Depois a câmera volta pra fechar.",
    categoria: "prova",
    formato: "vertical",
    formatoTexto: "Vertical 9:16",
    duracao: "20–45 s",
    dependeDe: "Uma prova que confirma o que você diz",
    precisa: ["Vídeo com a sua fala", "Arquivo da prova (print, tela, antes/depois)"],
    opcional: ["Segundo arquivo pra comparar", "Logo, cores e fonte da marca"],
    momentos: ["Entrada", "Prova", "Antes/depois", "Fechamento"],
  },
  {
    n: "02",
    titulo: "Caixinha de autoridade",
    resumo: "A pergunta de um seguidor aparece num cartão acima do rosto, você responde e a conclusão ganha destaque.",
    categoria: "fala",
    formato: "vertical",
    formatoTexto: "Vertical 9:16",
    duracao: "30–60 s",
    dependeDe: "Uma pergunta que alguém fez",
    precisa: ["Vídeo da sua resposta", "A pergunta original (texto ou print)"],
    opcional: ["Exemplo visual citado na resposta", "Cores e fonte da marca"],
    momentos: ["Pergunta", "Resposta", "Conclusão"],
  },
  {
    n: "03",
    titulo: "Tutorial de tela",
    resumo: "A tela gravada é a protagonista, com zoom exatamente onde a ação acontece e você num cantinho.",
    categoria: "tela",
    formato: "horizontal",
    formatoTexto: "Horizontal 16:9",
    duracao: "O tempo da tarefa",
    dependeDe: "Uma tela de software",
    precisa: ["Gravação da tela", "Qual tarefa ela mostra"],
    opcional: ["Vídeo do apresentador"],
    momentos: ["Tela", "Zoom na ação", "Próximo passo"],
  },
  {
    n: "04",
    titulo: "Aula visual didática",
    resumo: "Um diagrama que cresce junto com a fala: cada etapa entra quando você fala dela.",
    categoria: "fala",
    formato: "vertical",
    formatoTexto: "Vertical ou 16:9",
    duracao: "1–4 min por conceito",
    dependeDe: "Uma sequência de etapas ou categorias",
    precisa: ["Vídeo ou áudio da aula"],
    opcional: ["Material didático aprovado"],
    momentos: ["Etapa 1", "Etapa 2", "Etapa 3"],
  },
  {
    n: "05",
    titulo: "Explicação com perspectiva 3D",
    resumo: "Uma cena com profundidade pra mostrar camadas, espaço ou como as partes se encaixam.",
    categoria: "fala",
    formato: "vertical",
    formatoTexto: "Vertical ou 16:9",
    duracao: "30–90 s",
    dependeDe: "Espaço, volume ou camadas",
    precisa: ["Vídeo ou áudio da explicação", "Descrição ou esboço do que mostrar"],
    opcional: ["Modelo 3D próprio"],
    momentos: ["Fala", "Camadas", "Encaixe"],
  },
  {
    n: "06",
    titulo: "Lettering de impacto",
    resumo: "Poucas palavras da sua fala viram título grande, uma de cada vez, com força tipográfica.",
    categoria: "fala",
    formato: "vertical",
    formatoTexto: "Vertical 9:16",
    duracao: "15–45 s",
    dependeDe: "Uma frase forte",
    precisa: ["Vídeo com a sua fala"],
    opcional: ["Mensagem principal a destacar", "Cores e fonte da marca"],
    momentos: ["Destaque 1", "Destaque 2", "Legenda"],
  },
  {
    n: "07",
    titulo: "VSL com prova de edição",
    resumo: "Vídeo de vendas longo, com você no centro e provas entrando em pontos certos da fala.",
    categoria: "prova",
    formato: "horizontal",
    formatoTexto: "Horizontal 16:9",
    duracao: "O da apresentação",
    dependeDe: "Uma prova que confirma o que você diz",
    precisa: ["Vídeo da apresentação", "Exemplos reais (provas)"],
    opcional: ["Cores e fonte da marca"],
    momentos: ["Abertura", "Prova", "Capítulo", "Chamada"],
  },
  {
    n: "08",
    titulo: "Produto em destaque",
    resumo: "O produto real em quatro tempos: conjunto, detalhe, uso e fechamento.",
    categoria: "produto",
    formato: "vertical",
    formatoTexto: "Vertical 9:16",
    duracao: "20–45 s",
    dependeDe: "Um objeto ou produto",
    precisa: ["Fotos ou vídeos reais do produto"],
    opcional: ["Demonstração de uso", "Vídeo do apresentador"],
    momentos: ["Conjunto", "Detalhe", "Uso", "Fechamento"],
  },
  {
    n: "09",
    titulo: "Recorte editorial em camadas",
    resumo: "Você recortado no meio, uma palavra grande passando atrás e um apoio na frente. Estilo capa de revista.",
    categoria: "fala",
    formato: "vertical",
    formatoTexto: "Vertical ou 16:9",
    duracao: "20–60 s",
    dependeDe: "Presença e impacto em torno da pessoa",
    precisa: ["Vídeo do apresentador", "Tema da gravação"],
    opcional: ["Objetos ou imagens de apoio"],
    momentos: ["Original", "Camadas", "Apoio", "Volta"],
  },
  {
    n: "10",
    titulo: "Podcast com ritmo editorial",
    resumo: "Corte de conversa que troca de câmera conforme quem fala, com legenda limpa e um destaque.",
    categoria: "conversa",
    formato: "vertical",
    formatoTexto: "Vertical 9:16",
    duracao: "30–90 s por corte",
    dependeDe: "Uma conversa entre duas ou mais pessoas",
    precisa: ["Vídeo da conversa", "Tema ou trecho a cortar"],
    opcional: ["Outras câmeras sincronizadas", "Nomes confirmados", "Imagens de apoio"],
    momentos: ["Fala A", "Fala B", "Destaque"],
  },
];

export const MODELOS: Modelo[] = BASE.map((m) => ({ ...m, ...PROMPTS[m.n] }));

export const CATEGORIAS: { id: Categoria | "todos"; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "fala", label: "Falando pra câmera" },
  { id: "prova", label: "Com prova" },
  { id: "tela", label: "Tela" },
  { id: "produto", label: "Produto" },
  { id: "conversa", label: "Conversa" },
];
