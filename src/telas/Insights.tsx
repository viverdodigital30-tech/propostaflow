import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  Info,
  Monitor,
  RefreshCw,
  Send,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { differenceInCalendarDays, endOfDay, format, startOfDay, subDays } from "date-fns";
import type { Empresa, EventoProposta, ModeloEmpresa, Proposta } from "../lib/tipos";
import { gerarDiagnosticoFunilIa } from "../lib/assistenteTexto";
import { listarTelemetriaPropostas } from "../lib/propostaPublica";
import { STATUS_PROPOSTA } from "../lib/empresas";
import { MODELOS } from "../lib/modelos";
import { brl, totalFinal } from "../lib/util";

type Props = {
  empresa: Empresa;
  propostas: Proposta[];
  modelosProprios: ModeloEmpresa[];
  usoIaMes?: number;
  limiteIaMes?: number;
  onAbrirProposta: (id: string) => void;
  onAtualizar: () => void;
};

type PeriodoInsights = "7d" | "30d" | "90d" | "tudo";

const ROTULO_PERIODO: Record<PeriodoInsights, string> = {
  "7d": "Últimos 7 dias",
  "30d": "Últimos 30 dias",
  "90d": "Últimos 90 dias",
  tudo: "Todo o período",
};

export function Insights({
  empresa,
  propostas,
  modelosProprios,
  usoIaMes = 0,
  limiteIaMes = 500,
  onAbrirProposta,
  onAtualizar,
}: Props) {
  const [periodo, setPeriodo] = useState<PeriodoInsights>("30d");
  const [analiseIa, setAnaliseIa] = useState<string[] | null>(null);
  const [erroIa, setErroIa] = useState("");
  const [gerandoIa, setGerandoIa] = useState(false);
  const [usoIa, setUsoIa] = useState(usoIaMes);
  const [eventosTelemetria, setEventosTelemetria] = useState<EventoProposta[]>([]);

  useEffect(() => {
    setUsoIa(usoIaMes);
  }, [usoIaMes]);

  const idsPropostasChave = useMemo(() => propostas.map((p) => p.id).join(","), [propostas]);

  useEffect(() => {
    let ativo = true;
    const ids = idsPropostasChave ? idsPropostasChave.split(",") : [];
    void listarTelemetriaPropostas(ids).then((lista) => {
      if (ativo) setEventosTelemetria(lista);
    });
    return () => {
      ativo = false;
    };
  }, [idsPropostasChave]);

  const telemetriaResumo = useMemo(() => {
    const somas = { apresentacao: 0, diagnostico: 0, investimento: 0, condicoes: 0 };
    let somaScroll = 0;
    let somaTotal = 0;
    const qtd = eventosTelemetria.length;
    for (const ev of eventosTelemetria) {
      const m = ev.metadata || {};
      const sec = m.secoes || {};
      somas.apresentacao += Number(sec.apresentacao || 0);
      somas.diagnostico += Number(sec.diagnostico || 0);
      somas.investimento += Number(sec.investimento || 0);
      somas.condicoes += Number(sec.condicoes || 0);
      somaScroll += Number(m.scroll_pct || 0);
      somaTotal += Number(m.tempo_total_seg || 0);
    }
    const base = Math.max(1, qtd);
    const blocos = [
      { id: "investimento", nome: "Investimento", mediaSeg: Math.round(somas.investimento / base) },
      { id: "diagnostico", nome: "Diagnóstico e Solução", mediaSeg: Math.round(somas.diagnostico / base) },
      { id: "apresentacao", nome: "Apresentação", mediaSeg: Math.round(somas.apresentacao / base) },
      { id: "condicoes", nome: "Prazo e Condições", mediaSeg: Math.round(somas.condicoes / base) },
    ];
    const maxSeg = Math.max(1, ...blocos.map((b) => b.mediaSeg));
    return {
      sessoes: qtd,
      scrollMedio: qtd > 0 ? Math.round(somaScroll / qtd) : 0,
      tempoMedioSeg: qtd > 0 ? Math.round(somaTotal / qtd) : 0,
      blocos: blocos.map((b) => ({ ...b, pct: qtd > 0 ? Math.round((b.mediaSeg / maxSeg) * 100) : 0 })),
    };
  }, [eventosTelemetria]);

  const propostasPeriodo = useMemo(() => {
    if (periodo === "tudo") return propostas;
    const dias = periodo === "7d" ? 7 : periodo === "30d" ? 30 : 90;
    const corte = subDays(new Date(), dias).getTime();
    return propostas.filter((p) => {
      const ref = new Date(p.criado_em || p.atualizado_em).getTime();
      return Number.isNaN(ref) || ref >= corte;
    });
  }, [propostas, periodo]);

  const kpis = useMemo(() => {
    const aprovadas = propostasPeriodo.filter((p) => p.status === "aceita");
    const recusadas = propostasPeriodo.filter((p) => p.status === "recusada");
    const enviadasOuAlem = propostasPeriodo.filter((p) => (p.status ?? "rascunho") !== "rascunho");
    const emAberto = propostasPeriodo.filter((p) =>
      ["enviada", "visualizada", "negociando"].includes(p.status ?? "rascunho"),
    );

    const receitaAprovada = aprovadas.reduce((acc, p) => acc + totalFinal(p), 0);
    const pipelineAtivo = emAberto.reduce((acc, p) => acc + totalFinal(p), 0);

    const baseDecisao = enviadasOuAlem.length || 0;
    const taxaAprovacao = baseDecisao > 0 ? Math.round((aprovadas.length / baseDecisao) * 100) : 0;

    const diasFechamento = aprovadas
      .map((p) => {
        const inicio = new Date(p.emitida_em || p.criado_em);
        const fim = new Date(p.aceitaEm || p.atualizado_em);
        const diff = differenceInCalendarDays(fim, inicio);
        return Number.isFinite(diff) && diff >= 0 ? diff : 1;
      });
    const tempoMedioDias =
      diasFechamento.length > 0
        ? Math.max(
            1,
            Math.round(diasFechamento.reduce((a, b) => a + b, 0) / diasFechamento.length),
          )
        : 0;

    const totalVisualizacoes = propostasPeriodo.reduce(
      (acc, p) => acc + (p.visualizacoes ?? 0),
      0,
    );
    const mediaViews =
      propostasPeriodo.length > 0
        ? (totalVisualizacoes / propostasPeriodo.length).toFixed(1)
        : "0.0";

    const aceitesDigitais = propostasPeriodo.filter((p) => Boolean(p.aceitaEm)).length;
    const quentes = propostasPeriodo.filter(
      (p) =>
        (p.visualizacoes ?? 0) >= 2 &&
        !["aceita", "recusada"].includes(p.status ?? "rascunho"),
    );

    return {
      receitaAprovada,
      pipelineAtivo,
      enviadasCount: enviadasOuAlem.length,
      criadasCount: propostasPeriodo.length,
      taxaAprovacao,
      aprovadasCount: aprovadas.length,
      recusadasCount: recusadas.length,
      tempoMedioDias,
      totalVisualizacoes,
      mediaViews,
      aceitesDigitais,
      quentes,
    };
  }, [propostasPeriodo]);

  const serieDiaria = useMemo(() => {
    const diasGrafico = periodo === "7d" ? 7 : periodo === "90d" ? 14 : 12;
    const passo = periodo === "90d" ? 7 : periodo === "30d" ? 3 : 1;
    const hoje = new Date();
    const pontos: { data: string; receita: number; criadas: number; aceitas: number }[] = [];

    for (let i = diasGrafico - 1; i >= 0; i--) {
      const diaRef = subDays(hoje, i * passo);
      const fimJanela = endOfDay(diaRef).getTime();
      const inicioJanela = startOfDay(subDays(diaRef, passo - 1)).getTime();
      const rotulo = format(diaRef, "dd/MM");

      let receita = 0;
      let criadas = 0;
      let aceitas = 0;

      for (const p of propostas) {
        const dtCriada = new Date(p.criado_em || p.atualizado_em).getTime();
        const dtAceita = p.aceitaEm
          ? new Date(p.aceitaEm).getTime()
          : p.status === "aceita"
            ? new Date(p.atualizado_em).getTime()
            : 0;

        if (dtCriada >= inicioJanela && dtCriada <= fimJanela) {
          criadas += 1;
        }
        if (
          p.status === "aceita" &&
          dtAceita >= inicioJanela &&
          dtAceita <= fimJanela
        ) {
          aceitas += 1;
          receita += totalFinal(p);
        }
      }

      pontos.push({ data: rotulo, receita, criadas, aceitas });
    }
    return pontos;
  }, [propostas, periodo]);

  const funil = useMemo(() => {
    const enviadas = propostasPeriodo.filter((p) => (p.status ?? "rascunho") !== "rascunho");
    const base = enviadas.length || 1;
    const visualizadas = enviadas.filter(
      (p) =>
        (p.visualizacoes ?? 0) > 0 ||
        ["visualizada", "negociando", "aceita"].includes(p.status ?? ""),
    );
    const negociando = enviadas.filter((p) =>
      ["negociando", "aceita"].includes(p.status ?? ""),
    );
    const aprovadas = enviadas.filter((p) => p.status === "aceita");

    return [
      {
        etapa: "Enviadas",
        qtd: enviadas.length,
        pct: enviadas.length > 0 ? 100 : 0,
        valor: enviadas.reduce((a, p) => a + totalFinal(p), 0),
        cor: "#2563eb",
      },
      {
        etapa: "Visualizadas",
        qtd: visualizadas.length,
        pct: enviadas.length > 0 ? Math.round((visualizadas.length / base) * 100) : 0,
        valor: visualizadas.reduce((a, p) => a + totalFinal(p), 0),
        cor: "#0ea5e9",
      },
      {
        etapa: "Em Negociação",
        qtd: negociando.length,
        pct: enviadas.length > 0 ? Math.round((negociando.length / base) * 100) : 0,
        valor: negociando.reduce((a, p) => a + totalFinal(p), 0),
        cor: "#d97706",
      },
      {
        etapa: "Aprovadas",
        qtd: aprovadas.length,
        pct: enviadas.length > 0 ? Math.round((aprovadas.length / base) * 100) : 0,
        valor: aprovadas.reduce((a, p) => a + totalFinal(p), 0),
        cor: "#059669",
      },
    ];
  }, [propostasPeriodo]);

  const distribuicaoStatus = useMemo(() => {
    const total = propostasPeriodo.length || 1;
    return STATUS_PROPOSTA.map((st) => {
      const lista = propostasPeriodo.filter((p) => (p.status ?? "rascunho") === st.id);
      return {
        ...st,
        qtd: lista.length,
        pct: propostasPeriodo.length > 0 ? Math.round((lista.length / total) * 100) : 0,
        valor: lista.reduce((a, p) => a + totalFinal(p), 0),
      };
    });
  }, [propostasPeriodo]);

  const horariosEnvio = useMemo(() => {
    const faixas = [
      { id: "manha", rotulo: "Manhã (08h às 12h)", envios: 0, leituras: 0 },
      { id: "tarde1", rotulo: "Início da tarde (12h às 15h)", envios: 0, leituras: 0 },
      { id: "tarde2", rotulo: "Fim da tarde (15h às 18h)", envios: 0, leituras: 0 },
      { id: "noite", rotulo: "Noite (18h às 22h)", envios: 0, leituras: 0 },
    ];

    for (const p of propostasPeriodo) {
      const h = new Date(p.ultimaVisualizacaoEm || p.criado_em).getHours();
      const idx = h < 12 ? 0 : h < 15 ? 1 : h < 18 ? 2 : 3;
      faixas[idx].envios += 1;
      faixas[idx].leituras += Math.max(p.visualizacoes ?? 0, p.status === "aceita" ? 1 : 0);
    }

    const max = Math.max(1, ...faixas.map((f) => f.envios + f.leituras));
    return faixas.map((f) => ({
      ...f,
      score: Math.round(((f.envios + f.leituras) / max) * 100),
    }));
  }, [propostasPeriodo]);

  const topModelos = useMemo(() => {
    const mapa = new Map<
      string,
      { nome: string; usos: number; aceitas: number; receita: number; pipeline: number }
    >();

    for (const p of propostasPeriodo) {
      const chave = p.modelo || "servicos";
      const idProprio = chave.replace(/^proprio:/, "");
      const baseInfo = MODELOS.find((m) => m.id === chave);
      const proprioInfo = modelosProprios.find(
        (m) => m.id === chave || m.id === idProprio || m.nome === chave,
      );
      const nome = proprioInfo?.nome || baseInfo?.nome || "Personalizado";

      const item = mapa.get(nome) ?? { nome, usos: 0, aceitas: 0, receita: 0, pipeline: 0 };
      item.usos += 1;
      const val = totalFinal(p);
      if (p.status === "aceita") {
        item.aceitas += 1;
        item.receita += val;
      } else if (p.status !== "recusada") {
        item.pipeline += val;
      }
      mapa.set(nome, item);
    }

    return Array.from(mapa.values())
      .sort((a, b) => b.receita - a.receita || b.pipeline - a.pipeline || b.usos - a.usos)
      .slice(0, 10);
  }, [propostasPeriodo, modelosProprios]);

  const topClientes = useMemo(() => {
    const mapa = new Map<
      string,
      {
        nome: string;
        empresaCliente: string;
        propostas: number;
        aceitas: number;
        receita: number;
        totalVolume: number;
        ultimaPropostaId: string;
      }
    >();

    for (const p of propostasPeriodo) {
      const nome = (p.clienteNome || "Cliente não informado").trim();
      const item = mapa.get(nome) ?? {
        nome,
        empresaCliente: p.clienteEmpresa || "",
        propostas: 0,
        aceitas: 0,
        receita: 0,
        totalVolume: 0,
        ultimaPropostaId: p.id,
      };
      item.propostas += 1;
      const val = totalFinal(p);
      item.totalVolume += val;
      if (p.status === "aceita") {
        item.aceitas += 1;
        item.receita += val;
      }
      mapa.set(nome, item);
    }

    return Array.from(mapa.values())
      .sort((a, b) => b.receita - a.receita || b.totalVolume - a.totalVolume)
      .slice(0, 10);
  }, [propostasPeriodo]);

  const gerarAnaliseComercial = async () => {
    setGerandoIa(true);
    setErroIa("");
    const ticketMedio =
      kpis.aprovadasCount > 0
        ? kpis.receitaAprovada / kpis.aprovadasCount
        : propostasPeriodo.length > 0
          ? propostasPeriodo.reduce((a, p) => a + totalFinal(p), 0) / propostasPeriodo.length
          : 0;

    const melhorModelo = topModelos[0];
    const melhorFaixa = [...horariosEnvio].sort((a, b) => b.leituras - a.leituras)[0];

    const insightsLocais: string[] = [
      `Desempenho geral (${ROTULO_PERIODO[periodo]}): taxa de conversão de ${kpis.taxaAprovacao}% com ${brl(kpis.receitaAprovada)} aprovados e ${brl(kpis.pipelineAtivo)} ainda ativos em negociação (ticket médio estimado de ${brl(ticketMedio)}).`,
      kpis.quentes.length > 0
        ? `Prioridade imediata de follow-up: existem ${kpis.quentes.length} proposta(s) com 2 ou mais aberturas de link ainda sem fechamento (${kpis.quentes
            .slice(0, 2)
            .map((q) => q.clienteNome || q.titulo)
            .join(", ")}). Um contato via WhatsApp nas próximas 24h aumenta a chance de aceite.`
        : `Engajamento de links: suas propostas acumulam ${kpis.totalVisualizacoes} visualizações (${kpis.mediaViews} por documento). Compartilhe sempre o link público interativo para habilitar aceite com hash digital.`,
      melhorModelo
        ? `Modelo campeão: "${melhorModelo.nome}" lidera com ${melhorModelo.usos} envio(s) e ${brl(melhorModelo.receita || melhorModelo.pipeline)} movimentados. Padronize seus escopos comerciais a partir dele.`
        : `Cadastre modelos próprios na aba Modelos para acelerar o tempo de resposta da equipe comercial.`,
      `Janela recomendada de envio: "${melhorFaixa?.rotulo || "Manhã (08h às 12h)"}" concentra o maior índice de abertura e leitura nesta área de trabalho.`,
    ];

    try {
      const resumoMetricas = [
        `Período: ${ROTULO_PERIODO[periodo]}`,
        `Receita aprovada: ${brl(kpis.receitaAprovada)} | Pipeline aberto: ${brl(kpis.pipelineAtivo)} | Ticket médio: ${brl(ticketMedio)}`,
        `Enviadas: ${kpis.enviadasCount} | Aprovadas: ${kpis.aprovadasCount} | Recusadas: ${kpis.recusadasCount} | Conversão: ${kpis.taxaAprovacao}%`,
        `Visualizações totais: ${kpis.totalVisualizacoes} | Propostas quentes sem fechamento: ${kpis.quentes.length}`,
        `Telemetria de leitura: ${telemetriaResumo.sessoes} sessões monitoradas, leitura média ${telemetriaResumo.scrollMedio}%, tempo médio ${telemetriaResumo.tempoMedioSeg}s`,
      ].join("\n");

      const res = await gerarDiagnosticoFunilIa({
        empresaId: empresa.id,
        empresaNome: empresa.nome,
        resumoMetricas,
      });

      setAnaliseIa(res.insights && res.insights.length > 0 ? res.insights : insightsLocais);
      if (typeof res.usoMes === "number") {
        setUsoIa(res.usoMes);
      } else {
        setUsoIa((u) => Math.min(limiteIaMes, u + 1));
      }
    } catch (e: any) {
      setErroIa(e?.message || "Não foi possível gerar o diagnóstico com IA agora.");
    } finally {
      setGerandoIa(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-9">
      <header className="flex flex-col gap-4 border-b border-[var(--border-soft)] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
            Insights e Estatísticas
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-dim)]">
             Inteligência comercial, funil de conversão e receita de{" "}
            <strong className="font-medium text-[var(--ink)]">{empresa.nome}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink-dim)] tabular-nums">
            <Sparkles size={13} style={{ color: "var(--accent-text)" }} />
            Uso IA {usoIa}/{limiteIaMes}
          </span>

          <button
            type="button"
            disabled={gerandoIa}
            onClick={() => void gerarAnaliseComercial()}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Sparkles size={14} />
            <span>
              {gerandoIa ? "Analisando métricas..." : "Analisar com Inteligência Artificial"}
            </span>
          </button>

          <select
            aria-label="Período da análise"
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value as PeriodoInsights)}
            className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
          >
            {(Object.keys(ROTULO_PERIODO) as PeriodoInsights[]).map((chave) => (
              <option key={chave} value={chave}>
                {ROTULO_PERIODO[chave]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onAtualizar}
            title="Atualizar indicadores"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
          >
            <RefreshCw size={13} />
            <span className="hidden sm:inline">Atualizar</span>
          </button>
        </div>
      </header>

      {erroIa && (
        <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-700">
          {erroIa}
        </div>
      )}

      {analiseIa && (
        <section className="mt-6 rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles size={16} style={{ color: "var(--accent-text)" }} />
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Diagnóstico Comercial Inteligente · {empresa.nome}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setAnaliseIa(null)}
              className="text-xs text-[var(--ink-dim)] hover:text-[var(--ink)]"
            >
              Ocultar
            </button>
          </div>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {analiseIa.map((item, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3 text-xs leading-relaxed text-[var(--ink)]"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-6">
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Receita Aprovada</span>
            <TrendingUp size={14} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-lg font-semibold text-[var(--ink)] tabular-nums">
            {brl(kpis.receitaAprovada)}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[var(--ink-dim)] tabular-nums">
            {brl(kpis.pipelineAtivo)} em aberto
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Propostas Enviadas</span>
            <Send size={14} className="text-blue-600" />
          </div>
          <p className="mt-2 text-lg font-semibold text-[var(--ink)] tabular-nums">
            {kpis.enviadasCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)] tabular-nums">
            {kpis.criadasCount} criadas no período
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Taxa de Aprovação</span>
            <CheckCircle2 size={14} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-lg font-semibold text-[var(--ink)] tabular-nums">
            {kpis.taxaAprovacao}%
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)] tabular-nums">
            {kpis.aprovadasCount} aceitas · {kpis.recusadasCount} recusadas
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Tempo Médio</span>
            <Clock size={14} className="text-amber-500" />
          </div>
          <p className="mt-2 text-lg font-semibold text-[var(--ink)] tabular-nums">
            {kpis.tempoMedioDias} dias
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">Até aprovação do cliente</p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Visualizações</span>
            <Eye size={14} className="text-sky-500" />
          </div>
          <p className="mt-2 text-lg font-semibold text-[var(--ink)] tabular-nums">
            {kpis.totalVisualizacoes}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)] tabular-nums">
            Média {kpis.mediaViews} por proposta
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Interações Quentes</span>
            <Flame size={14} className="text-orange-500" />
          </div>
          <p className="mt-2 text-lg font-semibold text-[var(--ink)] tabular-nums">
            {kpis.quentes.length}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)] tabular-nums">
            {kpis.aceitesDigitais} aceites digitais
          </p>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">Receita Aprovada por Período</h2>
              <p className="text-xs text-[var(--ink-dim)]">Evolução financeira das propostas fechadas</p>
            </div>
            <TrendingUp size={16} className="text-emerald-600" />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={serieDiaria} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="corReceita" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="data" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickFormatter={(v) => (v >= 1000 ? `R$${Math.round(v / 1000)}k` : `R$${v}`)}
                  width={56}
                />
                <Tooltip
                  formatter={(valor: number) => [brl(valor), "Receita aprovada"]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid rgba(148,163,184,0.3)",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="receita"
                  stroke="#059669"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#corReceita)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">Propostas por Período</h2>
              <p className="text-xs text-[var(--ink-dim)]">Volume de propostas emitidas x aceitas</p>
            </div>
            <BarChart3 size={16} style={{ color: "var(--accent-text)" }} />
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={serieDiaria} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="data" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid rgba(148,163,184,0.3)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="criadas" name="Criadas" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="aceitas" name="Aprovadas" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
        <h2 className="text-sm font-semibold text-[var(--ink)]">Funil de Conversão</h2>
        <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
          Progressão das propostas enviadas até o fechamento
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {funil.map((etapa, idx) => (
            <div
              key={etapa.etapa}
              className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--ink-dim)]">
                  {idx + 1}. {etapa.etapa}
                </span>
                <span className="font-semibold text-[var(--ink)] tabular-nums">{etapa.pct}%</span>
              </div>
              <p className="mt-1.5 text-xl font-semibold text-[var(--ink)] tabular-nums">
                {etapa.qtd}
              </p>
              <p className="text-xs text-[var(--ink-dim)] tabular-nums">{brl(etapa.valor)}</p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--paper-2)]">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{ width: `${Math.max(4, etapa.pct)}%`, backgroundColor: etapa.cor }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              Telemetria de Leitura por Seção
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
              Tempo médio de permanência por bloco, profundidade de leitura e dispositivo dos links públicos
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 py-1 text-xs font-medium text-[var(--ink)] tabular-nums">
            <Monitor size={13} style={{ color: "var(--accent-text)" }} />
            {telemetriaResumo.sessoes} {telemetriaResumo.sessoes === 1 ? "sessão monitorada" : "sessões monitoradas"} · {telemetriaResumo.scrollMedio}% lido · {telemetriaResumo.tempoMedioSeg}s média
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            {telemetriaResumo.blocos.map((b) => (
              <div key={b.id} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--ink)]">{b.nome}</span>
                  <span className="text-[var(--ink-dim)] tabular-nums">{b.mediaSeg}s de leitura média</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--sidebar-bg)]">
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${b.mediaSeg > 0 ? Math.max(6, b.pct) : 0}%`,
                      backgroundColor: "var(--accent)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3.5 text-xs">
            <p className="font-semibold text-[var(--ink)]">Sessões recentes nos links públicos</p>
            {eventosTelemetria.length === 0 ? (
              <p className="mt-3 text-[var(--ink-dim)]">
                Assim que seus clientes abrirem os links públicos das propostas, o tempo por seção, percentual lido e aparelho aparecerão aqui em tempo real.
              </p>
            ) : (
              <ul className="mt-2.5 max-h-40 divide-y divide-[var(--border-soft)] overflow-y-auto tabular-nums">
                {eventosTelemetria.slice(0, 6).map((ev) => {
                  const propRef = propostas.find((p) => p.id === ev.propostaId);
                  const meta = ev.metadata || {};
                  return (
                    <li key={ev.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--ink)]">
                          {propRef?.titulo || "Proposta"}
                        </p>
                        <p className="truncate text-[11px] text-[var(--ink-dim)]">
                          {meta.dispositivo || "Navegador web"} · {Number(meta.scroll_pct || 0)}% lido · {Number(meta.tempo_total_seg || 0)}s
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[var(--ink-dim)]">
                        {format(new Date(ev.criado_em), "dd/MM HH:mm")}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <h2 className="text-sm font-semibold text-[var(--ink)]">Distribuição por Status</h2>
          <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
            Volume financeiro em cada etapa do pipeline
          </p>

          <div className="mt-4 space-y-3">
            {distribuicaoStatus.map((st) => (
              <div key={st.id} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-medium text-[var(--ink)]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: st.cor }}
                    />
                    {st.nome}
                  </span>
                  <span className="text-[var(--ink-dim)] tabular-nums">
                    {st.qtd} ({st.pct}%) ·{" "}
                    <strong className="font-medium text-[var(--ink)]">{brl(st.valor)}</strong>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--sidebar-bg)]">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.max(st.qtd > 0 ? 4 : 0, st.pct)}%`, backgroundColor: st.cor }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <h2 className="text-sm font-semibold text-[var(--ink)]">Melhores Horários de Envio</h2>
          <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
            Engajamento de abertura e resposta por faixa de horário
          </p>

          <div className="mt-4 space-y-3">
            {horariosEnvio.map((f) => (
              <div key={f.id} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--ink)]">{f.rotulo}</span>
                  <span className="text-[var(--ink-dim)] tabular-nums">
                    {f.envios} envios · {f.leituras} leituras
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--sidebar-bg)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(f.envios > 0 ? 6 : 0, f.score)}%`,
                      backgroundColor: "var(--accent)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3 text-xs text-[var(--ink-dim)]">
            <Info size={14} className="mt-0.5 shrink-0" style={{ color: "var(--accent-text)" }} />
            <p>
              <strong className="font-medium text-[var(--ink)]">Como funciona esta análise: </strong>
              cruzamos os horários de criação, última leitura do link público e aceite digital para identificar os períodos com maior velocidade de resposta dos seus clientes.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">Top 10 Melhores Modelos</h2>
              <p className="text-xs text-[var(--ink-dim)]">Modelos com maior geração de receita</p>
            </div>
            <Award size={16} style={{ color: "var(--accent-text)" }} />
          </div>

          {topModelos.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--ink-dim)]">
              Nenhuma proposta registrada neste período.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--border-soft)] text-xs">
              {topModelos.map((m, idx) => (
                <li key={m.nome} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--ink)]">
                      <span className="mr-2 text-[var(--ink-dim)] tabular-nums">#{idx + 1}</span>
                      {m.nome}
                    </p>
                    <p className="text-[11px] text-[var(--ink-dim)] tabular-nums">
                      {m.usos} proposta{m.usos === 1 ? "" : "s"} · {m.aceitas} aprovada
                      {m.aceitas === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-semibold text-[var(--ink)]">{brl(m.receita)}</p>
                    {m.pipeline > 0 && (
                      <p className="text-[11px] text-[var(--ink-dim)]">+{brl(m.pipeline)} aberto</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--ink)]">
                Top 10 Melhores Clientes por Receita
              </h2>
              <p className="text-xs text-[var(--ink-dim)]">Contas com maior volume aprovado</p>
            </div>
            <Users size={16} style={{ color: "var(--accent-text)" }} />
          </div>

          {topClientes.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--ink-dim)]">
              Nenhum cliente com propostas neste período.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--border-soft)] text-xs">
              {topClientes.map((c, idx) => (
                <li key={c.nome} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onAbrirProposta(c.ultimaPropostaId)}
                      className="truncate text-left font-medium text-[var(--ink)] hover:underline"
                    >
                      <span className="mr-2 text-[var(--ink-dim)] tabular-nums">#{idx + 1}</span>
                      {c.nome}
                    </button>
                    <p className="truncate text-[11px] text-[var(--ink-dim)] tabular-nums">
                      {c.empresaCliente ? `${c.empresaCliente} · ` : ""}
                      {c.propostas} proposta{c.propostas === 1 ? "" : "s"} · {c.aceitas} aceita
                      {c.aceitas === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-semibold text-emerald-600">{brl(c.receita)}</p>
                    <p className="text-[11px] text-[var(--ink-dim)]">Total {brl(c.totalVolume)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
