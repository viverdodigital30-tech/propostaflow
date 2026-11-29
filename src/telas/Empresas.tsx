import { ArrowRight, Palette, Plus, Trash2 } from "lucide-react";
import type { Empresa, Proposta } from "../lib/tipos";
import { nomeDoSegmento } from "../lib/empresas";
import { TEMAS } from "../lib/temas";
import { brl, totalFinal } from "../lib/util";
import { AvatarEmpresa } from "../components/AvatarEmpresa";

type Props = {
  empresas: Empresa[];
  ativaId: string;
  propostas: Proposta[];
  onSelecionar: (id: string) => void;
  onEditarMarca: (id: string) => void;
  onNovaEmpresa: () => void;
  onRemover: (id: string) => void;
};

export function Empresas({
  empresas,
  ativaId,
  propostas,
  onSelecionar,
  onEditarMarca,
  onNovaEmpresa,
  onRemover,
}: Props) {
  const propostasDe = (empresaId: string) => propostas.filter((p) => p.empresaId === empresaId);

  const confirmarRemocao = (emp: Empresa) => {
    const qtd = propostasDe(emp.id).length;
    const aviso =
      qtd > 0
        ? `Remover "${emp.nome}" e as ${qtd} proposta(s) vinculadas a ela? Essa ação não pode ser desfeita.`
        : `Remover a empresa "${emp.nome}"? Essa ação não pode ser desfeita.`;
    if (window.confirm(aviso)) onRemover(emp.id);
  };

  return (
    <div className="flex flex-col">
      <div className="sticky top-14 z-10 flex h-14 items-center justify-between gap-4 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 sm:px-6 lg:top-0 lg:px-8">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h1 className="truncate text-base font-semibold tracking-tight text-[var(--ink)]">Empresas</h1>
          <span className="hidden text-xs text-[var(--ink-dim)] sm:inline tabular-nums">
            {empresas.length} {empresas.length === 1 ? "ambiente" : "ambientes"}
          </span>
        </div>

        <button
          type="button"
          onClick={onNovaEmpresa}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
        >
          <Plus size={16} /> Nova empresa
        </button>
      </div>

      <div className="divide-y divide-[var(--border-soft)]">
        {empresas.map((emp) => {
          const ativa = emp.id === ativaId;
          const lista = propostasDe(emp.id);
          const volume = lista.reduce((s, p) => s + totalFinal(p), 0);
          return (
            <div
              key={emp.id}
              className="flex flex-col gap-4 px-4 py-4 transition-colors duration-150 hover:bg-[var(--paper-2)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <AvatarEmpresa empresa={emp} tamanho="md" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-sm font-semibold text-[var(--ink)]">{emp.nome}</h2>
                    {ativa && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)]">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: "var(--accent)" }}
                        />
                        Ativa
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-dim)] tabular-nums">
                    {nomeDoSegmento(emp.segmento)} · {TEMAS[emp.temaPadrao].nome} ·{" "}
                    {lista.length} {lista.length === 1 ? "proposta" : "propostas"} · {brl(volume)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEditarMarca(emp.id)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <Palette size={13} /> Identidade
                </button>
                {!ativa && (
                  <button
                    type="button"
                    onClick={() => onSelecionar(emp.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--ink)] px-3 text-xs font-medium text-[var(--app-bg)] transition-opacity duration-150 hover:opacity-85"
                  >
                    <span>Acessar</span>
                    <ArrowRight size={13} />
                  </button>
                )}
                {empresas.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remover ${emp.nome}`}
                    onClick={() => confirmarRemocao(emp)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper)] hover:text-red-500"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
