import { supabase } from "./supabase";

export type AvaliacaoSenha = {
  pontuacao: 0 | 1 | 2 | 3 | 4;
  valida: boolean;
  nivel: "Muito fraca" | "Fraca" | "Boa" | "Forte" | "Blindada";
  requisitos: {
    tamanhoMinimo: boolean;
    maiuscula: boolean;
    minuscula: boolean;
    numero: boolean;
    simbolo: boolean;
  };
  mensagemErro: string;
};

export function avaliarForcaSenha(senha: string): AvaliacaoSenha {
  const requisitos = {
    tamanhoMinimo: senha.length >= 8,
    maiuscula: /[A-Z]/.test(senha),
    minuscula: /[a-z]/.test(senha),
    numero: /\d/.test(senha),
    simbolo: /[^A-Za-z0-9]/.test(senha),
  };

  const atendidos = Object.values(requisitos).filter(Boolean).length;
  const pontuacao = Math.min(4, Math.max(0, atendidos - 1)) as 0 | 1 | 2 | 3 | 4;

  const valida =
    requisitos.tamanhoMinimo &&
    requisitos.maiuscula &&
    requisitos.minuscula &&
    requisitos.numero &&
    requisitos.simbolo;

  const nivel: AvaliacaoSenha["nivel"] =
    atendidos <= 1
      ? "Muito fraca"
      : atendidos === 2
        ? "Fraca"
        : atendidos === 3
          ? "Boa"
          : atendidos === 4
            ? "Forte"
            : "Blindada";

  let mensagemErro = "";
  if (!requisitos.tamanhoMinimo) mensagemErro = "A senha deve ter no mínimo 8 caracteres.";
  else if (!requisitos.maiuscula) mensagemErro = "Inclua pelo menos uma letra maiúscula (A-Z).";
  else if (!requisitos.minuscula) mensagemErro = "Inclua pelo menos uma letra minúscula (a-z).";
  else if (!requisitos.numero) mensagemErro = "Inclua pelo menos um número (0-9).";
  else if (!requisitos.simbolo)
    mensagemErro = "Inclua pelo menos um caractere especial (ex.: @, #, $, !, %).";

  return { pontuacao, valida, nivel, requisitos, mensagemErro };
}

/**
 * Consulta k-Anonymity (HaveIBeenPwned): calcula o hash SHA-1 localmente no navegador
 * e envia APENAS os 5 primeiros caracteres do hash. A senha nunca sai do dispositivo.
 */
export async function verificarSenhaVazada(senha: string): Promise<boolean> {
  try {
    if (typeof crypto === "undefined" || !crypto.subtle) return false;
    const bytes = new TextEncoder().encode(senha);
    const digest = await crypto.subtle.digest("SHA-1", bytes);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();

    const prefixo = hex.slice(0, 5);
    const sufixo = hex.slice(5);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const resp = await fetch(`https://api.pwnedpasswords.com/range/${prefixo}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!resp.ok) return false;
    const texto = await resp.text();
    const linhas = texto.split(/\r?\n/);
    for (const linha of linhas) {
      const [hashFinal, qtd] = linha.split(":");
      if (hashFinal?.trim() === sufixo && Number(qtd) > 0) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export async function checarContaEmailVerificada(): Promise<boolean> {
  if (!supabase) return true;
  const { data, error } = await supabase.rpc("conta_email_verificada");
  if (error) return false;
  return Boolean(data);
}

async function extrairJsonFuncao(error: any, data: any): Promise<any> {
  if (data && typeof data === "object") return data;
  if (error?.context && typeof error.context.json === "function") {
    try {
      return await error.context.json();
    } catch {
      // ignora falha de parse
    }
  }
  return null;
}

export async function enviarCodigoVerificacaoEmail(): Promise<{
  ok: boolean;
  erro?: string;
  codigoErro?: string;
}> {
  if (!supabase) return { ok: true };
  const { data, error } = await supabase.functions.invoke("verificacao-email", {
    body: { acao: "enviar" },
  });
  const payload = await extrairJsonFuncao(error, data);
  if (error || !payload?.ok) {
    return {
      ok: false,
      codigoErro: payload?.codigoErro,
      erro:
        payload?.erro ||
        "Não foi possível enviar o código de verificação agora. Tente novamente em instantes.",
    };
  }
  return { ok: true };
}

async function chamarVerificacao(body: Record<string, unknown>): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: false, erro: "Conexão indisponível." };
  const { data, error } = await supabase.functions.invoke("verificacao-email", { body });
  const payload = await extrairJsonFuncao(error, data);
  if (error || !payload?.ok) {
    return { ok: false, erro: payload?.erro || "Não foi possível concluir a operação. Tente novamente." };
  }
  return { ok: true };
}

export function registrarContaSegura(dados: { email: string; senha: string; nome: string }) {
  return chamarVerificacao({ acao: "registrar_conta", ...dados });
}

export function solicitarRecuperacaoSenha(email: string) {
  return chamarVerificacao({ acao: "solicitar_recuperacao", email });
}

export function confirmarRecuperacaoSenha(dados: { email: string; codigo: string; novaSenha: string }) {
  return chamarVerificacao({ acao: "confirmar_recuperacao", ...dados });
}

export function excluirContaDefinitivamente() {
  return chamarVerificacao({ acao: "excluir_conta", confirmacao: "EXCLUIR" });
}

export async function confirmarCodigoVerificacaoEmail(
  codigo: string,
): Promise<{ ok: boolean; erro?: string }> {
  if (!supabase) return { ok: true };
  const { data, error } = await supabase.functions.invoke("verificacao-email", {
    body: { acao: "validar", codigo },
  });
  const payload = await extrairJsonFuncao(error, data);
  if (error || !payload?.ok) {
    return {
      ok: false,
      erro: payload?.erro || "Código inválido ou expirado.",
    };
  }
  return { ok: true };
}
