import { addDays, format, parseISO } from "date-fns";
import type { Item, Proposta } from "./tipos";

export const brl = (v: number) =>
  (Number.isFinite(v) ? v : 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const subtotal = (itens: Item[]) =>
  itens.reduce((s, i) => s + (i.qtd || 0) * (i.preco || 0), 0);

const fatorDesconto = (desconto?: number) =>
  1 - Math.min(Math.max(desconto || 0, 0), 100) / 100;

export const valorDesconto = (p: Pick<Proposta, "itens" | "desconto">) =>
  subtotal(p.itens) * Math.min(Math.max(p.desconto || 0, 0), 100) / 100;

export const totalFinal = (p: Pick<Proposta, "itens" | "desconto">) =>
  subtotal(p.itens) - valorDesconto(p);

export function resumoFinanceiro(p: Pick<Proposta, "itens" | "desconto">) {
  const unicos = p.itens.filter((i) => (i.cobranca ?? "unico") !== "mensal");
  const mensais = p.itens.filter((i) => i.cobranca === "mensal");
  const fator = fatorDesconto(p.desconto);
  const unicoSubtotal = subtotal(unicos);
  const mensalSubtotal = subtotal(mensais);
  return {
    unicoSubtotal,
    unicoFinal: unicoSubtotal * fator,
    mensalSubtotal,
    mensalFinal: mensalSubtotal * fator,
    temUnico: unicos.length > 0,
    temMensal: mensais.length > 0,
    totalGeral: totalFinal(p),
  };
}

export function formatarResumoValor(p: Pick<Proposta, "itens" | "desconto">): string {
  const r = resumoFinanceiro(p);
  if (r.temUnico && r.temMensal) {
    return `${brl(r.unicoFinal)} + ${brl(r.mensalFinal)}/mês`;
  }
  if (r.temMensal) {
    return `${brl(r.mensalFinal)}/mês`;
  }
  return brl(r.totalGeral);
}

export const hoje = () => format(new Date(), "dd/MM/yyyy");
export const emissao = (p: Proposta) =>
  p.emitida_em || p.criado_em?.slice(0, 10) || format(new Date(), "yyyy-MM-dd");

export const datasProposta = (p: Proposta) => {
  let dia = parseISO(emissao(p));
  if (Number.isNaN(dia.getTime())) dia = new Date();
  const vencimento = addDays(dia, Math.max(0, p.validade || 0));
  const hojeInicio = new Date();
  hojeInicio.setHours(0, 0, 0, 0);
  const diffMs = vencimento.getTime() - hojeInicio.getTime();
  const diasRestantes = Math.ceil(diffMs / 86400000);
  return {
    emitida: format(dia, "dd/MM/yyyy"),
    vence: format(vencimento, "dd/MM/yyyy"),
    diasRestantes,
    vencida: diasRestantes < 0,
    venceEmBreve: diasRestantes >= 0 && diasRestantes <= 3,
  };
};

export const novoId = () => Math.random().toString(36).slice(2, 10);

export const gerarTokenPublico = (): string => {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return (
    Math.random().toString(36).slice(2, 12) +
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 12)
  );
};

export const urlPublicaProposta = (token?: string): string => {
  if (!token) return "";
  if (typeof window === "undefined") return `/p/${token}`;
  return `${window.location.origin}/p/${token}`;
};

export const linkWhatsApp = (p: Proposta) => {
  const tel = p.clienteTelefone.replace(/\D/g, "").replace(/^0+/, "");
  const nome = p.clienteNome || "tudo bem";
  const valor = formatarResumoValor(p);
  const linkPublico =
    p.publicoAtivo && p.publicToken
      ? `\n\nAcesse e aprove online:\n${urlPublicaProposta(p.publicToken)}`
      : "";
  const msg = `Olá, ${nome}! Segue o resumo da proposta "${p.titulo}".\n\n${p.solucao}\n\nInvestimento: ${valor}\nPrazo: ${p.prazo}\nPagamento: ${p.pagamento}\nVálida até ${datasProposta(p).vence}.${linkPublico}\n\nPosso tirar alguma dúvida?`;
  const base = tel ? `https://wa.me/${tel.length <= 11 ? "55" + tel : tel}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(msg)}`;
};
