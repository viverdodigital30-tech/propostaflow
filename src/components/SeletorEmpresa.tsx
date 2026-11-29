import { useEffect, useRef, useState } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import type { Empresa } from "../lib/tipos";
import { nomeDoSegmento } from "../lib/empresas";
import { AvatarEmpresa } from "./AvatarEmpresa";

type Props = {
  empresas: Empresa[];
  ativa: Empresa;
  onSelecionar: (id: string) => void;
  onNovaEmpresa: () => void;
};

export function SeletorEmpresa({ empresas, ativa, onSelecionar, onNovaEmpresa }: Props) {
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fecharFora = (ev: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(ev.target as Node)) {
        setAberto(false);
      }
    };
    const fecharEsc = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setAberto(false);
    };
    document.addEventListener("mousedown", fecharFora);
    document.addEventListener("keydown", fecharEsc);
    return () => {
      document.removeEventListener("mousedown", fecharFora);
      document.removeEventListener("keydown", fecharEsc);
    };
  }, [aberto]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        aria-haspopup="listbox"
        className="flex h-10 w-full items-center gap-2.5 rounded-md px-2 text-left transition-colors duration-150 hover:bg-[var(--paper-2)]"
      >
        <AvatarEmpresa empresa={ativa} tamanho="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight text-[var(--ink)]">{ativa.nome}</p>
          <p className="truncate text-xs leading-tight text-[var(--ink-dim)]">{nomeDoSegmento(ativa.segmento)}</p>
        </div>
        <ChevronsUpDown size={14} className="shrink-0 text-[var(--ink-dim)]" />
      </button>

      {aberto && (
        <div
          role="listbox"
          aria-label="Alternar empresa"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--paper)] shadow-xl"
        >
          <div className="border-b border-[var(--border-soft)] px-3 py-2 text-xs font-medium text-[var(--ink-dim)]">
            Ambientes da conta
          </div>
          <div className="max-h-64 overflow-y-auto p-1">
            {empresas.map((emp) => {
              const selecionada = emp.id === ativa.id;
              return (
                <button
                  key={emp.id}
                  type="button"
                  role="option"
                  aria-selected={selecionada}
                  onClick={() => {
                    onSelecionar(emp.id);
                    setAberto(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left transition-colors duration-150 ${
                    selecionada ? "bg-[var(--paper-2)]" : "hover:bg-[var(--paper-2)]"
                  }`}
                >
                  <AvatarEmpresa empresa={emp} tamanho="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--ink)]">{emp.nome}</p>
                    <p className="truncate text-xs text-[var(--ink-dim)]">{nomeDoSegmento(emp.segmento)}</p>
                  </div>
                  {selecionada && <Check size={15} className="shrink-0 text-[var(--accent)]" />}
                </button>
              );
            })}
          </div>
          <div className="border-t border-[var(--border-soft)] p-1">
            <button
              type="button"
              onClick={() => {
                setAberto(false);
                onNovaEmpresa();
              }}
              className="flex h-9 w-full items-center gap-2 rounded-md px-2 text-sm font-medium text-[var(--ink)] transition-colors duration-150 hover:bg-[var(--paper-2)]"
            >
              <Plus size={15} className="text-[var(--accent)]" />
              <span>Nova empresa</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
