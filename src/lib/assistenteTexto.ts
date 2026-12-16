import { modoNuvem } from "../nucleo";
import { supabase } from "./supabase";
import { nomeDoSegmento } from "./empresas";
import type { ArtigoMarca, Empresa } from "./tipos";

export type TomVoz = "executivo" | "consultivo" | "direto";

export type PedidoRedacao = {
  empresa: Empresa;
  clienteNome: string;
  clienteEmpresa: string;
  briefing: string;
  objetivo: string;
  tom: TomVoz;
};

export type ResultadoRedacao = {
  apresentacao: string;
  problema: string;
  solucao: string;
  fonte: "ia-nuvem" | "assistente-local";
  usoMes?: number;
  limiteMes?: number;
};

function limparFrase(texto: string): string {
  return texto.trim().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
}

function codigoArtigo(artigo?: ArtigoMarca): "a" | "o" | "sem" {
  if (artigo === "feminino") return "a";
  if (artigo === "masculino") return "o";
  return "sem";
}

function comArtigo(nome: string, artigo?: ArtigoMarca, maiusculo = false): string {
  if (artigo === "feminino") return `${maiusculo ? "A " : "a "}${nome}`;
  if (artigo === "masculino") return `${maiusculo ? "O " : "o "}${nome}`;
  return nome;
}

function preposicaoDe(nome: string, artigo?: ArtigoMarca): string {
  if (artigo === "feminino") return `da ${nome}`;
  if (artigo === "masculino") return `do ${nome}`;
  return `de ${nome}`;
}

function redigirLocal(pedido: PedidoRedacao): ResultadoRedacao {
  const empresaNome = pedido.empresa.nome || "Nossa equipe";
  const artigo = pedido.empresa.artigoMarca;
  const marcaInicio = comArtigo(empresaNome, artigo, true);
  const marcaMeio = comArtigo(empresaNome, artigo, false);
  const deMarca = preposicaoDe(empresaNome, artigo);
  const segmento = nomeDoSegmento(pedido.empresa.segmento).toLowerCase();
  const destino = pedido.clienteEmpresa.trim()
    ? `a ${pedido.clienteEmpresa.trim()}`
    : pedido.clienteNome.trim()
      ? pedido.clienteNome.trim()
      : "sua empresa";
  const briefing = limparFrase(pedido.briefing) || "estruturar a entrega com previsibilidade e padrão profissional";
  const objetivo = limparFrase(pedido.objetivo) || "gerar resultados consistentes e previsíveis";

  if (pedido.tom === "direto") {
    return {
      fonte: "assistente-local",
      apresentacao: `${marcaInicio} atua com foco em ${segmento} e entregas objetivas. Esta proposta apresenta o escopo, o investimento e o cronograma preparados para ${destino}.`,
      problema: `O cenário atual envolve ${briefing}, o que reduz a velocidade de execução e dificulta alcançar a meta de ${objetivo}.`,
      solucao: `Vamos executar um plano direto voltado a ${objetivo}, com entregas claras, pontos de validação definidos e acompanhamento contínuo pela equipe ${deMarca}.`,
    };
  }

  if (pedido.tom === "consultivo") {
    return {
      fonte: "assistente-local",
      apresentacao: `A partir da nossa conversa com ${destino}, ${marcaMeio} desenhou esta proposta combinando experiência em ${segmento} com um plano prático adaptado ao momento do negócio.`,
      problema: `Identificamos que a principal prioridade hoje está ligada a ${briefing}. Sem uma estrutura dedicada, o time perde tempo operacional e adia o avanço em direção a ${objetivo}.`,
      solucao: `Nossa proposta organiza a jornada em etapas claras: alinhamento inicial, execução assistida e acompanhamento periódico de indicadores, garantindo segurança para ${destino} conquistar ${objetivo}.`,
    };
  }

  return {
    fonte: "assistente-local",
    apresentacao: `${marcaInicio} apresenta esta proposta comercial estruturada especialmente para ${destino}, reunindo metodologia consolidada em ${segmento}, previsibilidade de escopo e compromisso com resultado.`,
    problema: `Atualmente, ${destino} enfrenta o desafio relacionado a ${briefing}, impactando eficiência operacional e a capacidade de escalar com foco em ${objetivo}.`,
    solucao: `Propomos uma atuação estruturada de ponta a ponta, conduzida pela equipe ${deMarca}, com marcos de aprovação claros, comunicação executiva e entregas desenhadas para viabilizar ${objetivo}.`,
  };
}

