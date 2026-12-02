import Link from "next/link";
import { GlassCard } from "@/components/ui";

/** Aviso padrão de quem ainda não teve o Instagram ligado ao app. */
export default function SemInstagram() {
  return (
    <GlassCard strong className="p-6">
      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">Quase lá</div>
      <h2 className="mt-1 text-lg font-semibold text-ink-900">Seu Instagram ainda não foi ligado ao app</h2>
      <p className="mt-2 text-sm text-ink-600">
        Siga os 3 passos da aba{" "}
        <Link href="/" className="font-semibold text-gold-700 underline">
          Minhas métricas
        </Link>{" "}
        (deixar o Instagram profissional e adicionar o Titã na sua Página). Assim que liberar, os seus números aparecem aqui.
      </p>
    </GlassCard>
  );
}
