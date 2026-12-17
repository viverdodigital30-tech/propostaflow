import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  FilePlus2,
  RefreshCw,
  Rocket,
  X,
} from "lucide-react";
import { format, subDays } from "date-fns";
import type {
  AssinaturaConta,
  Cliente,
  Empresa,
  ModeloEmpresa,
  Proposta,
  ServicoCatalogo,
} from "../lib/tipos";
import { cotasDaAssinatura, mapearAssinaturaBanco } from "../lib/assinatura";
import { brl, datasProposta, formatarResumoValor, totalFinal } from "../lib/util";
import type { AbaWorkspace } from "../components/LayoutWorkspace";

type Props = {
  empresa: Empresa;
  empresasTotal: number;
  propostas: Proposta[];
  modelos: ModeloEmpresa[];
  servicos: ServicoCatalogo[];
  clientes: Cliente[];
  assinatura?: AssinaturaConta;
  totais?: { propostas: number; modelos: number; servicos: number; clientes: number };
  onAbrirProposta: (id: string) => void;
  onNovaProposta: () => void;
  onMudarAba: (aba: AbaWorkspace) => void;
  onAtualizar: () => void;
};

type Periodo = "7" | "30" | "90" | "tudo";

export function Dashboard({
  empresa,
  empresasTotal,
  propostas,
  modelos,
  servicos,
  clientes,
  assinatura,
  totais,
  onAbrirProposta,
  onNovaProposta,
  onMudarAba,
  onAtualizar,
}: Props) {
  const [periodo, setPeriodo] = useState<Periodo>("90");
  const [atualizando, setAtualizando] = useState(false);
  const [checklistOculto, setChecklistOculto] = useState(() => {
    try {
      return localStorage.getItem(`pf_checklist_oculto_${empresa.id}`) === "1";
    } catch {
      return false;
    }
  });

  const passosAtivacao = useMemo(
    () => [
      {
        id: "marca",
        titulo: "Personalizar sua marca",
        descricao: "Adicione logotipo e cores da sua empresa",
        feito: Boolean(empresa.logoUrl) || !empresa.exemplo,
        acaoLabel: "Configurar marca",
        onClick: () => onMudarAba("marca"),
      },
      {
        id: "cliente",
        titulo: "Cadastrar seu 1º cliente",
        descricao: "Salve os contatos para gerar propostas em segundos",
        feito: clientes.length > 0,
        acaoLabel: "Ir para clientes",
        onClick: () => onMudarAba("clientes"),
      },
      {
        id: "proposta",
        titulo: "Criar sua 1ª proposta comercial",
        descricao: "Use um modelo pronto ou a redação com IA",
        feito: propostas.length > 0,
        acaoLabel: "Criar proposta",
        onClick: onNovaProposta,
      },
      {
        id: "enviar",
        titulo: "Compartilhar e rastrear leitura",
        descricao: "Envie o link público e acompanhe as visualizações",
        feito: propostas.some(
          (p) => (p.status ?? "rascunho") !== "rascunho" || (p.visualizacoes ?? 0) > 0,
        ),
        acaoLabel: "Ver propostas",
        onClick: () => onMudarAba("propostas"),
      },
    ],
    [empresa.logoUrl, empresa.exemplo, clientes.length, propostas, onMudarAba, onNovaProposta],
  );

  const concluidosAtivacao = passosAtivacao.filter((p) => p.feito).length;
  const mostrarChecklist = !checklistOculto && concluidosAtivacao < passosAtivacao.length;

  const filtradas = useMemo(() => {
    if (periodo === "tudo") return propostas;
    const limite = subDays(new Date(), Number(periodo)).getTime();
    return propostas.filter((p) => new Date(p.criado_em).getTime() >= limite);
  }, [propostas, periodo]);

  const ativas = filtradas.filter((p) => p.status !== "recusada");
  const aguardando = filtradas.filter(
    (p) =>
      p.status === "enviada" ||
      p.status === "visualizada" ||
      p.status === "negociando" ||
      ((p.status ?? "rascunho") === "rascunho" && p.publicoAtivo),
  );
  const enviadasOuAlem = filtradas.filter((p) => (p.status ?? "rascunho") !== "rascunho");
  const aprovadas = filtradas.filter((p) => p.status === "aceita");
  const taxaConversao =
    enviadasOuAlem.length > 0 ? Math.round((aprovadas.length / enviadasOuAlem.length) * 100) : 0;
  const receitaAprovada = aprovadas.reduce((s, p) => s + totalFinal(p), 0);
  const totalPipeline = filtradas
    .filter((p) => p.status !== "recusada")
    .reduce((s, p) => s + totalFinal(p), 0);

  const comPrimeiraLeitura = filtradas.filter(
    (p) => (p.visualizacoes ?? 0) > 0 && p.ultimaVisualizacaoEm,
  );
  const mediaHorasResposta = useMemo(() => {
    if (comPrimeiraLeitura.length === 0) return null;
    const somaHoras = comPrimeiraLeitura.reduce((acc, p) => {
      const inicio = new Date(p.criado_em).getTime();
      const vista = new Date(p.ultimaVisualizacaoEm!).getTime();
      return acc + Math.max(0.2, (vista - inicio) / 3600000);
    }, 0);
    const media = somaHoras / comPrimeiraLeitura.length;
    return media < 1 ? `${Math.max(5, Math.round(media * 60))} min` : `${Math.round(media)}h`;
  }, [comPrimeiraLeitura]);

  const baseFunil = Math.max(1, enviadasOuAlem.length);
  const qtdVisualizadas = enviadasOuAlem.filter(
    (p) =>
      (p.visualizacoes ?? 0) > 0 ||
      p.status === "visualizada" ||
      p.status === "negociando" ||
      p.status === "aceita",
  ).length;
  const qtdNegociando = enviadasOuAlem.filter(
    (p) => p.status === "negociando" || p.status === "aceita",
  ).length;

  const estagiosFunil = [
    {
      nome: "Enviadas",
      qtd: enviadasOuAlem.length,
      pct: enviadasOuAlem.length > 0 ? 100 : 0,
      cor: "#2563eb",
    },
    {
      nome: "Visualizadas",
      qtd: qtdVisualizadas,
      pct: enviadasOuAlem.length > 0 ? Math.round((qtdVisualizadas / baseFunil) * 100) : 0,
      cor: "#0ea5e9",
    },
    {
      nome: "Em negociação",
      qtd: qtdNegociando,
      pct: enviadasOuAlem.length > 0 ? Math.round((qtdNegociando / baseFunil) * 100) : 0,
      cor: "#d97706",
    },
    {
      nome: "Aprovadas",
      qtd: aprovadas.length,
      pct: enviadasOuAlem.length > 0 ? Math.round((aprovadas.length / baseFunil) * 100) : 0,
      cor: "#15803d",
    },
  ];

  const precisamAtencao = useMemo(() => {
    return propostas
      .filter((p) => {
        if (p.status === "aceita" || p.status === "recusada") return false;
        const d = datasProposta(p);
        const semLeituraEnviada = p.status === "enviada" && (p.visualizacoes ?? 0) === 0;
        return d.vencida || d.venceEmBreve || semLeituraEnviada;
      })
      .slice(0, 5);
  }, [propostas]);

  const atividades = useMemo(() => {
    return [...propostas]
      .sort((a, b) => new Date(b.atualizado_em).getTime() - new Date(a.atualizado_em).getTime())
      .slice(0, 5)
      .map((p) => {
        if (p.aceitaEm) {
          return {
            id: p.id,
            titulo: `Proposta aprovada por ${p.aceiteNome || p.clienteNome || "cliente"}`,
            sub: `${p.titulo} · ${formatarResumoValor(p)}`,
            data: p.aceitaEm,
            tipo: "aceita" as const,
          };
        }
        if ((p.visualizacoes ?? 0) > 0 && p.ultimaVisualizacaoEm) {
          return {
            id: p.id,
            titulo: `${p.clienteNome || "Cliente"} visualizou a proposta (${p.visualizacoes}x)`,
            sub: p.titulo,
            data: p.ultimaVisualizacaoEm,
            tipo: "vista" as const,
          };
        }
        return {
          id: p.id,
          titulo:
            (p.status ?? "rascunho") === "rascunho"
              ? "Rascunho atualizado"
              : "Proposta enviada ao cliente",
          sub: `${p.titulo} · ${p.clienteNome || "Sem cliente"}`,
          data: p.atualizado_em,
          tipo: "edicao" as const,
        };
      });
  }, [propostas]);

  const dispararAtualizar = () => {
    setAtualizando(true);
    onAtualizar();
    setTimeout(() => setAtualizando(false), 400);
  };

  const limitesPlano = cotasDaAssinatura(assinatura ?? mapearAssinaturaBanco(null));
  const t = totais ?? {
    propostas: propostas.length,
    modelos: modelos.length,
    servicos: servicos.length,
    clientes: clientes.length,
  };
  const cotas = [
    { rotulo: "Propostas", atual: t.propostas, max: limitesPlano.propostas, aba: "propostas" as AbaWorkspace },
    { rotulo: "Modelos próprios", atual: t.modelos, max: limitesPlano.modelos, aba: "modelos" as AbaWorkspace },
    { rotulo: "Produtos e serviços", atual: t.servicos, max: limitesPlano.catalogo, aba: "catalogo" as AbaWorkspace },
    { rotulo: "Clientes salvos", atual: t.clientes, max: limitesPlano.clientes, aba: "clientes" as AbaWorkspace },
    { rotulo: "Áreas de trabalho", atual: empresasTotal, max: limitesPlano.empresas, aba: "empresas" as AbaWorkspace },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)]">Dashboard</h1>
          <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
            {empresa.nome} · Visão executiva consolidada
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Selecionar período"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as Periodo)}
            className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="7" className="bg-[var(--paper)] text-[var(--ink)]">
              Últimos 7 dias
            </option>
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
            onClick={dispararAtualizar}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--border-strong)]"
          >
            <RefreshCw size={13} className={atualizando ? "animate-spin" : ""} />
            <span>Atualizar</span>
          </button>

          <button
            type="button"
            onClick={onNovaProposta}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
          >
            <FilePlus2 size={14} />
            <span>Nova proposta</span>
          </button>
        </div>
      </div>

      {mostrarChecklist && (
        <section className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--accent) 14%, transparent)",
                  color: "var(--accent-text)",
                }}
              >
                <Rocket size={16} />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                  Primeiros passos no PropostaFlow
                </h2>
                <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                  Complete estas {passosAtivacao.length} etapas rápidas para enviar sua primeira
                  proposta rastreada ({concluidosAtivacao}/{passosAtivacao.length} concluídas).
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Ocultar checklist de primeiros passos"
              onClick={() => {
                setChecklistOculto(true);
                try {
                  localStorage.setItem(`pf_checklist_oculto_${empresa.id}`, "1");
                } catch {
                  // ignora
                }
              }}
              className="rounded-md p-1 text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--paper-2)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.round((concluidosAtivacao / passosAtivacao.length) * 100)}%`,
                backgroundColor: "var(--accent)",
              }}
            />
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {passosAtivacao.map((passo) => (
              <button
                key={passo.id}
                type="button"
                onClick={passo.onClick}
                className={`flex flex-col justify-between rounded-lg border p-3 text-left transition-colors ${
                  passo.feito
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-[var(--border-soft)] bg-[var(--sidebar-bg)] hover:border-[var(--accent)]"
                }`}
              >
                <div className="flex items-start gap-2">
                  {passo.feito ? (
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle size={15} className="mt-0.5 shrink-0 text-[var(--ink-dim)]" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold ${
                        passo.feito ? "text-emerald-700 line-through" : "text-[var(--ink)]"
                      }`}
                    >
                      {passo.titulo}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[var(--ink-dim)]">
                      {passo.descricao}
                    </p>
                  </div>
                </div>
                {!passo.feito && (
                  <span
                    className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold"
                    style={{ color: "var(--accent-text)" }}
                  >
                    {passo.acaoLabel} <ArrowRight size={11} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5 tabular-nums">
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <p className="text-xs font-medium text-[var(--ink-dim)]">Propostas ativas</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--ink)]">
            {ativas.length}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">{filtradas.length} no período</p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <p className="text-xs font-medium text-[var(--ink-dim)]">Aguardando resposta</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--ink)]">
            {aguardando.length}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">Enviadas sem decisão final</p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <p className="text-xs font-medium text-[var(--ink-dim)]">Taxa de conversão</p>
          <p
            className="mt-1.5 text-2xl font-semibold tracking-tight"
            style={{ color: "var(--accent-text)" }}
          >
            {taxaConversao}%
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">
            {aprovadas.length} de {enviadasOuAlem.length} enviadas
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <p className="text-xs font-medium text-[var(--ink-dim)]">Receita aprovada</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--ink)]">
            {brl(receitaAprovada)}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">Aprovada pelo cliente</p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4 sm:col-span-2 xl:col-span-1">
          <p className="text-xs font-medium text-[var(--ink-dim)]">Tempo até leitura</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--ink)]">
            {mediaHorasResposta ?? "Sem leituras"}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">Média envio até 1ª abertura</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="flex flex-col justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--ink)]">Funil de vendas</h2>
              <span className="text-xs text-[var(--ink-dim)] tabular-nums">
                {enviadasOuAlem.length} {enviadasOuAlem.length === 1 ? "enviada" : "enviadas"}
              </span>
            </div>

            <div className="mt-5 space-y-3.5 tabular-nums">
              {estagiosFunil.map((e) => (
                <div key={e.nome} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--ink)]">{e.nome}</span>
                    <span className="text-[var(--ink-dim)]">
                      {e.qtd} · {e.pct}%
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--paper-2)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(e.qtd > 0 ? 8 : 0, e.pct)}%`,
                        backgroundColor: e.cor,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[var(--border-soft)] pt-3.5 text-xs tabular-nums">
            <span className="text-[var(--ink-dim)]">Valor total no pipeline</span>
            <button
              type="button"
              onClick={() => onMudarAba("pipeline")}
              className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] hover:underline"
            >
              <span>{brl(totalPipeline)}</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--ink)]">Precisam de atenção</h2>
              <span className="text-xs text-[var(--ink-dim)] tabular-nums">
                {precisamAtencao.length}
              </span>
            </div>

            {precisamAtencao.length === 0 ? (
              <div className="py-10 text-center">
                <CheckCircle2
                  size={22}
                  className="mx-auto text-emerald-500"
                />
                <p className="mt-2 text-sm font-medium text-[var(--ink)]">Tudo em dia</p>
                <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                  Nenhuma proposta vencendo ou parada sem leitura.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border-soft)] text-xs">
                {precisamAtencao.map((p) => {
                  const d = datasProposta(p);
                  return (
                    <li key={p.id} className="py-2.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => onAbrirProposta(p.id)}
                        className="flex w-full items-start justify-between gap-2 text-left hover:opacity-85"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--ink)]">
                            {p.titulo || "Sem título"}
                          </p>
                          <p className="truncate text-[var(--ink-dim)]">
                            {p.clienteNome || "Sem cliente"} · {formatarResumoValor(p)}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 font-medium tabular-nums ${
                            d.vencida ? "text-red-500" : "text-amber-600"
                          }`}
                        >
                          <AlertTriangle size={12} />
                          {d.vencida
                            ? "Vencida"
                            : d.venceEmBreve
                              ? `Vence ${d.diasRestantes}d`
                              : "Sem leitura"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="mt-4 border-t border-[var(--border-soft)] pt-3 text-right">
            <button
              type="button"
              onClick={() => onMudarAba("propostas")}
              className="text-xs font-medium hover:underline"
              style={{ color: "var(--accent-text)" }}
            >
              Ver todas as propostas →
            </button>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">Atividade recente</h2>

            {atividades.length === 0 ? (
              <div className="py-10 text-center">
                <Clock size={22} className="mx-auto text-[var(--ink-dim)]" />
                <p className="mt-2 text-sm font-medium text-[var(--ink)]">Sem atividade</p>
                <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                  Crie e envie sua primeira proposta para acompanhar eventos aqui.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-[var(--border-soft)] text-xs">
                {atividades.map((ev) => (
                  <li key={`${ev.id}-${ev.data}`} className="py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => onAbrirProposta(ev.id)}
                      className="flex w-full items-start gap-2.5 text-left hover:opacity-85"
                    >
                      {ev.tipo === "aceita" ? (
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                      ) : ev.tipo === "vista" ? (
                        <Eye size={15} className="mt-0.5 shrink-0 text-sky-500" />
                      ) : (
                        <Clock size={15} className="mt-0.5 shrink-0 text-[var(--ink-dim)]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[var(--ink)]">{ev.titulo}</p>
                        <p className="truncate text-[var(--ink-dim)]">{ev.sub}</p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[var(--ink-dim)] tabular-nums">
                        {format(new Date(ev.data), "dd/MM HH:mm")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">Uso da área de trabalho</h2>
            <p className="text-xs text-[var(--ink-dim)]">
              Consumo atual de recursos em {empresa.nome}
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 tabular-nums">
          {cotas.map((c) => {
            const pct = Math.min(100, Math.round((c.atual / c.max) * 100));
            return (
              <button
                key={c.rotulo}
                type="button"
                onClick={() => onMudarAba(c.aba)}
                className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3.5 text-left transition-colors duration-150 hover:border-[var(--border-strong)]"
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--ink)]">{c.rotulo}</span>
                  <span className="text-[var(--ink-dim)]">
                    {c.atual}/{c.max}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--paper-2)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(c.atual > 0 ? 6 : 0, pct)}%`,
                      backgroundColor: "var(--accent)",
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
