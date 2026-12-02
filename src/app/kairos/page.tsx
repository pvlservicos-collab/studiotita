import KairosPage from "@/components/KairosPage";

// O Kairós na tela, igual ao do App do Aluno (mais "Pegar roteiro" e Roteiros salvos, que são só do Augusto).
// As rotas antigas /api/bilbo/* continuam para o conector do Claude.
export default function Page() {
  return <KairosPage />;
}