async function extrairErroFuncao(error: any, data: any): Promise<{ codigoErro?: string; erro?: string }> {
  if (data && typeof data === "object" && (data.error || data.erro)) {
    return { codigoErro: data.codigoErro, erro: String(data.error || data.erro) };
  }
  if (error?.context && typeof error.context.json === "function") {
    try {
      const json = await error.context.json();
      if (json?.error || json?.erro) {
        return { codigoErro: json.codigoErro, erro: String(json.error || json.erro) };
      }
    } catch {
      // ignora
    }
  }
  return {};
}

export async function gerarTextosProposta(pedido: PedidoRedacao): Promise<ResultadoRedacao> {
  if (modoNuvem && supabase) {
    const { data, error } = await supabase.functions.invoke("redigir-proposta", {
      body: {
        modo: "proposta",
        empresaId: pedido.empresa.id,
        empresaNome: pedido.empresa.nome,
        artigoMarca: codigoArtigo(pedido.empresa.artigoMarca),
        empresaSlogan: pedido.empresa.slogan,
        segmento: nomeDoSegmento(pedido.empresa.segmento),
        clienteNome: pedido.clienteNome,
        clienteEmpresa: pedido.clienteEmpresa,
        briefing: pedido.briefing,
        objetivo: pedido.objetivo,
        tom: pedido.tom,
      },
    });
    if (error || data?.ok === false) {
      const det = await extrairErroFuncao(error, data);
      if (det.codigoErro === "COTA_IA_ATINGIDA") {
        throw new Error(det.erro || "Limite mensal de gerações com IA atingido no seu plano.");
      }
    } else if (data?.apresentacao && data?.problema && data?.solucao) {
      return {
        apresentacao: String(data.apresentacao),
        problema: String(data.problema),
        solucao: String(data.solucao),
        fonte: data.fonte === "ia-nuvem" ? "ia-nuvem" : "assistente-local",
        usoMes: typeof data.usoMes === "number" ? data.usoMes : undefined,
        limiteMes: typeof data.limiteMes === "number" ? data.limiteMes : undefined,
      };
    }
  }

  return redigirLocal(pedido);
}

export async function gerarDiagnosticoFunilIa(params: {
  empresaId: string;
  empresaNome: string;
  resumoMetricas: string;
}): Promise<{ insights: string[] | null; usoMes?: number; limiteMes?: number }> {
  if (!modoNuvem || !supabase) return { insights: null };

  const { data, error } = await supabase.functions.invoke("redigir-proposta", {
    body: {
      modo: "diagnostico_funil",
      empresaId: params.empresaId,
      empresaNome: params.empresaNome,
      resumoMetricas: params.resumoMetricas,
    },
  });

  if (error || data?.ok === false) {
    const det = await extrairErroFuncao(error, data);
    if (det.codigoErro === "COTA_IA_ATINGIDA") {
      throw new Error(det.erro || "Limite mensal de gerações com IA atingido no seu plano.");
    }
    return { insights: null };
  }

  return {
    insights: Array.isArray(data?.insights) ? data.insights.map(String) : null,
    usoMes: typeof data?.usoMes === "number" ? data.usoMes : undefined,
    limiteMes: typeof data?.limiteMes === "number" ? data.limiteMes : undefined,
  };
}
