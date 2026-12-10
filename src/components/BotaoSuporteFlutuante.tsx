import { useEffect, useState } from "react";
import { BookOpen, EyeOff, HelpCircle, Keyboard, MessageCircle, Sparkles, X } from "lucide-react";
import { gerarLinkWhatsApp } from "../lib/assinatura";
import type { AbaWorkspace } from "./LayoutWorkspace";

type Props = {
  oculto: boolean;
  onIrParaAba: (aba: AbaWorkspace) => void;
  onOcultar: () => void;
};

export function BotaoSuporteFlutuante({ oculto, onIrParaAba, onOcultar }: Props) {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const atalho = (ev: KeyboardEvent) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "/") {
        ev.preventDefault();
        setAberto((v) => !v);
      }
    };
    window.addEventListener("keydown", atalho);
    return () => window.removeEventListener("keydown", atalho);
  }, []);

  if (oculto && !aberto) return null;

  return (
    <div className="fixed bottom-20 right-4 z-40 lg:bottom-5 lg:right-5 print:hidden">
      {aberto && (
        <div className="mb-2.5 w-80 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles size={14} style={{ color: "var(--accent-text)" }} />
              <span>Assistente & Novidades</span>
            </div>
            <button
              type="button"
              onClick={() => setAberto(false)}
              aria-label="Fechar painel rápido"
              className="text-[var(--ink-dim)] hover:text-[var(--ink)]"
            >
              <X size={15} />
            </button>
          </div>

          <div className="space-y-3 p-4 text-xs">
            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
              <p className="font-semibold text-[var(--ink)]">Novidades liberadas</p>
              <ul className="mt-1.5 space-y-1 text-[var(--ink-dim)]">
                <li>• Insights com gráficos e diagnóstico comercial IA</li>
                <li>• Importação CSV em lote para Clientes e Catálogo</li>
                <li>• Alçada de aprovação interna e Logs de Acesso</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                <Keyboard size={13} className="text-[var(--ink-dim)]" /> Atalhos rápidos
              </p>
              <div className="flex items-center justify-between rounded bg-[var(--sidebar-bg)] px-2.5 py-1.5 text-[11px]">
                <span className="text-[var(--ink-dim)]">Busca global</span>
                <kbd className="font-semibold text-[var(--ink)]">Ctrl + K</kbd>
              </div>
              <div className="flex items-center justify-between rounded bg-[var(--sidebar-bg)] px-2.5 py-1.5 text-[11px]">
                <span className="text-[var(--ink-dim)]">Abrir este painel</span>
                <kbd className="font-semibold text-[var(--ink)]">Ctrl + /</kbd>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-[var(--border-soft)] pt-3">
              <button
                type="button"
                onClick={() => {
                  setAberto(false);
                  onIrParaAba("ajuda");
                }}
                className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3 font-semibold text-[var(--on-accent)] hover:opacity-90"
              >
                <BookOpen size={13} />
                <span>Abrir Central de Ajuda</span>
              </button>

              <a
                href={gerarLinkWhatsApp("Olá! Preciso de suporte no painel do PropostaFlow.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-600/10 px-3 font-semibold text-emerald-700 hover:bg-emerald-600/15"
              >
                <MessageCircle size={13} />
                <span>Suporte via WhatsApp</span>
              </a>

              {!oculto && (
                <button
                  type="button"
                  onClick={() => {
                    setAberto(false);
                    onOcultar();
                  }}
                  className="flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-[var(--border-soft)] px-3 font-medium text-[var(--ink-dim)] hover:text-[var(--ink)]"
                >
                  <EyeOff size={13} />
                  <span>Ocultar botão flutuante</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {!oculto && (
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          title="Ajuda rápida e novidades (Ctrl + /)"
          aria-label="Ajuda rápida e novidades"
          className="ml-auto flex h-10 items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--paper)] px-3.5 text-xs font-semibold text-[var(--ink)] shadow-lg transition-transform hover:scale-[1.02]"
        >
          <HelpCircle size={16} style={{ color: "var(--accent-text)" }} />
          <span className="hidden sm:inline">Ajuda</span>
        </button>
      )}
    </div>
  );
}
