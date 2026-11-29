import { Building2, Cloud, FileText, Layers, LogOut, Palette, Users } from "lucide-react";
import type { Empresa } from "../lib/tipos";
import { varsDoTema } from "../lib/temas";
import { SeletorEmpresa } from "./SeletorEmpresa";

export type AbaWorkspace = "propostas" | "clientes" | "catalogo" | "marca" | "empresas";

type Props = {
  empresas: Empresa[];
  ativa: Empresa;
  aba: AbaWorkspace;
  onMudarAba: (aba: AbaWorkspace) => void;
  onSelecionarEmpresa: (id: string) => void;
  onNovaEmpresa: () => void;
  usuarioEmail?: string | null;
  modoNuvem?: boolean;
  onSair?: () => void;
  erro?: string;
  children: React.ReactNode;
};

const NAV: { id: AbaWorkspace; rotulo: string; rotuloCurto: string; Icone: typeof FileText }[] = [
  { id: "propostas", rotulo: "Propostas", rotuloCurto: "Propostas", Icone: FileText },
  { id: "clientes", rotulo: "Clientes", rotuloCurto: "Clientes", Icone: Users },
  { id: "catalogo", rotulo: "Catálogo", rotuloCurto: "Catálogo", Icone: Layers },
  { id: "marca", rotulo: "Identidade visual", rotuloCurto: "Marca", Icone: Palette },
  { id: "empresas", rotulo: "Empresas", rotuloCurto: "Empresas", Icone: Building2 },
];

export function LayoutWorkspace({
  empresas,
  ativa,
  aba,
  onMudarAba,
  onSelecionarEmpresa,
  onNovaEmpresa,
  usuarioEmail,
  modoNuvem,
  onSair,
  erro,
  children,
}: Props) {
  return (
    <div
      style={varsDoTema(ativa.temaPadrao, ativa.corMarca)}
      className="min-h-screen bg-[var(--app-bg)] pb-[calc(4.25rem+env(safe-area-inset-bottom))] text-[var(--ink)] lg:pb-0"
    >
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[var(--border-soft)] bg-[var(--sidebar-bg)] lg:flex">
        <div className="flex h-14 items-center border-b border-[var(--border-soft)] px-2.5">
          <div className="w-full">
            <SeletorEmpresa
              empresas={empresas}
              ativa={ativa}
              onSelecionar={onSelecionarEmpresa}
              onNovaEmpresa={onNovaEmpresa}
            />
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 px-2.5 py-3" aria-label="Navegação principal">
          {NAV.map(({ id, rotulo, Icone }) => {
            const selecionada = aba === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onMudarAba(id)}
                aria-current={selecionada ? "page" : undefined}
                className={`relative flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors duration-150 ${
                  selecionada
                    ? "bg-[var(--paper-2)] font-medium text-[var(--ink)]"
                    : "text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                }`}
              >
                {selecionada && (
                  <span
                    className="absolute bottom-1.5 left-0 top-1.5 w-[2.5px] rounded-r-full"
                    style={{ backgroundColor: "var(--accent)" }}
                    aria-hidden="true"
                  />
                )}
                <Icone
                  size={16}
                  className="shrink-0"
                  style={selecionada ? { color: "var(--accent-text)" } : undefined}
                />
                <span className="truncate">{rotulo}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-soft)] px-3.5 py-3">
          {modoNuvem && usuarioEmail ? (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink)]">
                  <Cloud size={12} style={{ color: "var(--accent-text)" }} /> Conectado
                </p>
                <p className="mt-0.5 truncate text-xs text-[var(--ink-dim)]">{usuarioEmail}</p>
              </div>
              {onSair && (
                <button
                  type="button"
                  onClick={onSair}
                  title="Sair da conta"
                  aria-label="Sair da conta"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                >
                  <LogOut size={15} />
                </button>
              )}
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: "var(--accent)" }}
                  aria-hidden="true"
                />
                <span className="truncate text-xs font-medium text-[var(--ink)]">PropostaFlow</span>
              </div>
              <p className="mt-0.5 truncate text-xs text-[var(--ink-dim)]">
                Modo local · /{ativa.slug}
              </p>
            </div>
          )}
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 lg:hidden">
          <div className="w-full">
            <SeletorEmpresa
              empresas={empresas}
              ativa={ativa}
              onSelecionar={onSelecionarEmpresa}
              onNovaEmpresa={onNovaEmpresa}
            />
          </div>
        </header>

        {erro && (
          <div className="border-b border-red-500/25 bg-red-600/10 px-4 py-2 text-center text-sm font-medium text-red-600">
            {erro}
          </div>
        )}

        <main className="min-h-[calc(100vh-3.5rem)] lg:min-h-screen">{children}</main>
      </div>

      <nav
        aria-label="Navegação mobile"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[var(--border-soft)] bg-[var(--sidebar-bg)] pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {NAV.map(({ id, rotuloCurto, Icone }) => {
          const selecionada = aba === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onMudarAba(id)}
              aria-current={selecionada ? "page" : undefined}
              className={`flex h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors duration-150 ${
                selecionada ? "font-medium text-[var(--ink)]" : "text-[var(--ink-dim)]"
              }`}
            >
              <Icone size={16} style={selecionada ? { color: "var(--accent-text)" } : undefined} />
              <span>{rotuloCurto}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
