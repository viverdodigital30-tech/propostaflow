import { modoNuvem } from "../nucleo";
import { supabase } from "./supabase";
import { nomeDoSegmento } from "./empresas";
import type { Empresa } from "./tipos";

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
};

function limparFrase(texto: string): string {
  return texto.trim().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
}

function redigirLocal(pedido: PedidoRedacao): ResultadoRedacao {
  const empresaNome = pedido.empresa.nome || "Nossa equipe";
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
      apresentacao: `${empresaNome} atua com foco em ${segmento} e entregas objetivas. Esta proposta apresenta o escopo, o investimento e o cronograma preparados para ${destino}.`,
      problema: `O cenário atual envolve ${briefing}, o que reduz a velocidade de execução e dificulta alcançar a meta de ${objetivo}.`,
      solucao: `Vamos executar um plano direto voltado a ${objetivo}, com entregas claras, pontos de validação definidos e acompanhamento contínuo pela equipe da ${empresaNome}.`,
    };
  }

  if (pedido.tom === "consultivo") {
    return {
      fonte: "assistente-local",
      apresentacao: `A partir da nossa conversa com ${destino}, a ${empresaNome} desenhou esta proposta combinando experiência em ${segmento} com um plano prático adaptado ao momento do negócio.`,
      problema: `Identificamos que a principal prioridade hoje está ligada a ${briefing}. Sem uma estrutura dedicada, o time perde tempo operacional e adia o avanço em direção a ${objetivo}.`,
      solucao: `Nossa proposta organiza a jornada em etapas claras: alinhamento inicial, execução assistida e acompanhamento periódico de indicadores, garantindo segurança para ${destino} conquistar ${objetivo}.`,
    };
  }

  return {
    fonte: "assistente-local",
    apresentacao: `A ${empresaNome} apresenta esta proposta comercial estruturada especialmente para ${destino}, reunindo metodologia consolidada em ${segmento}, previsibilidade de escopo e compromisso com resultado.`,
    problema: `Atualmente, ${destino} enfrenta o desafio relacionado a ${briefing}, impactando eficiência operacional e a capacidade de escalar com foco em ${objetivo}.`,
    solucao: `Propomos uma atuação estruturada de ponta a ponta, conduzida pela equipe da ${empresaNome}, com marcos de aprovação claros, comunicação executiva e entregas desenhadas para viabilizar ${objetivo}.`,
  };
}

export async function gerarTextosProposta(pedido: PedidoRedacao): Promise<ResultadoRedacao> {
  if (modoNuvem && supabase) {
    try {
      const { data, error } = await supabase.functions.invoke("redigir-proposta", {
        body: {
          empresaNome: pedido.empresa.nome,
          empresaSlogan: pedido.empresa.slogan,
          segmento: nomeDoSegmento(pedido.empresa.segmento),
          clienteNome: pedido.clienteNome,
          clienteEmpresa: pedido.clienteEmpresa,
          briefing: pedido.briefing,
          objetivo: pedido.objetivo,
          tom: pedido.tom,
        },
      });
      if (!error && data?.apresentacao && data?.problema && data?.solucao) {
        return {
          apresentacao: String(data.apresentacao),
          problema: String(data.problema),
          solucao: String(data.solucao),
          fonte: data.fonte === "ia-nuvem" ? "ia-nuvem" : "assistente-local",
        };
      }
    } catch {
      // Fallback silencioso para o assistente estruturado local
    }
  }

  return redigirLocal(pedido);
}
