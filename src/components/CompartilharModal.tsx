import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  History,
  Link2,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { format } from "date-fns";
import type { EventoProposta, Proposta } from "../lib/tipos";
import { listarEventosProposta } from "../lib/propostaPublica";
import { gerarTokenPublico, linkWhatsApp, urlPublicaProposta } from "../lib/util";

type Props = {
  aberto: boolean;
  proposta: Proposta;
  onFechar: () => void;
  onAtualizarCompartilhamento: (patch: Partial<Proposta>) => Promise<void>;
};

export function CompartilharModal({
  aberto,
  proposta,
  onFechar,
  onAtualizarCompartilhamento,
}: Props) {
  const [copiado, setCopiado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [eventos, setEventos] = useState<EventoProposta[]>([]);

  useEffect(() => {
    if (!aberto) return;
    let ativo = true;
    void listarEventosProposta(proposta.id).then((lista) => {
      if (ativo) setEventos(lista);
    });
    return () => {
      ativo = false;
    };
  }, [aberto, proposta.id, proposta.visualizacoes, proposta.aceitaEm]);

  if (!aberto) return null;

  const ativo = Boolean(proposta.publicoAtivo && proposta.publicToken);
  const bloqueado =
    proposta.aprovacaoInterna === "pendente" || proposta.aprovacaoInterna === "rejeitada";
  const url = ativo ? urlPublicaProposta(proposta.publicToken) : "";

  const alternarLink = async () => {
    if (bloqueado && !ativo) return;
    try {
      setSalvando(true);
      if (ativo) {
        await onAtualizarCompartilhamento({ publicoAtivo: false });
      } else {
        const token = proposta.publicToken || gerarTokenPublico();
        await onAtualizarCompartilhamento({
          publicToken: token,
          publicoAtivo: true,
        });
      }
    } finally {
      setSalvando(false);
    }
  };

  const copiarLink = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      // Fallback manual caso clipboard esteja bloqueado
    }
  };

  const visualizacoes = proposta.visualizacoes ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px] print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-compartilhar"
      onClick={onFechar}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
          <div className="flex items-center gap-2">
            <Link2 size={16} style={{ color: "var(--accent-text)" }} />
            <h2 id="titulo-compartilhar" className="text-base font-semibold">
              Link público, rastreio e aceite digital
            </h2>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4">
            <div>
              <p className="text-sm font-medium text-[var(--ink)]">
                {ativo ? "Link público ativo" : "Link público desativado"}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                {ativo
                  ? "O cliente abre sem login, baixa em PDF e formaliza o aceite com hash SHA-256."
                  : "Ative para gerar um link exclusivo com rastreamento de abertura e aceite online."}
              </p>
              {bloqueado && !ativo && (
                <p className="mt-1 text-xs font-medium text-amber-600">
                  Link bloqueado: a proposta aguarda aprovação interna.
                </p>
              )}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={ativo}
              disabled={salvando || (bloqueado && !ativo)}
              onClick={() => void alternarLink()}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 disabled:opacity-60 ${
                ativo ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-150 ${
                  ativo ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {ativo && (
            <div className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">
                  Link exclusivo para o cliente
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={url}
                    onFocus={(e) => e.currentTarget.select()}
                    className="h-9 min-w-0 flex-1 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 text-xs text-[var(--ink)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void copiarLink()}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
                  >
                    {copiado ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiado ? "Copiado" : "Copiar"}</span>
                  </button>
                </div>
              </label>

              <div className="flex flex-wrap gap-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--border-strong)]"
                >
                  <ExternalLink size={14} /> Abrir visão do cliente
                </a>
                <a
                  href={linkWhatsApp(proposta)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <MessageCircle size={14} /> Enviar no WhatsApp
                </a>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-soft)] pt-4 text-xs tabular-nums">
            <div className="rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
              <p className="flex items-center gap-1.5 text-[var(--ink-dim)]">
                <Eye size={13} /> Visualizações
              </p>
              <p className="mt-1 text-base font-semibold text-[var(--ink)]">{visualizacoes}</p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">
                {proposta.ultimaVisualizacaoEm
                  ? `Última em ${format(new Date(proposta.ultimaVisualizacaoEm), "dd/MM 'às' HH:mm")}`
                  : "Ainda não aberta"}
              </p>
            </div>

            <div className="rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
              <p className="flex items-center gap-1.5 text-[var(--ink-dim)]">
                <CheckCircle2 size={13} /> Aceite digital
              </p>
              <p className="mt-1 text-sm font-semibold text-[var(--ink)]">
                {proposta.aceitaEm ? proposta.aceiteNome || "Aprovada" : "Aguardando"}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">
                {proposta.aceitaEm
                  ? format(new Date(proposta.aceitaEm), "dd/MM/yyyy 'às' HH:mm")
                  : "Pendente de confirmação"}
              </p>
            </div>
          </div>

          {proposta.aceiteHash && (
            <div className="rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3 text-xs">
              <p className="flex items-center gap-1.5 font-medium text-[var(--ink)]">
                <ShieldCheck size={13} style={{ color: "var(--accent-text)" }} />
                Certificado SHA-256
              </p>
              <p className="mt-1 break-all text-[11px] text-[var(--ink-dim)]">
                {proposta.aceiteHash}
              </p>
            </div>
          )}

          {eventos.length > 0 && (
            <div className="space-y-2 border-t border-[var(--border-soft)] pt-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
                <History size={13} className="text-[var(--ink-dim)]" /> Trilha de auditoria
              </p>
              <ul className="max-h-36 divide-y divide-[var(--border-soft)] overflow-y-auto rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] text-xs tabular-nums">
                {eventos.map((ev) => (
                  <li key={ev.id} className="flex items-center justify-between gap-2 px-3 py-2">
                    <span className="truncate text-[var(--ink)]">{ev.descricao}</span>
                    <span className="shrink-0 text-[11px] text-[var(--ink-dim)]">
                      {format(new Date(ev.criado_em), "dd/MM HH:mm")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
