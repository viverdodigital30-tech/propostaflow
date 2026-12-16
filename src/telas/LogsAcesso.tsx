import { useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Eye,
  FilePlus2,
  Pencil,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import { format, subDays } from "date-fns";
import type { Empresa, LogAtividade, Proposta } from "../lib/tipos";

type Props = {
  empresa: Empresa;
  logs: LogAtividade[];
  propostas: Proposta[];
  usuarioEmail?: string | null;
  onAtualizar: () => void;
};

type FiltroPeriodo = "tudo" | "hoje" | "7d" | "30d";

const ROTULO_ACAO: Record<LogAtividade["acao"] | "visualizou", { texto: string; cor: string }> = {
  criou: { texto: "Criou", cor: "bg-blue-500/15 text-blue-600" },
  editou: { texto: "Editou", cor: "bg-slate-500/15 text-slate-600" },
  enviou: { texto: "Enviou", cor: "bg-indigo-500/15 text-indigo-600" },
  aprovou: { texto: "Aprovou", cor: "bg-emerald-500/15 text-emerald-600" },
  importou: { texto: "Importou CSV", cor: "bg-amber-500/15 text-amber-600" },
  excluiu: { texto: "Excluiu", cor: "bg-rose-500/15 text-rose-600" },
  visualizou: { texto: "Leitura pública", cor: "bg-sky-500/15 text-sky-600" },
};

const ROTULO_ENTIDADE: Record<LogAtividade["entidade"], string> = {
  proposta: "Proposta",
  cliente: "Cliente",
  catalogo: "Catálogo",
  modelo: "Modelo",
  empresa: "Empresa",
  ia: "Assistente IA",
};

type ItemHistorico = {
  id: string;
  criado_em: string;
  acao: LogAtividade["acao"] | "visualizou";
  entidade: LogAtividade["entidade"];
  itemNome: string;
  detalhes: string;
  ator: string;
};

export function LogsAcesso({
  empresa,
  logs,
  propostas,
  usuarioEmail,
  onAtualizar,
}: Props) {
  const [busca, setBusca] = useState("");
  const [acaoFiltro, setAcaoFiltro] = useState<string>("todas");
  const [entidadeFiltro, setEntidadeFiltro] = useState<string>("todas");
  const [periodo, setPeriodo] = useState<FiltroPeriodo>("tudo");

  const unificados = useMemo<ItemHistorico[]>(() => {
    const atorPadrao = usuarioEmail || "Proprietário";
    const lista: ItemHistorico[] = logs.map((l) => ({
      id: l.id,
      criado_em: l.criado_em,
      acao: l.acao,
      entidade: l.entidade,
      itemNome: l.itemNome,
      detalhes: l.detalhes,
      ator: atorPadrao,
    }));

    for (const p of propostas) {
      if (p.aceitaEm) {
        lista.push({
          id: `aceite-${p.id}`,
          criado_em: p.aceitaEm,
          acao: "aprovou",
          entidade: "proposta",
          itemNome: p.titulo || p.codigo || "Proposta",
          detalhes: `Aceite digital registrado por ${p.aceiteNome || p.clienteNome || "cliente"}${
            p.aceiteHash ? ` (Hash ${p.aceiteHash.slice(0, 10)}...)` : ""
          }`,
          ator: p.aceiteEmail || p.aceiteNome || "Link público",
        });
      } else if ((p.visualizacoes ?? 0) > 0 && p.ultimaVisualizacaoEm) {
        lista.push({
          id: `view-${p.id}`,
          criado_em: p.ultimaVisualizacaoEm,
          acao: "visualizou",
          entidade: "proposta",
          itemNome: p.titulo || p.codigo || "Proposta",
          detalhes: `Link público aberto (${p.visualizacoes} leitura${
            (p.visualizacoes ?? 0) === 1 ? "" : "s"
          } acumulada${(p.visualizacoes ?? 0) === 1 ? "" : "s"})`,
          ator: p.clienteNome || "Visitante externo",
        });
      }
    }

    return lista.sort(
      (a, b) => new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime(),
    );
  }, [logs, propostas, usuarioEmail]);

  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const agora = new Date();
    const corte =
      periodo === "hoje"
        ? subDays(agora, 1).getTime()
        : periodo === "7d"
          ? subDays(agora, 7).getTime()
          : periodo === "30d"
            ? subDays(agora, 30).getTime()
            : 0;

    return unificados.filter((item) => {
      if (acaoFiltro !== "todas" && item.acao !== acaoFiltro) return false;
      if (entidadeFiltro !== "todas" && item.entidade !== entidadeFiltro) return false;
      if (corte > 0 && new Date(item.criado_em).getTime() < corte) return false;
      if (!q) return true;
      return (
        item.itemNome.toLowerCase().includes(q) ||
        item.detalhes.toLowerCase().includes(q) ||
        item.ator.toLowerCase().includes(q)
      );
    });
  }, [unificados, busca, acaoFiltro, entidadeFiltro, periodo]);

  const iconeAcao = (acao: ItemHistorico["acao"]) => {
    switch (acao) {
      case "criou":
        return <FilePlus2 size={14} />;
      case "editou":
        return <Pencil size={14} />;
      case "enviou":
        return <Send size={14} />;
      case "aprovou":
        return <CheckCircle2 size={14} />;
      case "importou":
        return <Upload size={14} />;
      case "excluiu":
        return <Trash2 size={14} />;
      case "visualizou":
        return <Eye size={14} />;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-9">
      <header className="flex flex-col gap-4 border-b border-[var(--border-soft)] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
              Logs de Acesso
            </h1>
            <span className="rounded-full border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-dim)] tabular-nums">
              {filtrados.length} registro{filtrados.length === 1 ? "" : "s"}
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--ink-dim)]">
            Trilha de auditoria administrativa, importações e eventos públicos em{" "}
            <strong className="font-medium text-[var(--ink)]">{empresa.nome}</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={onAtualizar}
          className="inline-flex h-9 items-center gap-1.5 self-start rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] sm:self-auto"
        >
          <RefreshCw size={13} />
          <span>Atualizar</span>
        </button>
      </header>

      <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative block">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por item, detalhe ou autor..."
            className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>

        <select
          aria-label="Filtrar por ação"
          value={acaoFiltro}
          onChange={(e) => setAcaoFiltro(e.target.value)}
          className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="todas">Todas as ações</option>
          <option value="criou">Criou</option>
          <option value="editou">Editou</option>
          <option value="enviou">Enviou</option>
          <option value="aprovou">Aprovou / Aceite</option>
          <option value="visualizou">Leitura pública</option>
          <option value="importou">Importou planilha</option>
          <option value="excluiu">Excluiu</option>
        </select>

        <select
          aria-label="Filtrar por tipo de registro"
          value={entidadeFiltro}
          onChange={(e) => setEntidadeFiltro(e.target.value)}
          className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="todas">Todos os tipos</option>
          <option value="proposta">Propostas</option>
          <option value="cliente">Clientes</option>
          <option value="catalogo">Produtos & Serviços</option>
          <option value="modelo">Modelos</option>
          <option value="empresa">Empresa</option>
        </select>

        <select
          aria-label="Filtrar por período"
          value={periodo}
          onChange={(e) => setPeriodo(e.target.value as FiltroPeriodo)}
          className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
        >
          <option value="tudo">Todo o período</option>
          <option value="hoje">Últimas 24 horas</option>
          <option value="7d">Últimos 7 dias</option>
          <option value="30d">Últimos 30 dias</option>
        </select>
      </div>

      {filtrados.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--paper)] px-6 py-12 text-center">
          <Activity size={28} className="mx-auto text-[var(--ink-dim)]" />
          <p className="mt-3 text-sm font-medium text-[var(--ink)]">
            Nenhuma atividade encontrada para os filtros selecionados
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">
            Novas criações, edições, aprovações, importações CSV e leituras públicas aparecerão automaticamente aqui.
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--paper)]">
          <ul className="divide-y divide-[var(--border-soft)]">
            {filtrados.map((item) => {
              const badge = ROTULO_ACAO[item.acao];
              const dtValida = !Number.isNaN(new Date(item.criado_em).getTime());
              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 px-4 py-3.5 text-xs transition-colors hover:bg-[var(--paper-2)] sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${badge.cor}`}
                    >
                      {iconeAcao(item.acao)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${badge.cor}`}>
                          {badge.texto}
                        </span>
                        <span className="rounded bg-[var(--sidebar-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-dim)]">
                          {ROTULO_ENTIDADE[item.entidade]}
                        </span>
                        <strong className="truncate font-semibold text-[var(--ink)]">
                          {item.itemNome}
                        </strong>
                      </div>
                      {item.detalhes && (
                        <p className="mt-0.5 text-[var(--ink-dim)]">{item.detalhes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 pl-10 text-[11px] text-[var(--ink-dim)] tabular-nums sm:flex-col sm:items-end sm:gap-0.5 sm:pl-0">
                    <span className="font-medium text-[var(--ink)]">{item.ator}</span>
                    <span>
                      {dtValida ? format(new Date(item.criado_em), "dd/MM/yyyy HH:mm") : ""}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
