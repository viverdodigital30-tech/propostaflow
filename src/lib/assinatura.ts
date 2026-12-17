import { supabase } from "./supabase";
import type {
  AssinaturaConta,
  CicloAssinatura,
  FormaPagamentoSyncPay,
  PlanoConta,
  StatusAssinatura,
} from "./tipos";

export type CotasPlano = {
  nome: string;
  descricao: string;
  empresas: number;
  membros: number;
  propostas: number;
  modelos: number;
  catalogo: number;
  clientes: number;
  geracoesIa: number;
};

export const COTAS_POR_PLANO: Record<PlanoConta, CotasPlano> = {
  gratis: {
    nome: "Grátis",
    descricao: "Para autônomos validando suas primeiras propostas digitais.",
    empresas: 1,
    membros: 1,
    propostas: 20,
    modelos: 5,
    catalogo: 30,
    clientes: 15,
    geracoesIa: 20,
  },
  starter: {
    nome: "Starter",
    descricao: "Para pequenas equipes comerciais com operação recorrente.",
    empresas: 3,
    membros: 15,
    propostas: 200,
    modelos: 20,
    catalogo: 150,
    clientes: 200,
    geracoesIa: 200,
  },
  pro: {
    nome: "Pro",
    descricao: "Para operações comerciais completas com múltiplas marcas e governança.",
    empresas: 10,
    membros: 50,
    propostas: 1000,
    modelos: 50,
    catalogo: 500,
    clientes: 500,
    geracoesIa: 500,
  },
  enterprise: {
    nome: "Enterprise",
    descricao: "Operação corporativa sob medida com limites expandidos.",
    empresas: 30,
    membros: 200,
    propostas: 5000,
    modelos: 200,
    catalogo: 2000,
    clientes: 5000,
    geracoesIa: 2000,
  },
};

export type PlanoPago = "starter" | "pro" | "enterprise";

export const WHATSAPP_COMERCIAL_DIGITOS = "5511914962070";
export const WHATSAPP_COMERCIAL_EXIBICAO = "(11) 91496-2070";

export function gerarLinkWhatsApp(mensagem: string): string {
  return `https://wa.me/${WHATSAPP_COMERCIAL_DIGITOS}?text=${encodeURIComponent(mensagem)}`;
}

export const PRECOS_PLANOS: Record<
  PlanoPago,
  {
    nome: string;
    destaque: string;
    rotuloDescontoAnual: string;
    mensal: number;
    anualTotal: number;
    anualEquivalenteMensal: number;
    recursos: string[];
  }
> = {
  starter: {
    nome: "Starter",
    destaque: "Essencial para equipes enxutas",
    rotuloDescontoAnual: "-22%",
    mensal: 89.9,
    anualTotal: 838.8,
    anualEquivalenteMensal: 69.9,
    recursos: [
      "Até 3 áreas de trabalho e 15 membros",
      "200 propostas ativas e 20 modelos",
      "Alertas de leitura e aceite por e-mail",
      "Aceite eletrônico com hash SHA-256",
      "200 gerações de texto com IA por mês",
    ],
  },
  pro: {
    nome: "Pro",
    destaque: "Mais escolhido · Operação completa",
    rotuloDescontoAnual: "-22%",
    mensal: 229.9,
    anualTotal: 2158.8,
    anualEquivalenteMensal: 179.9,
    recursos: [
      "Até 10 áreas de trabalho e 50 membros",
      "1.000 propostas, 500 clientes e 500 itens",
      "White Label sem selo PropostaFlow",
      "Alçada de aprovação interna e auditoria",
      "500 gerações com IA e diagnóstico do funil",
    ],
  },
  enterprise: {
    nome: "Enterprise",
    destaque: "Corporativo · Escala & SLA",
    rotuloDescontoAnual: "-17%",
    mensal: 599.9,
    anualTotal: 5998.8,
    anualEquivalenteMensal: 499.9,
    recursos: [
      "Até 30 áreas de trabalho e 200 membros",
      "5.000 propostas, 5.000 clientes e 2.000 itens",
      "White Label com domínio próprio (CNAME)",
      "Exportação dedicada de auditoria LGPD / DPO",
      "Implantação assistida e suporte prioritário",
    ],
  },
};

