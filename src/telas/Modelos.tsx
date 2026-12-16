import { useState } from "react";
import { ArrowRight, FilePlus2, FileText, Search, Trash2 } from "lucide-react";
import type { Empresa, ModeloEmpresa } from "../lib/tipos";
import { modelosParaEmpresa } from "../lib/modelos";
import { brl, formatarResumoValor } from "../lib/util";

type Props = {
  empresa: Empresa;
  modelosProprios: ModeloEmpresa[];
  totalConta?: number;
  limitePlano?: number;
  onUsarProprio: (modelo: ModeloEmpresa) => void;
  onUsarBase: (modeloId: string) => void;
  onRemoverProprio: (id: string) => void;
};

export function Modelos({
  empresa,
  modelosProprios,
  totalConta,
  limitePlano = 50,
  onUsarProprio,
  onUsarBase,
  onRemoverProprio,
}: Props) {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<"todos" | "proprios" | "sistema">("todos");

  const termo = busca.trim().toLowerCase();
  const propriosFiltrados =
    categoria === "sistema"
      ? []
      : modelosProprios.filter(
          (m) =>
            !termo ||
            m.nome.toLowerCase().includes(termo) ||
            m.descricao.toLowerCase().includes(termo) ||
            m.titulo.toLowerCase().includes(termo),
        );

  const baseSistema =
    categoria === "proprios"
      ? []
      : modelosParaEmpresa(empresa).filter(
          (m) =>
            !termo ||
            m.nome.toLowerCase().includes(termo) ||
            m.descricao.toLowerCase().includes(termo),
        );

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--ink)]">Modelos</h1>
          <p className="text-xs text-[var(--ink-dim)]">
            Gerencie os modelos reutilizáveis de {empresa.nome} e os modelos estruturados da plataforma.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2.5 py-1.5 text-xs text-[var(--ink-dim)] tabular-nums">
            Modelos salvos <strong className="text-[var(--ink)]">{totalConta ?? modelosProprios.length}/{limitePlano}</strong>
          </span>
          <button
            type="button"
            onClick={() => onUsarBase(empresa.segmento)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
          >
            <FilePlus2 size={15} /> Nova proposta
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-1" role="tablist">
          {(
            [
              ["todos", "Todos"],
              ["proprios", `Salvos (${modelosProprios.length})`],
              ["sistema", "Base do sistema (6)"],
            ] as const
          ).map(([id, rotulo]) => {
            const ativo = categoria === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={ativo}
                onClick={() => setCategoria(id)}
                className={`h-8 rounded-md px-3 text-xs transition-colors duration-150 ${
                  ativo
                    ? "bg-[var(--paper-2)] font-semibold text-[var(--ink)]"
                    : "text-[var(--ink-dim)] hover:text-[var(--ink)]"
                }`}
              >
                {rotulo}
              </button>
            );
          })}
        </div>

        <label className="relative sm:w-72">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar modelo..."
            className="h-8 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      </div>

      <div className="space-y-8 p-4 sm:p-6 lg:p-8">
        {categoria !== "sistema" && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Modelos próprios de {empresa.nome}
            </h2>

            {propriosFiltrados.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--paper)] px-6 py-10 text-center">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  {modelosProprios.length === 0
                    ? "Nenhum modelo próprio salvo ainda"
                    : "Nenhum modelo próprio corresponde à busca"}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-dim)]">
                  Abra qualquer proposta no editor e clique em "Salvar modelo" no topo para criar sua biblioteca reutilizável.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {propriosFiltrados.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4 transition-colors duration-150 hover:border-[var(--border-strong)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)]">
                          <FileText size={15} style={{ color: "var(--accent-text)" }} />
                        </span>
                        <button
                          type="button"
                          aria-label={`Remover ${m.nome}`}
                          onClick={() => {
                            if (window.confirm(`Remover o modelo "${m.nome}"?`)) {
                              onRemoverProprio(m.id);
                            }
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">{m.nome}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-dim)]">
                        {m.descricao || m.titulo}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-soft)] pt-3 text-xs tabular-nums">
                      <span className="font-medium text-[var(--ink)]">
                        {formatarResumoValor({ itens: m.itens, desconto: m.desconto })}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUsarProprio(m)}
                        className="inline-flex items-center gap-1 font-semibold hover:underline"
                        style={{ color: "var(--accent-text)" }}
                      >
                        <span>Usar modelo</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {categoria !== "proprios" && baseSistema.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-[var(--ink)]">Modelos base prontos</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {baseSistema.map((m, idx) => {
                const total = m.base.itens.reduce((s, [, q, p]) => s + q * p, 0);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onUsarBase(m.id)}
                    className="group flex flex-col justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4 text-left transition-colors duration-150 hover:border-[var(--accent)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <FileText size={16} style={{ color: "var(--accent-text)" }} />
                        {idx === 0 && empresa.segmento === m.id && (
                          <span
                            className="text-xs font-medium"
                            style={{ color: "var(--accent-text)" }}
                          >
                            Recomendado
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">{m.nome}</h3>
                      <p className="mt-1 text-xs text-[var(--ink-dim)]">{m.descricao}</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-soft)] pt-3 text-xs tabular-nums">
                      <span className="text-[var(--ink-dim)]">
                        {m.base.itens.length} itens · base {brl(total)}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 font-semibold"
                        style={{ color: "var(--accent-text)" }}
                      >
                        Usar <ArrowRight size={13} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
