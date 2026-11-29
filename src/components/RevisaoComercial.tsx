import { Check, Circle, Palette } from "lucide-react";
import type { Proposta } from "../lib/tipos";
import { totalFinal, brl } from "../lib/util";

type Props = {
  p: Proposta;
  onIrParaMarca: () => void;
};

export default function RevisaoComercial({ p, onIrParaMarca }: Props) {
  const itens = [
    ["Cliente identificado", Boolean(p.clienteNome.trim())],
    ["Empresa e contato", Boolean(p.empresaNome.trim() && p.empresaContato.trim())],
    ["Escopo da entrega", Boolean(p.solucao.trim())],
    [
      "Itens com valor",
      p.itens.length > 0 && p.itens.every((i) => i.descricao.trim() && i.qtd > 0 && i.preco > 0),
    ],
    ["Prazo e pagamento", Boolean(p.prazo.trim() && p.pagamento.trim())],
  ] as const;

  const faltam = itens.filter(([, ok]) => !ok).length;

  return (
    <section className="mb-5 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4 print:hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--ink)]">Revisão antes de enviar</h2>
        <span className="text-lg font-semibold tabular-nums text-[var(--accent)]">
          {brl(totalFinal(p))}
        </span>
      </div>
      <p className="mt-1 text-xs text-[var(--ink-dim)]">
        {faltam
          ? `${faltam} ponto${faltam > 1 ? "s" : ""} pendente${faltam > 1 ? "s" : ""} para completar.`
          : "Campos essenciais preenchidos. Confira o preview A4 antes de gerar o PDF."}
      </p>
      <ul className="mt-3 divide-y divide-[var(--border-soft)] text-sm">
        {itens.map(([rotulo, ok]) => (
          <li key={rotulo} className="flex items-center justify-between gap-2 py-2">
            <span className={ok ? "text-[var(--ink)]" : "text-[var(--ink-dim)]"}>{rotulo}</span>
            <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-dim)]">
              {ok ? (
                <>
                  <Check size={14} className="text-[var(--accent)]" /> Preenchido
                </>
              ) : (
                <>
                  <Circle size={12} /> Pendente
                </>
              )}
            </span>
          </li>
        ))}
      </ul>

      {!p.empresaLogo && (
        <button
          type="button"
          onClick={onIrParaMarca}
          className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-soft)] bg-[var(--paper-2)] px-3 text-xs font-medium text-[var(--accent)] transition-colors duration-150 hover:border-[var(--accent)]"
        >
          <Palette size={14} /> Adicionar logo na identidade visual da empresa
        </button>
      )}
    </section>
  );
}
