import { useMemo, useState } from "react";
import { Clock, Eye, Flame, Plus, RefreshCw, Search } from "lucide-react";
import { format, subDays } from "date-fns";
import type { Empresa, Proposta, StatusProposta } from "../lib/tipos";
import { STATUS_PROPOSTA } from "../lib/empresas";
import { brl, datasProposta, formatarResumoValor, totalFinal } from "../lib/util";

type Props = {
  empresa: Empresa;
  propostas: Proposta[];
  onAbrir: (id: string) => void;
  onMudarStatus: (id: string, status: StatusProposta) => void;
  onNovaProposta: () => void;
  onAtualizar: () => void;
};

type Ordem = "recentes" | "maior_valor";

export function Pipeline({
  empresa,
  propostas,
  onAbrir,
  onMudarStatus,
  onNovaProposta,
  onAtualizar,
}: Props) {
  const [periodo, setPeriodo] = useState<"30" | "90" | "tudo">("90");
  const [busca, setBusca] = useState("");
  const [apenasQuentes, setApenasQuentes] = useState(false);
  const [apenasExpirando, setApenasExpirando] = useState(false);
  const [ordem, setOrdem] = useState<Ordem>("recentes");
  const [arrastandoId, setArrastandoId] = useState<string | null>(null);
  const [colunaHover, setColunaHover] = useState<StatusProposta | null>(null);

  const basePeriodo = useMemo(() => {
    if (periodo === "tudo") return propostas;
    const limite = subDays(new Date(), Number(periodo)).getTime();
    return propostas.filter((p) => new Date(p.criado_em).getTime() >= limite);
  }, [propostas, periodo]);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const lista = basePeriodo.filter((p) => {
      if (termo) {
        const bate =
          (p.titulo || "").toLowerCase().includes(termo) ||
          (p.codigo || "").toLowerCase().includes(termo) ||
          (p.clienteNome || "").toLowerCase().includes(termo) ||
          (p.clienteEmpresa || "").toLowerCase().includes(termo);
        if (!bate) return false;
      }
      if (apenasQuentes && (p.visualizacoes ?? 0) < 2) return false;
      if (apenasExpirando) {
        const d = datasProposta(p);
        if (p.status === "aceita" || p.status === "recusada") return false;
        if (!d.venceEmBreve && !d.vencida) return false;
      }
      return true;
    });

    return lista.sort((a, b) => {
      if (ordem === "maior_valor") return totalFinal(b) - totalFinal(a);
      return new Date(b.atualizado_em).getTime() - new Date(a.atualizado_em).getTime();
    });
  }, [basePeriodo, busca, apenasQuentes, apenasExpirando, ordem]);

  const totalFunil = basePeriodo
    .filter((p) => p.status !== "recusada")
    .reduce((s, p) => s + totalFinal(p), 0);
  const ticketMedio =
    basePeriodo.length > 0
      ? basePeriodo.reduce((s, p) => s + totalFinal(p), 0) / basePeriodo.length
      : 0;
  const ganhas = basePeriodo.filter((p) => p.status === "aceita");
  const valorGanho = ganhas.reduce((s, p) => s + totalFinal(p), 0);
  const encerradas = basePeriodo.filter((p) => p.status === "aceita" || p.status === "recusada");
  const conversao =
    encerradas.length > 0 ? Math.round((ganhas.length / encerradas.length) * 100) : 0;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
            Pipeline de vendas
          </h1>
          <p className="text-xs text-[var(--ink-dim)]">
            Visão completa do funil comercial de {empresa.nome}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Período do funil"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as "30" | "90" | "tudo")}
            className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="30" className="bg-[var(--paper)] text-[var(--ink)]">
              Últimos 30 dias
            </option>
            <option value="90" className="bg-[var(--paper)] text-[var(--ink)]">
              Últimos 90 dias
            </option>
            <option value="tudo" className="bg-[var(--paper)] text-[var(--ink)]">
              Todo o período
            </option>
          </select>

          <button
            type="button"
            onClick={onAtualizar}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
          >
            <RefreshCw size={13} /> Atualizar
          </button>

          <button
            type="button"
            onClick={onNovaProposta}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90"
          >
            <Plus size={15} /> Nova proposta
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 border-b border-[var(--border-soft)] sm:grid-cols-5 tabular-nums">
        <div className="border-b border-r border-[var(--border-soft)] px-4 py-3.5 sm:border-b-0 sm:px-6">
          <p className="text-xs text-[var(--ink-dim)]">Total no funil</p>
          <p className="mt-1 text-lg font-semibold text-[var(--ink)]">{brl(totalFunil)}</p>
        </div>
        <div className="border-b border-[var(--border-soft)] px-4 py-3.5 sm:border-b-0 sm:border-r sm:px-6">
          <p className="text-xs text-[var(--ink-dim)]">Ticket médio</p>
          <p className="mt-1 text-lg font-semibold text-[var(--ink)]">{brl(ticketMedio)}</p>
        </div>
        <div className="border-r border-[var(--border-soft)] px-4 py-3.5 sm:px-6">
          <p className="text-xs text-[var(--ink-dim)]">Propostas</p>
          <p className="mt-1 text-lg font-semibold text-[var(--ink)]">{basePeriodo.length}</p>
        </div>
        <div className="border-r border-[var(--border-soft)] px-4 py-3.5 sm:px-6">
          <p className="text-xs text-[var(--ink-dim)]">Conversão</p>
          <p className="mt-1 text-lg font-semibold" style={{ color: "var(--accent-text)" }}>
            {conversao}%
          </p>
        </div>
        <div className="col-span-2 border-t border-[var(--border-soft)] px-4 py-3.5 sm:col-span-1 sm:border-t-0 sm:px-6">
          <p className="text-xs text-[var(--ink-dim)]">Valor ganho</p>
          <p className="mt-1 text-lg font-semibold text-emerald-600">{brl(valorGanho)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative w-full sm:w-64">
            <Search
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
            />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar proposta ou cliente..."
              className="h-8 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
            />
          </label>

          <button
            type="button"
            aria-pressed={apenasQuentes}
            onClick={() => setApenasQuentes((v) => !v)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 ${
              apenasQuentes
                ? "border-amber-500/60 bg-amber-500/10 text-amber-600"
                : "border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
            }`}
          >
            <Flame size={13} /> Quentes (2+ leituras)
          </button>

          <button
            type="button"
            aria-pressed={apenasExpirando}
            onClick={() => setApenasExpirando((v) => !v)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 ${
              apenasExpirando
                ? "border-red-500/60 bg-red-500/10 text-red-500"
                : "border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
            }`}
          >
            <Clock size={13} /> Expirando
          </button>
        </div>

        <select
          aria-label="Ordenar cartões"
          value={ordem}
          onChange={(e) => setOrdem(e.target.value as Ordem)}
          className="h-8 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="recentes" className="bg-[var(--paper)] text-[var(--ink)]">
            Ordenar: Mais recentes
          </option>
          <option value="maior_valor" className="bg-[var(--paper)] text-[var(--ink)]">
            Ordenar: Maior valor
          </option>
        </select>
      </div>

      <div className="overflow-x-auto p-4 sm:p-6 lg:p-8">
        <div className="grid min-w-[1320px] grid-cols-6 gap-3.5">
          {STATUS_PROPOSTA.map((coluna) => {
            const itens = filtradas.filter((p) => (p.status ?? "rascunho") === coluna.id);
            const soma = itens.reduce((s, p) => s + totalFinal(p), 0);
            const emHover = colunaHover === coluna.id;

            return (
              <div
                key={coluna.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setColunaHover(coluna.id);
                }}
                onDragLeave={() => setColunaHover((a) => (a === coluna.id ? null : a))}
                onDrop={(e) => {
                  e.preventDefault();
                  const idSolto = e.dataTransfer.getData("text/plain") || arrastandoId;
                  setColunaHover(null);
                  setArrastandoId(null);
                  if (idSolto) onMudarStatus(idSolto, coluna.id);
                }}
                className={`flex min-h-[460px] flex-col rounded-xl border transition-colors duration-150 ${
                  emHover
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border-soft)] bg-[var(--sidebar-bg)]"
                }`}
              >
                <div className="border-b border-[var(--border-soft)] px-3 py-2.5 tabular-nums">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: coluna.cor }}
                      />
                      {coluna.nome}
                    </span>
                    <span className="rounded bg-[var(--paper-2)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-dim)]">
                      {itens.length}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[var(--ink-dim)]">{brl(soma)}</p>
                </div>

                <div className="flex-1 space-y-2.5 p-2.5">
                  {itens.length === 0 ? (
                    <p className="px-2 py-10 text-center text-xs text-[var(--ink-dim)]">
                      Nenhuma proposta nesta etapa
                    </p>
                  ) : (
                    itens.map((p) => {
                      const d = datasProposta(p);
                      const quente = (p.visualizacoes ?? 0) >= 2;
                      return (
                        <div
                          key={p.id}
                          draggable
                          onDragStart={(e) => {
                            setArrastandoId(p.id);
                            e.dataTransfer.setData("text/plain", p.id);
                          }}
                          onDragEnd={() => {
                            setArrastandoId(null);
                            setColunaHover(null);
                          }}
                          onClick={() => onAbrir(p.id)}
                          className="cursor-pointer rounded-lg border border-[var(--border-soft)] bg-[var(--paper)] p-3 shadow-sm transition-colors duration-150 hover:border-[var(--border-strong)]"
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <p className="line-clamp-2 text-xs font-semibold leading-snug text-[var(--ink)]">
                              {p.titulo || "Sem título"}
                            </p>
                            {quente && (
                              <Flame
                                size={13}
                                className="shrink-0 text-amber-500"
                                aria-label="Proposta quente"
                              />
                            )}
                          </div>

                          <p className="mt-1 truncate text-xs text-[var(--ink-dim)]">
                            {p.clienteNome || p.clienteEmpresa || "Sem cliente"}
                          </p>

                          <p className="mt-2.5 text-sm font-semibold text-[var(--ink)] tabular-nums">
                            {formatarResumoValor(p)}
                          </p>

                          <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-soft)] pt-2 text-[11px] text-[var(--ink-dim)] tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              {p.publicoAtivo ? (
                                <>
                                  <Eye size={11} /> {p.visualizacoes ?? 0}
                                </>
                              ) : (
                                "Rascunho"
                              )}
                            </span>
                            <span
                              className={
                                coluna.id !== "aceita" && coluna.id !== "recusada" && d.vencida
                                  ? "font-medium text-red-500"
                                  : ""
                              }
                            >
                              {coluna.id === "aceita" && p.aceitaEm
                                ? `Aceita ${format(new Date(p.aceitaEm), "dd/MM")}`
                                : `Até ${d.vence}`}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
