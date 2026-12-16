import { db, modoNuvem } from "../nucleo";
import { supabase } from "./supabase";
import type { EventoProposta, Proposta } from "./tipos";

const colPropostas = db.colecao<Proposta>("propostas");

export type DadosAceite = {
  nome: string;
  documento?: string;
  email?: string;
  observacao?: string;
};

export type ReciboAceite = {
  status: "aceita";
  aceitaEm: string;
  aceiteNome: string;
  aceiteDocumento: string;
  aceiteEmail: string;
  aceiteObservacao: string;
  aceiteHash: string;
};

async function gerarSha256Local(texto: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(texto);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return "";
}

export async function buscarPropostaPublica(token: string): Promise<Proposta | null> {
  const limpo = token.trim();
  if (limpo.length < 8) return null;

  if (modoNuvem && supabase) {
    const { data, error } = await supabase.rpc("obter_proposta_publica", { p_token: limpo });
    if (error) throw new Error(error.message);
    if (!data) return null;
    return data as Proposta;
  }

  const todas = await colPropostas.listar();
  const encontrada = todas.find((p) => p.publicToken === limpo && p.publicoAtivo);
  if (!encontrada) return null;

  const atualizada = await colPropostas.atualizar(encontrada.id, {
    visualizacoes: (encontrada.visualizacoes ?? 0) + 1,
    ultimaVisualizacaoEm: new Date().toISOString(),
  });
  return atualizada;
}

export async function registrarAceitePublico(
  token: string,
  dados: DadosAceite,
): Promise<ReciboAceite> {
  const limpo = token.trim();
  if (limpo.length < 8) throw new Error("Link de proposta inválido.");
  if (!dados.nome.trim() || dados.nome.trim().length < 2) {
    throw new Error("Informe seu nome completo para registrar o aceite.");
  }

  if (modoNuvem && supabase) {
    const { data, error } = await supabase.rpc("registrar_aceite_proposta", {
      p_token: limpo,
      p_nome: dados.nome.trim(),
      p_documento: dados.documento?.trim() || "",
      p_email: dados.email?.trim() || "",
      p_observacao: dados.observacao?.trim() || "",
    });
    if (error) throw new Error(error.message);
    return data as ReciboAceite;
  }

  const todas = await colPropostas.listar();
  const encontrada = todas.find(
    (p) => p.publicToken === limpo && p.publicoAtivo && p.status !== "recusada",
  );
  if (!encontrada) throw new Error("Proposta não encontrada ou indisponível para aceite.");

  const aceitaEm = encontrada.aceitaEm || new Date().toISOString();
  const aceiteHash =
    encontrada.aceiteHash ||
    (await gerarSha256Local(
      `${encontrada.id}|${encontrada.codigo || ""}|${encontrada.titulo}|${dados.nome.trim()}|${aceitaEm}`,
    ));

  await colPropostas.atualizar(encontrada.id, {
    status: "aceita",
    aceitaEm,
    aceiteNome: dados.nome.trim(),
    aceiteDocumento: dados.documento?.trim() || "",
    aceiteEmail: dados.email?.trim() || "",
    aceiteObservacao: dados.observacao?.trim() || "",
    aceiteHash,
  });

  return {
    status: "aceita",
    aceitaEm,
    aceiteNome: dados.nome.trim(),
    aceiteDocumento: dados.documento?.trim() || "",
    aceiteEmail: dados.email?.trim() || "",
    aceiteObservacao: dados.observacao?.trim() || "",
    aceiteHash,
  };
}

export async function enviarTelemetriaLeitura(
  token: string,
  dados: {
    secoes: Record<string, number>;
    scrollPct: number;
    dispositivo: string;
    sessaoId: string;
  },
): Promise<void> {
  if (!modoNuvem || !supabase) return;
  try {
    await supabase.rpc("registrar_telemetria_proposta", {
      p_token: token.trim(),
      p_secoes: dados.secoes,
      p_dispositivo: dados.dispositivo,
      p_scroll_pct: Math.round(dados.scrollPct),
      p_sessao_id: dados.sessaoId,
    });
  } catch {
    // Telemetria nunca interrompe a leitura do cliente
  }
}

export async function listarTelemetriaPropostas(
  propostaIds: string[],
): Promise<EventoProposta[]> {
  if (!modoNuvem || !supabase || propostaIds.length === 0) return [];
  const { data, error } = await supabase
    .from("proposta_eventos")
    .select("id, proposta_id, tipo, descricao, metadata, criado_em")
    .in("proposta_id", propostaIds.slice(0, 100))
    .eq("tipo", "telemetria_leitura")
    .order("criado_em", { ascending: false })
    .limit(60);

  if (error || !data) return [];
  return data.map((row: any) => ({
    id: row.id,
    propostaId: row.proposta_id,
    tipo: row.tipo,
    descricao: row.descricao,
    metadata: row.metadata ?? {},
    criado_em: row.criado_em,
  }));
}

export async function listarEventosProposta(propostaId: string): Promise<EventoProposta[]> {
  if (!modoNuvem || !supabase) return [];
  const { data, error } = await supabase
    .from("proposta_eventos")
    .select("id, proposta_id, tipo, descricao, metadata, criado_em")
    .eq("proposta_id", propostaId)
    .order("criado_em", { ascending: false })
    .limit(40);

  if (error || !data) return [];
  return data.map((row: any) => ({
    id: row.id,
    propostaId: row.proposta_id,
    tipo: row.tipo,
    descricao: row.descricao,
    metadata: row.metadata ?? {},
    criado_em: row.criado_em,
  }));
}