function calcularDiasTrial(criadoEm?: string): number {
  if (!criadoEm) return 14;
  const inicio = new Date(criadoEm).getTime();
  if (Number.isNaN(inicio)) return 14;
  const decorridos = Math.floor((Date.now() - inicio) / (1000 * 60 * 60 * 24));
  return Math.max(0, 14 - decorridos);
}

export function mapearAssinaturaBanco(
  row: Record<string, any> | null | undefined,
  contaCriadaEm?: string,
): AssinaturaConta {
  const diasTrial = calcularDiasTrial(contaCriadaEm);

  if (!row) {
    if (diasTrial > 0) {
      return {
        provedor: "syncpay",
        plano: "pro",
        ciclo: "mensal",
        status: "trial",
        cpfCnpj: "",
        valor: 0,
        diasRestantesTrial: diasTrial,
      };
    }
    return {
      provedor: "syncpay",
      plano: "gratis",
      ciclo: "mensal",
      status: "trial",
      cpfCnpj: "",
      valor: 0,
      diasRestantesTrial: 0,
    };
  }

  return {
    id: String(row.id || ""),
    provedor: row.provedor ? String(row.provedor) : "syncpay",
    plano: (row.plano as PlanoConta) || "gratis",
    ciclo: (row.ciclo as CicloAssinatura) || "mensal",
    status: (row.status as StatusAssinatura) || "trial",
    cpfCnpj: String(row.cpf_cnpj || ""),
    telefone: row.telefone ? String(row.telefone) : "",
    syncpayIdentifier: row.syncpay_identifier ? String(row.syncpay_identifier) : undefined,
    syncpayPlanToken: row.syncpay_plan_token ? String(row.syncpay_plan_token) : undefined,
    syncpaySubscriptionToken: row.syncpay_subscription_token
      ? String(row.syncpay_subscription_token)
      : undefined,
    syncpayPixCode: row.syncpay_pix_code ? String(row.syncpay_pix_code) : undefined,
    syncpayPixQr: row.syncpay_pix_qr ? String(row.syncpay_pix_qr) : undefined,
    ultimaFaturaUrl: row.ultima_fatura_url ? String(row.ultima_fatura_url) : undefined,
    valor: Number(row.valor || 0),
    proximoVencimento: row.proximo_vencimento ? String(row.proximo_vencimento) : null,
    ultimoPagamentoEm: row.ultimo_pagamento_em ? String(row.ultimo_pagamento_em) : null,
    diasRestantesTrial: diasTrial,
  };
}

export function planoEfetivoDaConta(assinatura: AssinaturaConta): PlanoConta {
  if (assinatura.status === "ativa") return assinatura.plano;
  if (assinatura.status === "trial") {
    return (assinatura.diasRestantesTrial ?? 0) > 0 ? "pro" : "gratis";
  }
  if (assinatura.status === "pendente" || assinatura.status === "atrasada") {
    return (assinatura.diasRestantesTrial ?? 0) > 0 ? "pro" : "gratis";
  }
  return "gratis";
}

export function cotasDaAssinatura(assinatura: AssinaturaConta): CotasPlano {
  return COTAS_POR_PLANO[planoEfetivoDaConta(assinatura)] || COTAS_POR_PLANO.gratis;
}

export function contaPermiteWhiteLabel(assinatura: AssinaturaConta): boolean {
  const plano = planoEfetivoDaConta(assinatura);
  return plano === "pro" || plano === "enterprise";
}

export function contaPermiteDominioCustomizado(assinatura: AssinaturaConta): boolean {
  return assinatura.status === "ativa" && assinatura.plano === "enterprise";
}

export function assinaturaExigePlano(assinatura: AssinaturaConta): boolean {
  if (assinatura.status === "ativa" && assinatura.plano !== "gratis") return false;
  if (assinatura.status === "cancelada") return true;
  return (assinatura.diasRestantesTrial ?? 0) <= 0;
}

