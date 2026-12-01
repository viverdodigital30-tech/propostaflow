import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { format } from "date-fns";
import type { Empresa, Proposta, StatusAprovacaoInterna } from "../lib/tipos";
import { infoStatus } from "../lib/empresas";
import { brl, totalFinal } from "../lib/util";

type Props = {
  empresa: Empresa;
  propostas: Proposta[];
  onAbrirProposta: (id: string) => void;
  onDecidirAprovacao: (
    id: string,
    decisao: StatusAprovacaoInterna,
    nota: string,
  ) => Promise<void>;
  onAtualizar: () => void;
};

type FiltroAba = "pendentes" | "aprovadas" | "ajustes" | "todas";

export function Aprovacoes({
  empresa,
  propostas,
  onAbrirProposta,
  onDecidirAprovacao,
  onAtualizar,
}: Props) {
  const [aba, setAba] = useState<FiltroAba>("pendentes");
  const [busca, setBusca] = useState("");
  const [editandoNotaId, setEditandoNotaId] = useState<string | null>(null);
  const [notaTexto, setNotaTexto] = useState("");
  const [processandoId, setProcessandoId] = useState<string | null>(null);

  const resumo = useMemo(() => {
    const pendentes = propostas.filter((p) => p.aprovacaoInterna === "pendente");
    const descontoAlto = propostas.filter(
      (p) =>
        p.desconto >= 15 &&
        p.aprovacaoInterna !== "aprovada" &&
        p.aprovacaoInterna !== "pendente" &&
        (p.status ?? "rascunho") === "rascunho",
    );
    const aprovadas = propostas.filter((p) => p.aprovacaoInterna === "aprovada");
    const rejeitadas = propostas.filter((p) => p.aprovacaoInterna === "rejeitada");
    return {
      pendentes: pendentes.length,
      descontoAlto: descontoAlto.length,
      aprovadas: aprovadas.length,
      rejeitadas: rejeitadas.length,
    };
  }, [propostas]);

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return propostas.filter((p) => {
      const statusAp = p.aprovacaoInterna ?? "dispensada";
      const precisaAtencaoDesconto =
        p.desconto >= 15 && statusAp === "dispensada" && (p.status ?? "rascunho") === "rascunho";

      if (aba === "pendentes" && statusAp !== "pendente" && !precisaAtencaoDesconto) {
        return false;
      }
      if (aba === "aprovadas" && statusAp !== "aprovada") return false;
      if (aba === "ajustes" && statusAp !== "rejeitada") return false;

      if (!q) return true;
      return (
        (p.titulo || "").toLowerCase().includes(q) ||
        (p.clienteNome || "").toLowerCase().includes(q) ||
        (p.clienteEmpresa || "").toLowerCase().includes(q) ||
        (p.codigo || "").toLowerCase().includes(q)
      );
    });
  }, [propostas, aba, busca]);

  const decidir = async (id: string, decisao: StatusAprovacaoInterna, nota = "") => {
    try {
      setProcessandoId(id);
      await onDecidirAprovacao(id, decisao, nota.trim());
      setEditandoNotaId(null);
      setNotaTexto("");
    } finally {
      setProcessandoId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-9">
      <header className="flex flex-col gap-4 border-b border-[var(--border-soft)] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
              Aprovações
            </h1>
            <span className="rounded-full border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-dim)] tabular-nums">
              {resumo.pendentes} pendente{resumo.pendentes === 1 ? "" : "s"}
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--ink-dim)]">
            Valide propostas com condições especiais ou descontos elevados antes do envio comercial em{" "}
            <strong className="font-medium text-[var(--ink)]">{empresa.nome}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={onAtualizar}
          className="inline-flex h-9 items-center gap-1.5 self-start rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] sm:self-auto"
        >
          <RefreshCw size={13} />
          <span>Atualizar</span>
        </button>
      </header>

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Aguardando aprovação</span>
            <Clock size={14} className="text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[var(--ink)] tabular-nums">
            {resumo.pendentes}
          </p>
          <p className="mt-0.5 text-xs text-[var(--ink-dim)]">Solicitações diretas no editor</p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Desconto &ge; 15%</span>
            <AlertTriangle size={14} className="text-orange-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[var(--ink)] tabular-nums">
            {resumo.descontoAlto}
          </p>
          <p className="mt-0.5 text-xs text-[var(--ink-dim)]">Rascunhos com margem reduzida</p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Liberadas p/ envio</span>
            <ShieldCheck size={14} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[var(--ink)] tabular-nums">
            {resumo.aprovadas}
          </p>
          <p className="mt-0.5 text-xs text-[var(--ink-dim)]">Aprovadas pela gestão</p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Ajustes solicitados</span>
            <ShieldAlert size={14} className="text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-[var(--ink)] tabular-nums">
            {resumo.rejeitadas}
          </p>
          <p className="mt-0.5 text-xs text-[var(--ink-dim)]">Aguardando revisão de escopo/preço</p>
        </div>
      </section>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap rounded-lg border border-[var(--border-soft)] bg-[var(--paper)] p-0.5 text-xs">
          {(
            [
              ["pendentes", `Para revisar (${resumo.pendentes + resumo.descontoAlto})`],
              ["aprovadas", `Aprovadas (${resumo.aprovadas})`],
              ["ajustes", `Com ajustes (${resumo.rejeitadas})`],
              ["todas", `Todas (${propostas.length})`],
            ] as const
          ).map(([id, rotulo]) => (
            <button
              key={id}
              type="button"
              onClick={() => setAba(id)}
              className={`h-8 rounded-md px-3 font-medium transition-colors ${
                aba === id
                  ? "bg-[var(--paper-2)] text-[var(--ink)]"
                  : "text-[var(--ink-dim)] hover:text-[var(--ink)]"
              }`}
            >
              {rotulo}
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:max-w-xs">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar proposta ou cliente..."
            className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      </div>

      {filtradas.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--paper)] px-6 py-12 text-center">
          <ShieldCheck size={28} className="mx-auto text-emerald-600" />
          <p className="mt-3 text-sm font-medium text-[var(--ink)]">
            Nenhuma proposta aguardando aprovação neste filtro
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">
            Você pode solicitar revisão interna diretamente dentro do editor de qualquer proposta ou quando aplicar descontos acima de 15%.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {filtradas.map((p) => {
            const st = infoStatus(p.status);
            const ap = p.aprovacaoInterna ?? "dispensada";
            const valor = totalFinal(p);
            const carregando = processandoId === p.id;
            const pedindoNota = editandoNotaId === p.id;

            return (
              <article
                key={p.id}
                className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4 transition-colors hover:border-[var(--border-strong)] sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {p.codigo && (
                        <span className="rounded bg-[var(--sidebar-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-dim)] tabular-nums">
                          {p.codigo}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink)]">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: st.cor }} />
                        {st.nome}
                      </span>

                      {ap === "pendente" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-600">
                          <Clock size={11} /> Aguardando aprovação
                        </span>
                      )}
                      {ap === "aprovada" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600">
                          <CheckCircle2 size={11} /> Aprovada para envio
                        </span>
                      )}
                      {ap === "rejeitada" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium text-rose-600">
                          <XCircle size={11} /> Ajuste solicitado
                        </span>
                      )}
                      {p.desconto > 0 && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums ${
                            p.desconto >= 15
                              ? "bg-orange-500/15 text-orange-600"
                              : "bg-[var(--sidebar-bg)] text-[var(--ink-dim)]"
                          }`}
                        >
                          Desconto: {p.desconto}%
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2 truncate text-base font-semibold text-[var(--ink)]">
                      {p.titulo || "Proposta sem título"}
                    </h2>

                    <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                      Cliente:{" "}
                      <strong className="font-medium text-[var(--ink)]">
                        {p.clienteNome || "Não informado"}
                      </strong>
                      {p.clienteEmpresa ? ` (${p.clienteEmpresa})` : ""} · Valor líquido:{" "}
                      <strong className="font-semibold text-[var(--ink)] tabular-nums">
                        {brl(valor)}
                      </strong>
                      {p.aprovadaInternamenteEm && (
                        <>
                          {" "}
                          · Aprovada em{" "}
                          {format(new Date(p.aprovadaInternamenteEm), "dd/MM/yyyy HH:mm")}
                        </>
                      )}
                    </p>

                    {p.aprovacaoNota && (
                      <div className="mt-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 py-2 text-xs text-[var(--ink)]">
                        <span className="font-semibold text-[var(--ink-dim)]">Parecer interno: </span>
                        {p.aprovacaoNota}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAbrirProposta(p.id)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
                    >
                      <ExternalLink size={13} />
                      <span>Revisar documento</span>
                    </button>

                    {ap !== "aprovada" && (
                      <button
                        type="button"
                        disabled={carregando}
                        onClick={() =>
                          void decidir(p.id, "aprovada", "Condições comerciais validadas para envio.")
                        }
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-600 px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                      >
                        <CheckCircle2 size={13} />
                        <span>Aprovar envio</span>
                      </button>
                    )}

                    {ap !== "rejeitada" && (
                      <button
                        type="button"
                        disabled={carregando}
                        onClick={() => {
                          setEditandoNotaId(pedindoNota ? null : p.id);
                          setNotaTexto(p.aprovacaoNota ?? "");
                        }}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-medium text-rose-600 hover:bg-rose-500/15 disabled:opacity-60"
                      >
                        <XCircle size={13} />
                        <span>Solicitar ajuste</span>
                      </button>
                    )}

                    {ap === "dispensada" && p.desconto >= 15 && (
                      <button
                        type="button"
                        disabled={carregando}
                        onClick={() =>
                          void decidir(
                            p.id,
                            "pendente",
                            `Desconto de ${p.desconto}% requer validação gerencial.`,
                          )
                        }
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 text-xs font-medium text-amber-600 hover:bg-amber-500/15 disabled:opacity-60"
                      >
                        <Clock size={13} />
                        <span>Marcar pendente</span>
                      </button>
                    )}
                  </div>
                </div>

                {pedindoNota && (
                  <form
                    onSubmit={(ev) => {
                      ev.preventDefault();
                      void decidir(
                        p.id,
                        "rejeitada",
                        notaTexto || "Revisar margem de desconto ou condições de pagamento.",
                      );
                    }}
                    className="mt-4 flex flex-col gap-2 border-t border-[var(--border-soft)] pt-3 sm:flex-row"
                  >
                    <input
                      type="text"
                      autoFocus
                      required
                      value={notaTexto}
                      onChange={(e) => setNotaTexto(e.target.value)}
                      placeholder="Explique o ajuste necessário (ex.: reduzir desconto para 10% ou parcelar em 2x)..."
                      className="h-9 flex-1 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditandoNotaId(null)}
                        className="h-9 rounded-md px-3 text-xs font-medium text-[var(--ink-dim)] hover:bg-[var(--paper-2)]"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={carregando}
                        className="h-9 rounded-md bg-rose-600 px-3.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                      >
                        Registrar ajuste
                      </button>
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
