"use client";

import { useEffect, useState } from "react";

/**
 * Sol / lua, igual ao do App do Aluno (app-alunos). Chave no navegador: "escuro" | "claro".
 * Sem escolha, o Studio abre escuro (no App do Aluno segue o aparelho).
 */
export const CHAVE_TEMA = "tema";

/**
 * Roda no <head> antes de pintar a página (layout raiz), pra não piscar branco
 * no tema escuro.
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE_TEMA}");var e=t!=="claro";if(e)document.documentElement.classList.add("dark")}catch(_){document.documentElement.classList.add("dark")}})();`;

/** Sol / lua: troca o tema e guarda a escolha neste navegador. */
export default function TemaToggle({ className = "" }: { className?: string }) {
  const [escuro, setEscuro] = useState<boolean | null>(null);
  useEffect(() => setEscuro(document.documentElement.classList.contains("dark")), []);

  function trocar() {
    const novo = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", novo);
    try {
      localStorage.setItem(CHAVE_TEMA, novo ? "escuro" : "claro");
    } catch {
      // navegador sem armazenamento: vale só nesta visita
    }
    setEscuro(novo);
  }

  const rotulo = escuro ? "Usar tema claro" : "Usar tema escuro";
  return (
    <button
      type="button"
      onClick={trocar}
      title={rotulo}
      aria-label={rotulo}
      className={`relative flex h-8 w-[60px] shrink-0 items-center rounded-full p-1 ring-1 ring-ink-200 transition-colors ${
        escuro ? "bg-ink-100" : "bg-white/70"
      } ${className}`}
    >
      {/* bolinha que corre pro lado do tema ativo */}
      <span
        className={`absolute top-1 h-6 w-6 rounded-full bg-gradient-to-br from-gold-300 to-gold-500 shadow transition-transform duration-300 ${
          escuro ? "translate-x-[28px]" : "translate-x-0"
        }`}
      />
      <span className={`relative z-10 flex h-6 w-6 items-center justify-center ${escuro ? "text-ink-400" : "text-white"}`}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </span>
      <span className={`relative z-10 ml-auto flex h-6 w-6 items-center justify-center ${escuro ? "text-[#1e2026]" : "text-ink-400"}`}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      </span>
    </button>
  );
}
