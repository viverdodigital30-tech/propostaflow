import { ArrowRight, Trash2, X } from "lucide-react";
import type { Cliente, Empresa, ModeloEmpresa } from "../lib/tipos";
import { modelosParaEmpresa } from "../lib/modelos";
import { brl, formatarResumoValor } from "../lib/util";

type Props = {
  aberto: boolean;
  empresa: Empresa;
  modelosProprios: ModeloEmpresa[];
  clienteInicial?: Cliente | null;
  onFechar: () => void;
  onEscolherBase: (modeloId: string) => void;
  onEscolherProprio: (modelo: ModeloEmpresa) => void;
  onRemoverProprio: (id: string) => void;
};

export function NovaPropostaModal({
  aberto,
  empresa,
  modelosProprios,
  clienteInicial,
  onFechar,
  onEscolherBase,
  onEscolherProprio,
  onRemoverProprio,
}: Props) {
  if (!aberto) return null;

  const modelos = modelosParaEmpresa(empresa);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-escolher-modelo"
      onClick={onFechar}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-6 py-4">
          <div>
            <h2 id="titulo-escolher-modelo" className="text-base font-semibold text-[var(--ink)]">
              {clienteInicial
                ? `Nova proposta para ${clienteInicial.nome}`
                : `Nova proposta para ${empresa.nome}`}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
              Logo, cor, tipografia e condições comerciais de {empresa.nome} serão aplicadas automaticamente.
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
          >
            <X size={16} />
          </button>
        </div>

        {modelosProprios.length > 0 && (
          <div>
            <div className="border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-6 py-2 text-xs font-medium text-[var(--ink-dim)]">
              Modelos salvos de {empresa.nome}
            </div>
            <div className="divide-y divide-[var(--border-soft)] border-b border-[var(--border-soft)]">
              {modelosProprios.map((m) => (
                <div
                  key={m.id}
                  className="group flex items-center justify-between gap-3 px-6 py-3.5 transition-colors duration-150 hover:bg-[var(--paper-2)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onEscolherProprio(m);
                      onFechar();
                    }}
                    className="flex min-w-0 flex-1 items-center justify-between gap-4 text-left"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--ink)]">{m.nome}</p>
                      <p className="mt-0.5 truncate text-xs text-[var(--ink-dim)]">
                        {m.descricao || m.titulo}
                      </p>
                    </div>
                    <div className="hidden shrink-0 text-right sm:block tabular-nums">
                      <p className="text-xs font-medium text-[var(--ink)]">
                        {formatarResumoValor({ itens: m.itens, desconto: m.desconto })}
                      </p>
                      <p className="text-xs text-[var(--ink-dim)]">
                        {m.itens.length} {m.itens.length === 1 ? "item" : "itens"}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remover modelo ${m.nome}`}
                    onClick={() => {
                      if (window.confirm(`Remover o modelo "${m.nome}"?`)) onRemoverProprio(m.id);
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper)] hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-6 py-2 text-xs font-medium text-[var(--ink-dim)]">
          Modelos base do sistema
        </div>
        <div className="divide-y divide-[var(--border-soft)]">
          {modelos.map((m, idx) => {
            const totalBase = m.base.itens.reduce((s, [, q, p]) => s + q * p, 0);
            const recomendado = idx === 0 && empresa.segmento === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onEscolherBase(m.id);
                  onFechar();
                }}
                className="group flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors duration-150 hover:bg-[var(--paper-2)]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm font-semibold text-[var(--ink)]">{m.nome}</span>
                    {recomendado && (
                      <span className="text-xs font-medium" style={{ color: "var(--accent-text)" }}>
                        Recomendado para o segmento
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-dim)]">{m.descricao}</p>
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <div className="hidden text-right sm:block tabular-nums">
                    <p className="text-xs font-medium text-[var(--ink)]">{brl(totalBase)}</p>
                    <p className="text-xs text-[var(--ink-dim)]">{m.base.itens.length} itens base</p>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-[var(--ink-dim)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