export function rotuloPlanoTopbar(assinatura: AssinaturaConta): string {
  if (assinatura.status === "ativa" && assinatura.plano !== "gratis") {
    if (assinatura.plano === "pro") return "Plano Pro";
    if (assinatura.plano === "starter") return "Plano Starter";
    if (assinatura.plano === "enterprise") return "Enterprise";
  }
  if (assinatura.status === "cancelada") {
    return "Assinatura cancelada";
  }
  if (assinatura.status === "pendente") {
    const nome =
      assinatura.plano === "enterprise"
        ? "Enterprise"
        : assinatura.plano === "pro"
          ? "Pro"
          : "Starter";
    return `Pagamento ${nome} pendente`;
  }
  if (assinatura.status === "atrasada") {
    return "Pagamento em atraso";
  }
  if ((assinatura.diasRestantesTrial ?? 0) > 0) {
    return `Teste Pro · ${assinatura.diasRestantesTrial}d`;
  }
  return "Teste encerrado";
}

export function formatarCpfCnpj(valor: string): string {
  const digitos = valor.replace(/\D/g, "").slice(0, 14);
  if (digitos.length <= 11) {
    return digitos
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  return digitos
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export function formatarTelefoneBr(valor: string): string {
  const d = valor.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export async function obterAssinaturaConta(contaCriadaEm?: string): Promise<AssinaturaConta> {
  if (!supabase) {
    return mapearAssinaturaBanco(null, contaCriadaEm);
  }
  try {
    const { data } = await supabase.from("assinaturas_conta").select("*").maybeSingle();
    return mapearAssinaturaBanco(data, contaCriadaEm);
  } catch {
    return mapearAssinaturaBanco(null, contaCriadaEm);
  }
}

async function extrairErroInvoke(error: any, data: any): Promise<{ erro: string; codigoErro?: string }> {
  if (data && typeof data === "object" && data.erro) {
    return { erro: String(data.erro), codigoErro: data.codigoErro };
  }
  if (error?.context && typeof error.context.json === "function") {
    try {
      const json = await error.context.json();
      if (json?.erro) return { erro: String(json.erro), codigoErro: json.codigoErro };
    } catch {
      // ignora
    }
  }
  return { erro: error?.message || "Não foi possível comunicar com o servidor da Sync Pay." };
}

export async function validarCupomPromocional(codigo: string): Promise<{
  ok: boolean;
  cupom?: { codigo: string; percentualDesconto: number; descricao: string };
  erro?: string;
}> {
  if (!supabase) {
    return { ok: false, erro: "Conexão indisponível." };
  }
  const { data, error } = await supabase.functions.invoke("syncpay-cobranca", {
    body: { acao: "validar_cupom", codigo },
  });
  if (error || !data?.ok || !data?.cupom) {
    const det = await extrairErroInvoke(error, data);
    return { ok: false, erro: det.erro || "Cupom inválido ou expirado." };
  }
  return { ok: true, cupom: data.cupom };
}

export async function criarCobrancaSyncPay(params: {
  plano: PlanoPago;
  ciclo: CicloAssinatura;
  cpfCnpj: string;
  nome: string;
  telefone: string;
  formaPagamento: FormaPagamentoSyncPay;
  codigoCupom?: string;
  contaCriadaEm?: string;
}): Promise<{
  ok: boolean;
  modo?: "pix" | "recorrente";
  pixCode?: string;
  pixQr?: string;
  faturaUrl?: string;
  valorCobrado?: number;
  assinatura?: AssinaturaConta;
  erro?: string;
  codigoErro?: string;
}> {
  if (!supabase) {
    return { ok: false, erro: "Conexão com o banco de dados indisponível." };
  }
  const { data, error } = await supabase.functions.invoke("syncpay-cobranca", {
    body: {
      acao: "assinar",
      plano: params.plano,
      ciclo: params.ciclo,
      cpfCnpj: params.cpfCnpj,
      nome: params.nome,
      telefone: params.telefone,
      formaPagamento: params.formaPagamento,
      codigoCupom: params.codigoCupom || undefined,
    },
  });

  if (error || !data?.ok) {
    const det = await extrairErroInvoke(error, data);
    return { ok: false, erro: det.erro, codigoErro: det.codigoErro };
  }

  return {
    ok: true,
    modo: data.modo === "recorrente" ? "recorrente" : "pix",
    pixCode: data.pixCode ? String(data.pixCode) : undefined,
    pixQr: data.pixQr ? String(data.pixQr) : undefined,
    faturaUrl: data.faturaUrl ? String(data.faturaUrl) : undefined,
    valorCobrado: typeof data.valorCobrado === "number" ? data.valorCobrado : undefined,
    assinatura: mapearAssinaturaBanco(data.assinatura, params.contaCriadaEm),
  };
}

export async function sincronizarCobrancaSyncPay(contaCriadaEm?: string): Promise<{
  ok: boolean;
  pago?: boolean;
  assinatura?: AssinaturaConta;
  erro?: string;
  codigoErro?: string;
}> {
  if (!supabase) {
    return { ok: false, erro: "Conexão indisponível." };
  }
  const { data, error } = await supabase.functions.invoke("syncpay-cobranca", {
    body: { acao: "sincronizar" },
  });

  if (error || !data?.ok) {
    const det = await extrairErroInvoke(error, data);
    return { ok: false, erro: det.erro, codigoErro: det.codigoErro };
  }

  return {
    ok: true,
    pago: Boolean(data.pago),
    assinatura: mapearAssinaturaBanco(data.assinatura, contaCriadaEm),
  };
}

export async function cancelarAssinaturaSyncPay(contaCriadaEm?: string): Promise<{
  ok: boolean;
  assinatura?: AssinaturaConta;
  erro?: string;
}> {
  if (!supabase) {
    return { ok: false, erro: "Conexão indisponível." };
  }
  const { data, error } = await supabase.functions.invoke("syncpay-cobranca", {
    body: { acao: "cancelar" },
  });

  if (error || !data?.ok) {
    const det = await extrairErroInvoke(error, data);
    return { ok: false, erro: det.erro };
  }

  return {
    ok: true,
    assinatura: mapearAssinaturaBanco(data.assinatura, contaCriadaEm),
  };
}

export async function garantirPlanosSyncPay(): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.functions.invoke("syncpay-cobranca", {
      body: { acao: "garantir_planos" },
    });
  } catch {
    // Provisionamento em segundo plano: nunca bloqueia a interface
  }
}

export async function dispararNotificacaoProposta(
  payload:
    | { evento: "visualizada"; token: string }
    | { evento: "aceita"; token: string; assinaturaImagem?: string }
    | { evento: "convite_equipe"; membroId: string },
): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.functions.invoke("notificar-proposta", {
      body: payload,
    });
  } catch {
    // Disparo em segundo plano: falhas de rede nunca bloqueiam a experiência do usuário
  }
}

export async function solicitarAjusteProposta(params: {
  token: string;
  nome?: string;
  email?: string;
  mensagem: string;
}): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) {
    return { ok: false, erro: "Conexão indisponível no momento." };
  }
  const { data, error } = await supabase.functions.invoke("notificar-proposta", {
    body: {
      evento: "pedido_ajuste",
      token: params.token,
      nome: params.nome || "",
      email: params.email || "",
      mensagem: params.mensagem,
    },
  });
  if (error || !data?.ok) {
    return {
      ok: false,
      erro: data?.erro || error?.message || "Não foi possível enviar o pedido de ajuste.",
    };
  }
  return { ok: true };
}

export async function obterAssinaturaVisualProposta(token: string): Promise<string> {
  if (!supabase || !token) return "";
  try {
    const { data } = await supabase.functions.invoke("notificar-proposta", {
      body: { evento: "obter_assinatura", token },
    });
    return typeof data?.assinaturaImagem === "string" ? data.assinaturaImagem : "";
  } catch {
    return "";
  }
}
