import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  DollarSign,
  ExternalLink,
  Loader2,
  Megaphone,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import {
  aplicarConfigRastreamento,
  type ConfigRastreamento,
} from "../lib/rastreamento";
import { brl } from "../lib/util";

type CategoriaConta =
  | "fundador"
  | "pagante"
  | "pix_pendente"
  | "trial_ativo"
  | "trial_expirado"
  | "cancelada";

type ContaFundador = {
  userId: string;
  email: string;
  nome: string;
  telefone: string;
  emailVerificado: boolean;
  criadoEm: string;
  ultimoLoginEm: string | null;
  plano: string;
  ciclo: string;
  statusAssinatura: string;
  valor: number;
  ultimoPagamentoEm: string | null;
  proximoVencimento: string | null;
  canceladaEm: string | null;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  totalEmpresas: number;
  totalPropostas: number;
  totalClientes: number;
  diasRestantesTrial: number;
  categoria: CategoriaConta;
};

type KpisFundador = {
  totalContas: number;
  verificadas: number;
  emTrial: number;
  trialAcabando: number;
  trialExpirado: number;
  pixPendentes: number;
  pagantesAtivos: number;
  canceladas: number;
  mrr: number;
};

type FiltroLista =
  | "todos"
  | "pix_pendente"
  | "trial_ativo"
  | "trial_acabando"
  | "pagante"
  | "cancelada"
  | "sem_proposta";

