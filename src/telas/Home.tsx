import { useState } from "react";
import { ArrowRight, Columns3, Copy, Eye, List, Plus, Search, Trash2 } from "lucide-react";
import { format } from "date-fns";
import type { Empresa, ModeloEmpresa, Proposta, StatusProposta } from "../lib/tipos";
import { infoStatus, STATUS_PROPOSTA } from "../lib/empresas";
import { brl, datasProposta, formatarResumoValor, totalFinal } from "../lib/util";
import { NovaPropostaModal } from "../components/NovaPropostaModal";

type Props = {
  empresa: Empresa;
  propostas: Proposta[];
  modelosProprios: ModeloEmpresa[];
  onNova: (modelo: string) => void;
  onNovaDeModeloProprio: (modelo: ModeloEmpresa) => void;
  onRemoverModeloProprio: (id: string) => void;
  onAbrir: (id: string) => void;
  onMudarStatus: (id: string, status: StatusProposta) => void;
  onDuplicar: (p: Proposta) => void;
  onApagar: (id: string) => void;
  onApagarExemplos: () => void;
  onIrParaMarca: () => void;
};

type FiltroStatus = "todas" | StatusProposta;
type ModoVisao = "lista" | "kanban";

export function Home({
  empresa,
  propostas,
  modelosProprios,
  onNova,
  onNovaDeModeloProprio,
  onRemoverModeloProprio,
  onAbrir,
  onMudarStatus,
  onDuplicar,
  onApagar,
  onApagarExemplos,
  onIrParaMarca,
}: Props) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroStatus>("todas");
  const [visao, setVisao] = useState<ModoVisao>("lista");
  const [arrastandoId, setArrastandoId] = useState<string | null>(null);
  const [colunaHover, setColunaHover] = useState<StatusProposta | null>(null);
  const [modalModelo, setModalModelo] = useState(false);

  const temExemplo = propostas.some((p) => p.exemplo);

  const totalEmAberto = propostas
    .filter((p) =>
      ["rascunho", "enviada", "visualizada", "negociando"].includes(p.status ?? "rascunho"),
    )
    .reduce((acc, p) => acc + totalFinal(p), 0);

  const aceitas = propostas.filter((p) => p.status === "aceita");
  const totalAceito = aceitas.reduce((acc, p) => acc + totalFinal(p), 0);
  const ticketMedio =
    propostas.length > 0
      ? propostas.reduce((acc, p) => acc + totalFinal(p), 0) / propostas.length
      : 0;
  const encerradas = propostas.filter((p) => p.status === "aceita" || p.status === "recusada").length;
  const taxaAprovacao = encerradas > 0 ? Math.round((aceitas.length / encerradas) * 100) : null;

  const filtradasPorBusca = busca.trim()
    ? propostas.filter((p) => {
        const termo = busca.trim().toLowerCase();
        return (
          (p.titulo || "").toLowerCase().includes(termo) ||
          (p.codigo || "").toLowerCase().includes(termo) ||
          (p.clienteNome || "").toLowerCase().includes(termo) ||
          (p.clienteEmpresa || "").toLowerCase().includes(termo)
        );
      })
    : propostas;

  const filtradas = filtradasPorBusca.filter((p) => {
    const statusAtual = p.status ?? "rascunho";
    return filtro === "todas" || statusAtual === filtro;
  });

  const apagar = (p: Proposta) => {
    if (window.confirm(`Apagar a proposta "${p.titulo}"? Não dá para desfazer.`)) onApagar(p.id);
  };

  return (
    <div className="flex flex-col">
      <div className="sticky top-14 z-10 flex h-14 items-center justify-between gap-4 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h1 className="truncate text-base font-semibold tracking-tight text-[var(--ink)]">
            Propostas
          </h1>
          <span className="hidden text-xs text-[var(--ink-dim)] sm:inline tabular-nums">
            {propostas.length} {propostas.length === 1 ? "documento" : "documentos"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setModalModelo(true)}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
        >
          <Plus size={16} />
          <span>Nova proposta</span>
        </button>
      </div>

      {!empresa.logoUrl && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-4 py-2.5 text-sm sm:px-6 lg:px-8">
          <p className="text-xs text-[var(--ink-dim)]">
            Adicione o logotipo e a tipografia de{" "}
            <strong className="font-medium text-[var(--ink)]">{empresa.nome}</strong> para personalizar os PDFs gerados.
          </p>
          <button
            type="button"
            onClick={onIrParaMarca}
            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
            style={{ color: "var(--accent-text)" }}
          >
            <span>Configurar identidade</span>
            <ArrowRight size={13} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 border-b border-[var(--border-soft)] sm:grid-cols-4">
        <div className="border-b border-r border-[var(--border-soft)] px-4 py-4 sm:border-b-0 sm:px-6 lg:px-8">
          <p className="text-xs text-[var(--ink-dim)]">Em negociação</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink)] tabular-nums">
            {brl(totalEmAberto)}
          </p>
        </div>
        <div className="border-b border-[var(--border-soft)] px-4 py-4 sm:border-b-0 sm:border-r sm:px-6 lg:px-8">
          <p className="text-xs text-[var(--ink-dim)]">Aprovado</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink)] tabular-nums">
            {brl(totalAceito)}
          </p>
        </div>
        <div className="border-r border-[var(--border-soft)] px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-xs text-[var(--ink-dim)]">Ticket médio</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink)] tabular-nums">
            {brl(ticketMedio)}
          </p>
        </div>
        <div className="px-4 py-4 sm:px-6 lg:px-8">
          <p className="text-xs text-[var(--ink-dim)]">Taxa de aprovação</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink)] tabular-nums">
            {taxaAprovacao !== null ? `${taxaAprovacao}%` : "Sem histórico"}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 overflow-x-auto">
          <div
            role="group"
            aria-label="Modo de visualização"
            className="inline-flex shrink-0 items-center rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setVisao("lista")}
              aria-pressed={visao === "lista"}
              className={`inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs transition-colors duration-150 ${
                visao === "lista"
                  ? "bg-[var(--paper)] font-semibold text-[var(--ink)] shadow-sm"
                  : "text-[var(--ink-dim)] hover:text-[var(--ink)]"
              }`}
            >
              <List size={13} /> Lista
            </button>
            <button
              type="button"
              onClick={() => setVisao("kanban")}
              aria-pressed={visao === "kanban"}
              className={`inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs transition-colors duration-150 ${
                visao === "kanban"
                  ? "bg-[var(--paper)] font-semibold text-[var(--ink)] shadow-sm"
                  : "text-[var(--ink-dim)] hover:text-[var(--ink)]"
              }`}
            >
              <Columns3 size={13} /> Kanban
            </button>
          </div>

          {visao === "lista" && (
            <div
              className="no-scrollbar flex items-center gap-0.5 overflow-x-auto sm:gap-1"
              role="tablist"
              aria-label="Filtrar por situação"
            >
              {(
                [
                  ["todas", "Todas"],
                  ["rascunho", "Rascunhos"],
                  ["enviada", "Enviadas"],
                  ["visualizada", "Visualizadas"],
                  ["negociando", "Negociando"],
                  ["aceita", "Aprovadas"],
                  ["recusada", "Recusadas"],
                ] as const
              ).map(([id, rotulo]) => {
                const ativo = filtro === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={ativo}
                    onClick={() => setFiltro(id)}
                    className={`h-8 shrink-0 rounded-md px-2 text-xs transition-colors duration-150 sm:px-2.5 ${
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
          )}
        </div>

        <div className="flex items-center gap-3">
          {temExemplo && (
            <button
              type="button"
              onClick={onApagarExemplos}
              className="shrink-0 text-xs font-medium text-[var(--ink-dim)] transition-colors duration-150 hover:text-[var(--ink)]"
            >
              Limpar exemplos
            </button>
          )}
          <label className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              size={14}
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
            />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar proposta ou cliente"
              className="h-8 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-dim)] transition-colors duration-150 focus:border-[var(--accent)] focus:outline-none"
            />
          </label>
        </div>
      </div>

      {visao === "kanban" ? (
        <div className="overflow-x-auto p-4 sm:p-6 lg:p-8">
          <div className="grid min-w-[1180px] grid-cols-6 gap-4">
            {STATUS_PROPOSTA.map((coluna) => {
              const itensColuna = filtradasPorBusca.filter(
                (p) => (p.status ?? "rascunho") === coluna.id,
              );
              const somaColuna = itensColuna.reduce((acc, p) => acc + totalFinal(p), 0);
              const emHover = colunaHover === coluna.id;

              return (
                <div
                  key={coluna.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setColunaHover(coluna.id);
                  }}
                  onDragLeave={() => setColunaHover((atual) => (atual === coluna.id ? null : atual))}
                  onDrop={(e) => {
                    e.preventDefault();
                    const idSolto = e.dataTransfer.getData("text/plain") || arrastandoId;
                    setColunaHover(null);
                    setArrastandoId(null);
                    if (idSolto) onMudarStatus(idSolto, coluna.id);
                  }}
                  className={`flex min-h-[420px] flex-col rounded-lg border transition-colors duration-150 ${
                    emHover
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-soft)] bg-[var(--sidebar-bg)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border-soft)] px-3.5 py-3 tabular-nums">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: coluna.cor }}
                      />
                      <h2 className="text-xs font-semibold text-[var(--ink)]">{coluna.nome}</h2>
                      <span className="text-xs text-[var(--ink-dim)]">{itensColuna.length}</span>
                    </div>
                    <span className="text-xs font-medium text-[var(--ink-dim)]">
                      {brl(somaColuna)}
                    </span>
                  </div>

                  <div className="flex-1 space-y-2.5 p-2.5">
                    {itensColuna.length === 0 ? (
                      <p className="px-2 py-8 text-center text-xs text-[var(--ink-dim)]">
                        Arraste uma proposta para cá
                      </p>
                    ) : (
                      itensColuna.map((p) => {
                        const datas = datasProposta(p);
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
                            className="cursor-pointer rounded-md border border-[var(--border-soft)] bg-[var(--paper)] p-3.5 transition-colors duration-150 hover:border-[var(--border-strong)]"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold leading-snug text-[var(--ink)]">
                                {p.titulo || "Sem título"}
                              </p>
                              <span className="shrink-0 text-[11px] text-[var(--ink-dim)] tabular-nums">
                                {p.codigo || ""}
                              </span>
                            </div>

                            <p className="mt-1 truncate text-xs text-[var(--ink-dim)]">
                              {[p.clienteNome, p.clienteEmpresa].filter(Boolean).join(" · ") ||
                                "Sem cliente"}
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
                                  "Privada"
                                )}
                              </span>
                              <span
                                className={
                                  coluna.id !== "aceita" && coluna.id !== "recusada" && datas.vencida
                                    ? "font-medium text-red-500"
                                    : ""
                                }
                              >
                                {coluna.id === "aceita" && p.aceitaEm
                                  ? `Aceita ${format(new Date(p.aceitaEm), "dd/MM")}`
                                  : `Até ${datas.vence}`}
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
      ) : filtradas.length === 0 ? (
        <div className="px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[var(--ink)]">
            {propostas.length === 0
              ? `Nenhuma proposta criada para ${empresa.nome}`
              : "Nenhuma proposta corresponde aos filtros atuais"}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">
            {propostas.length === 0
              ? "Escolha um modelo estruturado para gerar a primeira proposta comercial desta empresa."
              : "Limpe a busca ou altere o filtro de situação acima."}
          </p>
          {propostas.length === 0 && (
            <button
              type="button"
              onClick={() => setModalModelo(true)}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
            >
              <Plus size={15} /> Criar primeira proposta
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="divide-y divide-[var(--border-soft)] lg:hidden">
            {filtradas.map((p) => {
              const st = infoStatus(p.status);
              return (
                <div key={p.id} className="flex items-start gap-3 px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => onAbrir(p.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="text-sm font-medium leading-snug text-[var(--ink)]">
                      {p.titulo || "Sem título"}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                      {[p.clienteNome, p.clienteEmpresa].filter(Boolean).join(" · ") || "Sem cliente"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
                      <span className="inline-flex items-center gap-1.5 text-[var(--ink)]">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: st.cor }} />
                        {st.nome}
                      </span>
                      <span className="font-medium text-[var(--ink)]">{formatarResumoValor(p)}</span>
                      <span className="text-[var(--ink-dim)]">
                        {format(new Date(p.atualizado_em), "dd/MM/yyyy")}
                      </span>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center">
                    <button
                      type="button"
                      aria-label="Duplicar proposta"
                      onClick={() => onDuplicar(p)}
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                    >
                      <Copy size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Apagar proposta"
                      onClick={() => apagar(p)}
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-red-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border-soft)] text-left text-xs text-[var(--ink-dim)]">
                  <th className="py-2.5 pl-8 pr-4 font-medium">Proposta</th>
                  <th className="px-4 py-2.5 font-medium">Cliente</th>
                  <th className="px-4 py-2.5 font-medium">Situação</th>
                  <th className="px-4 py-2.5 font-medium">Validade</th>
                  <th className="px-4 py-2.5 text-right font-medium">Valor</th>
                  <th className="w-24 py-2.5 pl-4 pr-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-soft)]">
                {filtradas.map((p) => {
                  const st = infoStatus(p.status);
                  const datas = datasProposta(p);
                  return (
                    <tr
                      key={p.id}
                      onClick={() => onAbrir(p.id)}
                      className="group cursor-pointer transition-colors duration-150 hover:bg-[var(--paper-2)]"
                    >
                      <td className="max-w-md py-3.5 pl-8 pr-4">
                        <p className="truncate font-medium text-[var(--ink)]">
                          {p.titulo || "Sem título"}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--ink-dim)] tabular-nums">
                          {p.codigo || "Sem código"}
                          {p.publicoAtivo
                            ? ` · ${p.visualizacoes ?? 0} ${(p.visualizacoes ?? 0) === 1 ? "visualização" : "visualizações"}`
                            : ""}
                          {p.aceitaEm ? " · Aceite digital" : ""}
                          {p.exemplo ? " · Exemplo" : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm text-[var(--ink)]">{p.clienteNome || "Sem cliente"}</p>
                        {p.clienteEmpresa && (
                          <p className="text-xs text-[var(--ink-dim)]">{p.clienteEmpresa}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <label className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2 py-1 text-xs text-[var(--ink)] transition-colors duration-150 hover:border-[var(--border-strong)]">
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: st.cor }}
                          />
                          <select
                            aria-label={`Situação de ${p.titulo}`}
                            value={p.status ?? "rascunho"}
                            onChange={(e) => onMudarStatus(p.id, e.target.value as StatusProposta)}
                            className="cursor-pointer bg-transparent text-xs font-medium text-[var(--ink)] focus:outline-none"
                          >
                            {STATUS_PROPOSTA.map((item) => (
                              <option
                                key={item.id}
                                value={item.id}
                                className="bg-[var(--paper)] text-[var(--ink)]"
                              >
                                {item.nome}
                              </option>
                            ))}
                          </select>
                        </label>
                      </td>
                      <td className="px-4 py-3.5 text-xs tabular-nums">
                        {p.status === "aceita" || p.status === "recusada" ? (
                          <span className="text-[var(--ink-dim)]">Até {datas.vence}</span>
                        ) : datas.vencida ? (
                          <span className="font-medium text-red-500">Vencida ({datas.vence})</span>
                        ) : datas.venceEmBreve ? (
                          <span className="font-medium text-amber-600">
                            {datas.diasRestantes === 0
                              ? "Vence hoje"
                              : `Vence em ${datas.diasRestantes}d`}
                          </span>
                        ) : (
                          <span className="text-[var(--ink-dim)]">Até {datas.vence}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-[var(--ink)]">
                        {formatarResumoValor(p)}
                      </td>
                      <td className="py-2 pl-4 pr-8" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1 opacity-70 transition-opacity duration-150 group-hover:opacity-100">
                          <button
                            type="button"
                            aria-label="Duplicar proposta"
                            title="Duplicar proposta"
                            onClick={() => onDuplicar(p)}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                          >
                            <Copy size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label="Apagar proposta"
                            title="Apagar proposta"
                            onClick={() => apagar(p)}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper)] hover:text-red-500"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <NovaPropostaModal
        aberto={modalModelo}
        empresa={empresa}
        modelosProprios={modelosProprios}
        onFechar={() => setModalModelo(false)}
        onEscolherBase={onNova}
        onEscolherProprio={onNovaDeModeloProprio}
        onRemoverProprio={onRemoverModeloProprio}
      />
    </div>
  );
}