function formatarDataCurta(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

function linkWhatsAppLead(c: ContaFundador): string | null {
  const digitos = c.telefone.replace(/\D/g, "");
  if (digitos.length < 10) return null;
  const fone = digitos.startsWith("55") ? digitos : `55${digitos}`;
  const primeiroNome = (c.nome || "").split(" ")[0] || "tudo bem";

  let msg = `Olá, ${primeiroNome}! Aqui é o Aroldo, fundador do PropostaFlow. Vi seu cadastro por aqui e queria saber se posso te ajudar a montar sua primeira proposta comercial.`;
  if (c.categoria === "pix_pendente") {
    msg = `Olá, ${primeiroNome}! Aqui é o Aroldo do PropostaFlow. Vi que você iniciou a assinatura do plano ${c.plano.toUpperCase()} mas o PIX ainda ficou pendente. Precisa de alguma ajuda para concluir a liberação?`;
  } else if (c.categoria === "trial_ativo" && c.diasRestantesTrial <= 5) {
    msg = `Olá, ${primeiroNome}! Aqui é o Aroldo, fundador do PropostaFlow. Faltam ${c.diasRestantesTrial} dias para encerrar seu período de teste grátis. O que você achou da ferramenta até agora? Posso te ajudar a escolher o melhor plano!`;
  } else if (c.categoria === "trial_expirado") {
    msg = `Olá, ${primeiroNome}! Aqui é o Aroldo do PropostaFlow. Seu teste grátis de 14 dias encerrou, mas seus dados continuam guardados. Quer ajuda para ativar seu plano hoje?`;
  } else if (c.categoria === "cancelada") {
    msg = `Olá, ${primeiroNome}! Aqui é o Aroldo, fundador do PropostaFlow. Vi que você cancelou sua assinatura e queria entender o que podemos melhorar — e se quiser voltar, consigo te ajudar agora mesmo.`;
  } else if (c.categoria === "pagante") {
    msg = `Olá, ${primeiroNome}! Aqui é o Aroldo, fundador do PropostaFlow. Passando para agradecer pela assinatura e saber se está tudo redondo no seu uso diário!`;
  }

  return `https://wa.me/${fone}?text=${encodeURIComponent(msg)}`;
}

function rotuloOrigem(c: ContaFundador): string {
  const src = c.utmSource.toLowerCase();
  if (!src && !c.utmCampaign) return "Orgânico / Direto";
  if (src.includes("fb") || src.includes("facebook") || src.includes("ig") || src.includes("insta") || src.includes("meta")) {
    return c.utmCampaign ? `Meta Ads · ${c.utmCampaign}` : "Meta Ads (FB/IG)";
  }
  if (src.includes("google") || src.includes("gads")) {
    return c.utmCampaign ? `Google Ads · ${c.utmCampaign}` : "Google Ads";
  }
  return c.utmCampaign ? `${c.utmSource} · ${c.utmCampaign}` : c.utmSource;
}

export function PainelFundador() {
  const [abaInterna, setAbaInterna] = useState<"clientes" | "anuncios">("clientes");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [avisoSucesso, setAvisoSucesso] = useState("");
  const [kpis, setKpis] = useState<KpisFundador | null>(null);
  const [contas, setContas] = useState<ContaFundador[]>([]);
  const [filtro, setFiltro] = useState<FiltroLista>("todos");
  const [busca, setBusca] = useState("");
  const [copiadoId, setCopiadoId] = useState("");

  const [salvandoPixels, setSalvandoPixels] = useState(false);
  const [metaPixelId, setMetaPixelId] = useState("");
  const [ga4MeasurementId, setGa4MeasurementId] = useState("");
  const [googleAdsId, setGoogleAdsId] = useState("");
  const [googleAdsLabelCadastro, setGoogleAdsLabelCadastro] = useState("");
  const [googleAdsLabelCompra, setGoogleAdsLabelCompra] = useState("");

  const carregarDados = useCallback(async () => {
    if (!supabase) {
      setErro("Modo nuvem indisponível.");
      setCarregando(false);
      return;
    }
    setCarregando(true);
    setErro("");
    try {
      const { data, error } = await supabase.functions.invoke("painel-fundador", {
        body: { acao: "resumo" },
      });
      if (error || !data?.ok) {
        setErro(data?.erro || error?.message || "Não foi possível carregar o Painel do Fundador.");
        return;
      }
      setKpis(data.kpis);
      setContas(Array.isArray(data.contas) ? data.contas : []);
      const r: ConfigRastreamento | undefined = data.rastreamento;
      if (r) {
        setMetaPixelId(r.metaPixelId || "");
        setGa4MeasurementId(r.ga4MeasurementId || "");
        setGoogleAdsId(r.googleAdsId || "");
        setGoogleAdsLabelCadastro(r.googleAdsLabelCadastro || "");
        setGoogleAdsLabelCompra(r.googleAdsLabelCompra || "");
      }
    } catch (e: any) {
      setErro(e?.message || "Falha ao consultar dados administrativos.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void carregarDados();
  }, [carregarDados]);

  const salvarPixels = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!supabase) return;
    setSalvandoPixels(true);
    setErro("");
    setAvisoSucesso("");
    try {
      const { data, error } = await supabase.functions.invoke("painel-fundador", {
        body: {
          acao: "salvar_rastreamento",
          metaPixelId,
          ga4MeasurementId,
          googleAdsId,
          googleAdsLabelCadastro,
          googleAdsLabelCompra,
        },
      });
      if (error || !data?.ok) {
        setErro(data?.erro || error?.message || "Erro ao salvar IDs de rastreamento.");
        return;
      }
      aplicarConfigRastreamento(data.rastreamento);
      setAvisoSucesso(
        "Configurações de anúncios salvas! Seu site já está rastreando visitas, cadastros, checkouts e compras automaticamente.",
      );
    } catch (e: any) {
      setErro(e?.message || "Não foi possível salvar os pixels.");
    } finally {
      setSalvandoPixels(false);
    }
  };

  const contasFiltradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return contas
      .filter((c) => c.categoria !== "fundador")
      .filter((c) => {
        if (filtro === "pix_pendente") return c.categoria === "pix_pendente";
        if (filtro === "trial_ativo") return c.categoria === "trial_ativo";
        if (filtro === "trial_acabando")
          return c.categoria === "trial_ativo" && c.diasRestantesTrial <= 5;
        if (filtro === "pagante") return c.categoria === "pagante";
        if (filtro === "cancelada") return c.categoria === "cancelada";
        if (filtro === "sem_proposta") return c.totalPropostas === 0;
        return true;
      })
      .filter((c) => {
        if (!q) return true;
        return (
          c.nome.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.utmSource.toLowerCase().includes(q) ||
          c.utmCampaign.toLowerCase().includes(q)
        );
      });
  }, [contas, filtro, busca]);

  const copiarEmail = async (email: string, id: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiadoId(id);
      window.setTimeout(() => setCopiadoId(""), 1800);
    } catch {
      // ignora
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
            <ShieldCheck size={12} /> Exclusivo do Fundador
          </span>
          <h1 className="mt-2 text-xl font-bold tracking-tight text-[var(--ink)] sm:text-2xl">
            Painel de Controle do PropostaFlow
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-dim)]">
            Acompanhe cadastros, testes grátis, PIX pendentes, faturamento mensal e configure seus
            pixels de anúncios em 1 clique.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void carregarDados()}
          disabled={carregando}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)] disabled:opacity-60"
        >
          <RefreshCw size={13} className={carregando ? "animate-spin" : ""} />
          <span>Atualizar dados</span>
        </button>
      </div>

      {erro && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{erro}</span>
        </div>
      )}

      {avisoSucesso && (
        <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700">
          <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
          <span>{avisoSucesso}</span>
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>MRR (Recorrente)</span>
            <DollarSign size={14} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--ink)]">
            {brl(kpis?.mrr ?? 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">
            {kpis?.pagantesAtivos ?? 0} assinante(s) pago(s)
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Total de contas</span>
            <Users size={14} className="text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--ink)]">
            {kpis?.totalContas ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">
            {kpis?.verificadas ?? 0} com e-mail confirmado
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Em teste grátis</span>
            <Clock size={14} className="text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--ink)]">
            {kpis?.emTrial ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-700">
            {kpis?.trialAcabando ?? 0} acabando nos próx. 5 dias
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-amber-800">
            <span>PIX pendentes</span>
            <TrendingUp size={14} className="text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-amber-900">
            {kpis?.pixPendentes ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-800/80">
            Vendas quentes p/ chamar no WhatsApp
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--ink-dim)]">
            <span>Expirados / Cancel.</span>
            <AlertCircle size={14} className="text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--ink)]">
            {(kpis?.trialExpirado ?? 0) + (kpis?.canceladas ?? 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">
            {kpis?.trialExpirado ?? 0} expirados · {kpis?.canceladas ?? 0} canceladas
          </p>
        </div>
      </div>

      {/* Sub-abas */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-soft)] pb-3">
        <button
          type="button"
          onClick={() => setAbaInterna("clientes")}
          className={`inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors ${
            abaInterna === "clientes"
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "border border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
          }`}
        >
          <Users size={14} />
          <span>Clientes & Leads ({kpis?.totalContas ?? 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setAbaInterna("anuncios")}
          className={`inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors ${
            abaInterna === "anuncios"
              ? "bg-[var(--accent)] text-[var(--on-accent)]"
              : "border border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
          }`}
        >
          <Megaphone size={14} />
          <span>Anúncios & Pixels (Meta / Google)</span>
          {(metaPixelId || ga4MeasurementId || googleAdsId) && (
            <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
              Ativo
            </span>
          )}
        </button>
      </div>

      {abaInterna === "clientes" ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["todos", "Todos"],
                  ["pix_pendente", "PIX pendentes"],
                  ["trial_ativo", "Em teste (14d)"],
                  ["trial_acabando", "Acabando (≤ 5d)"],
                  ["pagante", "Pagantes"],
                  ["sem_proposta", "Sem proposta ainda"],
                  ["cancelada", "Canceladas"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFiltro(id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    filtro === id
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "border border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
              />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar nome, e-mail ou UTM..."
                className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--paper)]">
            {carregando ? (
              <div className="flex items-center justify-center gap-2 py-12 text-xs text-[var(--ink-dim)]">
                <Loader2 size={16} className="animate-spin" />
                <span>Carregando contas cadastradas...</span>
              </div>
            ) : contasFiltradas.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-[var(--ink)]">
                  Nenhuma conta encontrada neste filtro ainda.
                </p>
                <p className="mt-1 text-xs text-[var(--ink-dim)]">
                  Assim que novos usuários se cadastrarem pelos seus anúncios, eles aparecerão aqui
                  em tempo real com origem e botão direto para WhatsApp.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-dim)]">
                    <tr>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Status / Plano</th>
                      <th className="px-4 py-3">Uso no app</th>
                      <th className="px-4 py-3">Origem (Anúncio)</th>
                      <th className="px-4 py-3">Cadastro</th>
                      <th className="px-4 py-3 text-right">Contato</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {contasFiltradas.map((c) => {
                      const waUrl = linkWhatsAppLead(c);
                      return (
                        <tr key={c.userId} className="hover:bg-[var(--sidebar-bg)]/60">
                          <td className="px-4 py-3">
                            <p className="font-semibold text-[var(--ink)]">{c.nome || "Sem nome"}</p>
                            <p className="text-[11px] text-[var(--ink-dim)]">{c.email}</p>
                            {!c.emailVerificado && (
                              <span className="mt-1 inline-block rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                                E-mail não verificado
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3">
                            {c.categoria === "pagante" && (
                              <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                {c.plano.toUpperCase()} · {c.ciclo} ({brl(c.valor)})
                              </span>
                            )}
                            {c.categoria === "pix_pendente" && (
                              <span className="inline-flex items-center rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                                PIX pendente · {c.plano.toUpperCase()} ({brl(c.valor)})
                              </span>
                            )}
                            {c.categoria === "trial_ativo" && (
                              <span className="inline-flex items-center rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                                Teste grátis · {c.diasRestantesTrial}d restantes
                              </span>
                            )}
                            {c.categoria === "trial_expirado" && (
                              <span className="inline-flex items-center rounded-full bg-slate-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                Teste expirado (travado)
                              </span>
                            )}
                            {c.categoria === "cancelada" && (
                              <span className="inline-flex items-center rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                                Assinatura cancelada
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3 tabular-nums text-[var(--ink-dim)]">
                            <span className="font-semibold text-[var(--ink)]">{c.totalPropostas}</span>{" "}
                            prop. · {c.totalClientes} cli.
                          </td>

                          <td className="px-4 py-3">
                            <span className="inline-flex rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2 py-0.5 text-[11px] text-[var(--ink-dim)]">
                              {rotuloOrigem(c)}
                            </span>
                          </td>

                          <td className="px-4 py-3 tabular-nums text-[var(--ink-dim)]">
                            {formatarDataCurta(c.criadoEm)}
                          </td>

                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {waUrl ? (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex h-7 items-center gap-1 rounded-md bg-emerald-600 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                                >
                                  <MessageCircle size={12} />
                                  <span>WhatsApp</span>
                                </a>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => void copiarEmail(c.email, c.userId)}
                                  className="inline-flex h-7 items-center gap-1 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-[11px] font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
                                >
                                  {copiadoId === c.userId ? (
                                    <>
                                      <Check size={12} className="text-emerald-600" />
                                      <span>Copiado</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={12} />
                                      <span>Copiar e-mail</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={salvarPixels}
            className="space-y-5 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-6 lg:col-span-2"
          >
            <div>
              <h2 className="text-base font-semibold text-[var(--ink)]">
                Rastreamento de Anúncios (Plug & Play)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--ink-dim)]">
                Basta colar o código do seu anúncio abaixo e salvar. Você não precisa editar nenhum
                arquivo — o sistema injeta os scripts e avisa o Facebook/Google automaticamente em
                cada cadastro, checkout e venda paga.
              </p>
            </div>

            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--ink)]">
                  ID do Meta Pixel (Facebook e Instagram Ads)
                </span>
                <input
                  type="text"
                  value={metaPixelId}
                  onChange={(e) => setMetaPixelId(e.target.value)}
                  placeholder="Ex.: 123456789012345 (somente números)"
                  className="h-10 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
                <span className="block text-[11px] text-[var(--ink-dim)]">
                  Onde encontrar: Gerenciador de Negócios Meta → Gerenciador de Eventos → Fontes de
                  dados → Identificação do conjunto de dados (Pixel).
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[var(--ink)]">
                  ID do Google Analytics 4 (opcional)
                </span>
                <input
                  type="text"
                  value={ga4MeasurementId}
                  onChange={(e) => setGa4MeasurementId(e.target.value)}
                  placeholder="Ex.: G-XXXXXXXXXX"
                  className="h-10 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
                <span className="block text-[11px] text-[var(--ink-dim)]">
                  Onde encontrar: Google Analytics → Administrador → Fluxos de dados → ID da métrica.
                </span>
              </label>

              <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4 space-y-3">
                <p className="text-xs font-semibold text-[var(--ink)]">
                  Google Ads — Conversões diretas (opcional)
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-[var(--ink-dim)]">
                      ID da Tag Google Ads
                    </span>
                    <input
                      type="text"
                      value={googleAdsId}
                      onChange={(e) => setGoogleAdsId(e.target.value)}
                      placeholder="AW-123456789"
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-[var(--ink-dim)]">
                      Rótulo de Cadastro
                    </span>
                    <input
                      type="text"
                      value={googleAdsLabelCadastro}
                      onChange={(e) => setGoogleAdsLabelCadastro(e.target.value)}
                      placeholder="AbCdEfGhIjK..."
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-[var(--ink-dim)]">
                      Rótulo de Compra
                    </span>
                    <input
                      type="text"
                      value={googleAdsLabelCompra}
                      onChange={(e) => setGoogleAdsLabelCompra(e.target.value)}
                      placeholder="XyZ1234567..."
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={salvandoPixels}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[var(--accent)] px-5 text-xs font-semibold text-[var(--on-accent)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {salvandoPixels ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                <span>Salvar configurações de anúncios</span>
              </button>
            </div>
          </form>

          <aside className="space-y-4 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5">
            <h3 className="text-sm font-semibold text-[var(--ink)]">
              Eventos automáticos já conectados
            </h3>
            <p className="text-xs leading-relaxed text-[var(--ink-dim)]">
              Assim que você colar o Pixel ao lado, seu sistema já envia automaticamente para o
              algoritmo de anúncios:
            </p>
            <ul className="space-y-2.5 text-xs">
              {[
                ["PageView", "Toda visita na Landing Page e no aplicativo"],
                ["CompleteRegistration", "Quando o cliente confirma o código de e-mail e inicia os 14 dias grátis"],
                ["InitiateCheckout", "Quando abre a janela de pagamento PIX ou Cartão (com valor)"],
                ["Purchase", "Quando a Sync Pay confirma o pagamento (com valor exato em R$)"],
              ].map(([ev, desc]) => (
                <li key={ev} className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-mono text-[11px] font-bold text-[var(--ink)]">{ev}</p>
                    <p className="text-[11px] text-[var(--ink-dim)]">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="rounded-lg border border-sky-500/25 bg-sky-500/10 p-3 text-[11px] leading-relaxed text-sky-900">
              <p className="font-semibold">Dica de link para seus anúncios:</p>
              <p className="mt-1">
                Use parâmetros UTM na URL do anúncio, por exemplo:
              </p>
              <code className="mt-1 block break-all rounded bg-white/80 p-1.5 text-[10px] text-slate-800">
                https://propostasflow.com.br/?utm_source=instagram&utm_campaign=lancamento
              </code>
              <p className="mt-1">
                O sistema captura automaticamente e mostra na aba <strong>Clientes & Leads</strong>{" "}
                qual campanha trouxe cada comprador.
              </p>
            </div>

            <a
              href="https://business.facebook.com/events_manager2"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
            >
              <span>Abrir Gerenciador de Eventos Meta</span>
              <ExternalLink size={12} />
            </a>
          </aside>
        </section>
      )}
    </div>
  );
}
