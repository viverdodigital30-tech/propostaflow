import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResp(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function gerarCodigo6DigitosCriptografico(): string {
  const limiteSemVies = 4294000000;
  const buf = new Uint32Array(1);
  while (true) {
    crypto.getRandomValues(buf);
    if (buf[0] < limiteSemVies) {
      const n = (buf[0] % 900000) + 100000;
      return String(n);
    }
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function validarPoliticaSenha(senha: string): string | null {
  if (senha.length < 8) return "A senha deve ter no mínimo 8 caracteres.";
  if (!/[A-Z]/.test(senha)) return "Inclua pelo menos uma letra maiúscula (A-Z).";
  if (!/[a-z]/.test(senha)) return "Inclua pelo menos uma letra minúscula (a-z).";
  if (!/\d/.test(senha)) return "Inclua pelo menos um número (0-9).";
  if (!/[^A-Za-z0-9]/.test(senha)) {
    return "Inclua pelo menos um caractere especial (ex.: @, #, $, !, %).";
  }
  return null;
}

async function dispararResend(
  apiKey: string,
  from: string,
  to: string,
  subject: string,
  html: string,
  text: string,
) {
  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });
}

async function enviarEmailComFallback(
  resendApiKey: string,
  destino: string,
  assunto: string,
  html: string,
  textoPuro: string,
) {
  const remetentePrincipal =
    Deno.env.get("RESEND_FROM_EMAIL")?.trim() ||
    "PropostaFlow <nao-responda@propostasflow.com.br>";

  let resendResp = await dispararResend(
    resendApiKey,
    remetentePrincipal,
    destino,
    assunto,
    html,
    textoPuro,
  );

  if (!resendResp.ok && !Deno.env.get("RESEND_FROM_EMAIL")) {
    const errTentativa = await resendResp.clone().json().catch(() => ({}));
    const msgTentativa = String(errTentativa?.message || "");
    if (msgTentativa.toLowerCase().includes("not verified")) {
      resendResp = await dispararResend(
        resendApiKey,
        "PropostaFlow <onboarding@resend.dev>",
        destino,
        assunto,
        html,
        textoPuro,
      );
    }
  }

  return resendResp;
}

function montarTemplateCodigoHtml(params: {
  titulo: string;
  saudacaoNome: string;
  descricao: string;
  codigo: string;
  avisoRodape: string;
}): string {
  return `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f5f7; padding: 32px 16px;">
      <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
        <div style="background-color: #0A1124; padding: 20px 28px;">
          <span style="color: #ffffff; font-size: 18px; font-weight: 700; letter-spacing: -0.02em;">Proposta<span style="color: #38BDF8;">Flow</span></span>
        </div>
        <div style="padding: 28px; color: #09090b;">
          <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 700;">${params.titulo}</h1>
          <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #52525b;">
            Olá, <strong>${params.saudacaoNome}</strong>. ${params.descricao}
          </p>
          <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 18px; text-align: center; margin: 0 0 20px;">
            <span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #0A1124;">${params.codigo}</span>
          </div>
          <p style="margin: 0 0 8px; font-size: 12px; color: #71717a;">
            • Este código expira em <strong>10 minutos</strong> e é de uso único.
          </p>
          <p style="margin: 0; font-size: 12px; color: #71717a;">
            • ${params.avisoRodape}
          </p>
        </div>
      </div>
    </div>
  `;
}

async function tentarCancelarAssinaturaSyncPay(subscriptionToken?: string | null) {
  const tokenAssinatura = String(subscriptionToken || "").trim();
  const clientId = Deno.env.get("SYNCPAY_CLIENT_ID")?.trim();
  const clientSecret = Deno.env.get("SYNCPAY_CLIENT_SECRET")?.trim();
  if (!tokenAssinatura || !clientId || !clientSecret) return;

  try {
    const authResp = await fetch("https://api.syncpayments.com.br/api/partner/v1/auth-token", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret }),
    });
    if (!authResp.ok) return;
    const authJson = await authResp.json().catch(() => ({}));
    const accessToken = authJson?.access_token;
    if (!accessToken) return;

    await fetch(
      `https://api.syncpayments.com.br/api/partner/v1/subscriptions/${encodeURIComponent(tokenAssinatura)}/cancel`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      },
    );
  } catch {
    // Melhor esforço para não impedir o direito de exclusão LGPD
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const body = await req.json().catch(() => ({}));
    const acao = String(body.acao || "enviar").trim();

    // 1. Fluxos pré-autenticação: cadastro blindado sem limite de 2/hora do mailer padrão e recuperação OTP
    if (acao === "registrar_conta") {
      const email = String(body.email || "").trim().toLowerCase();
      const senha = String(body.senha || "");
      const nome = String(body.nome || "").trim().slice(0, 120);

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResp({ ok: false, erro: "Informe um endereço de e-mail válido." }, 400);
      }

      const erroSenha = validarPoliticaSenha(senha);
      if (erroSenha) {
        return jsonResp({ ok: false, erro: erroSenha }, 400);
      }

      const { data: criado, error: createErr } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: senha,
        email_confirm: true,
        user_metadata: { nome },
      });

      if (createErr) {
        const msg = String(createErr.message || "").toLowerCase();
        if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
          return jsonResp(
            {
              ok: false,
              codigoErro: "EMAIL_JA_CADASTRADO",
              erro: "Já existe uma conta cadastrada com este e-mail. Faça login ou recupere sua senha.",
            },
            409,
          );
        }
        return jsonResp(
          { ok: false, erro: "Não foi possível criar sua conta agora. Tente novamente." },
          400,
        );
      }

      return jsonResp({
        ok: true,
        userId: criado.user?.id,
        email,
      });
    }

    if (acao === "solicitar_recuperacao") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResp({ ok: false, erro: "Informe um endereço de e-mail válido." }, 400);
      }

      const resendApiKey = Deno.env.get("RESEND_API_KEY")?.trim();
      if (!resendApiKey) {
        return jsonResp(
          {
            ok: false,
            codigoErro: "RESEND_NAO_CONFIGURADO",
            erro: "O serviço de envio de e-mail não está configurado no momento.",
          },
          503,
        );
      }

      const codigo = gerarCodigo6DigitosCriptografico();
      const { data: emissao, error: emitErr } = await supabaseAdmin.rpc(
        "emitir_codigo_recuperacao_senha",
        {
          p_email: email,
          p_codigo: codigo,
        },
      );

      if (emitErr || !emissao?.ok) {
        return jsonResp(
          {
            ok: false,
            erro: emissao?.erro || "Aguarde alguns segundos antes de solicitar outro código.",
          },
          429,
        );
      }

      // Resposta neutra caso o e-mail não exista para impedir enumeração de contas
      if (!emissao.encontrado) {
        return jsonResp({ ok: true });
      }

      const nomeUsuario = escapeHtml(String(emissao.nome || email.split("@")[0]));
      const assunto = `${codigo} é seu código para redefinir a senha no PropostaFlow`;
      const textoPuro = `Olá, ${nomeUsuario}. Seu código para redefinir a senha no PropostaFlow é: ${codigo}. Válido por 10 minutos.`;
      const html = montarTemplateCodigoHtml({
        titulo: "Redefinição de senha",
        saudacaoNome: nomeUsuario,
        descricao:
          "Utilize o código de 6 dígitos abaixo para cadastrar uma nova senha na sua conta PropostaFlow:",
        codigo,
        avisoRodape:
          "Enviado oficialmente por <strong>propostasflow.com.br</strong>. Se você não solicitou a troca de senha, ignore este e-mail.",
      });

      const resendResp = await enviarEmailComFallback(
        resendApiKey,
        email,
        assunto,
        html,
        textoPuro,
      );

      if (!resendResp.ok) {
        return jsonResp(
          { ok: false, erro: "Não foi possível disparar o e-mail de recuperação agora." },
          502,
        );
      }

      return jsonResp({ ok: true });
    }

    if (acao === "confirmar_recuperacao") {
      const email = String(body.email || "").trim().toLowerCase();
      const codigo = String(body.codigo || "").replace(/\D/g, "");
      const novaSenha = String(body.novaSenha || "");

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonResp({ ok: false, erro: "Informe um endereço de e-mail válido." }, 400);
      }
      if (codigo.length !== 6) {
        return jsonResp({ ok: false, erro: "Informe os 6 dígitos numéricos do código." }, 400);
      }
      const erroSenha = validarPoliticaSenha(novaSenha);
      if (erroSenha) {
        return jsonResp({ ok: false, erro: erroSenha }, 400);
      }

      const { data: validacao, error: rpcErr } = await supabaseAdmin.rpc(
        "validar_codigo_recuperacao_senha",
        { p_email: email, p_codigo: codigo },
      );

      if (rpcErr || !validacao?.ok || !validacao?.user_id) {
        return jsonResp(
          { ok: false, erro: validacao?.erro || "Código inválido ou expirado." },
          400,
        );
      }

      const { error: updErr } = await supabaseAdmin.auth.admin.updateUserById(
        String(validacao.user_id),
        {
          password: novaSenha,
          email_confirm: true,
        },
      );

      if (updErr) {
        return jsonResp(
          { ok: false, erro: "Não foi possível atualizar sua senha agora. Tente novamente." },
          500,
        );
      }

      return jsonResp({ ok: true });
    }

    // 2. Fluxos autenticados por JWT (enviar código OTP, validar código OTP e exclusão LGPD)
    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!jwt) {
      return jsonResp({ ok: false, erro: "Sessão ausente. Faça login novamente." }, 401);
    }

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(jwt);
    if (userErr || !userData?.user?.id || !userData?.user?.email) {
      return jsonResp({ ok: false, erro: "Sessão inválida ou expirada." }, 401);
    }

    const user = userData.user;

    if (acao === "excluir_conta") {
      const confirmacao = String(body.confirmacao || "").trim();
      if (confirmacao !== "EXCLUIR") {
        return jsonResp(
          { ok: false, erro: "Digite EXCLUIR para confirmar o encerramento definitivo." },
          400,
        );
      }

      const { data: assinatura } = await supabaseAdmin
        .from("assinaturas_conta")
        .select("syncpay_subscription_token")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (assinatura?.syncpay_subscription_token) {
        await tentarCancelarAssinaturaSyncPay(assinatura.syncpay_subscription_token);
      }

      try {
        const { data: objetos } = await supabaseAdmin.storage.from("logos").list(user.id, {
          limit: 200,
        });
        if (objetos && objetos.length > 0) {
          const caminhos = objetos.map((o) => `${user.id}/${o.name}`);
          await supabaseAdmin.storage.from("logos").remove(caminhos);
        }
      } catch {
        // Ignora caso não haja arquivos no bucket
      }

      await supabaseAdmin.from("proposta_eventos").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("logs_atividade").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("membros_equipe").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("propostas").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("modelos").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("servicos").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("clientes").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("empresas").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("perfis_conta").delete().eq("owner_id", user.id);
      await supabaseAdmin.from("assinaturas_conta").delete().eq("owner_id", user.id);

      const { error: delErr } = await supabaseAdmin.auth.admin.deleteUser(user.id);
      if (delErr) {
        return jsonResp(
          { ok: false, erro: "Não foi possível concluir a exclusão definitiva da conta." },
          500,
        );
      }

      return jsonResp({ ok: true });
    }

    if (acao === "validar") {
      const codigo = String(body.codigo || "").replace(/\D/g, "");
      if (codigo.length !== 6) {
        return jsonResp({ ok: false, erro: "Informe os 6 dígitos numéricos do código." }, 400);
      }

      const { data: resultado, error: rpcErr } = await supabaseAdmin.rpc(
        "validar_codigo_verificacao_interno",
        { p_user_id: user.id, p_codigo: codigo },
      );

      if (rpcErr) {
        return jsonResp({ ok: false, erro: "Não foi possível validar o código agora." }, 500);
      }

      return jsonResp(resultado ?? { ok: false }, resultado?.ok ? 200 : 400);
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY")?.trim();
    if (!resendApiKey) {
      return jsonResp(
        {
          ok: false,
          codigoErro: "RESEND_NAO_CONFIGURADO",
          erro: "O serviço de envio de e-mail (RESEND_API_KEY) ainda não foi configurado nas Secrets do Supabase.",
        },
        503,
      );
    }

    const codigo = gerarCodigo6DigitosCriptografico();
    const { data: emissao, error: emitErr } = await supabaseAdmin.rpc(
      "emitir_codigo_verificacao_interno",
      {
        p_user_id: user.id,
        p_email: user.email,
        p_codigo: codigo,
      },
    );

    if (emitErr || !emissao?.ok) {
      return jsonResp(
        {
          ok: false,
          erro: emissao?.erro || "Aguarde alguns segundos antes de pedir outro código.",
        },
        429,
      );
    }

    const nomeUsuario = escapeHtml(String(user.user_metadata?.nome || user.email.split("@")[0]));
    const assunto = `${codigo} é seu código de verificação PropostaFlow`;
    const textoPuro = `Olá, ${nomeUsuario}. Seu código de verificação PropostaFlow é: ${codigo}. Válido por 10 minutos.`;
    const html = montarTemplateCodigoHtml({
      titulo: "Confirme seu e-mail de acesso",
      saudacaoNome: nomeUsuario,
      descricao:
        "Utilize o código de segurança abaixo para validar sua identidade e liberar sua conta no PropostaFlow:",
      codigo,
      avisoRodape:
        "Enviado oficialmente por <strong>propostasflow.com.br</strong>. Se você não solicitou este cadastro, ignore esta mensagem.",
    });

    const resendResp = await enviarEmailComFallback(
      resendApiKey,
      user.email,
      assunto,
      html,
      textoPuro,
    );

    if (!resendResp.ok) {
      const errJson = await resendResp.json().catch(() => ({}));
      const detalhe = String(errJson?.message || "");
      const msgAmigavel =
        detalhe.includes("testing emails") || detalhe.includes("verify a domain")
          ? "Conclua a verificação DNS do domínio propostasflow.com.br em resend.com/domains para disparar códigos para qualquer e-mail."
          : detalhe || "Falha ao enviar o e-mail pelo Resend.";
      return jsonResp({ ok: false, erro: msgAmigavel }, 502);
    }

    return jsonResp({
      ok: true,
      emailDestino: user.email,
    });
  } catch (err) {
    return jsonResp(
      {
        ok: false,
        erro: err instanceof Error ? err.message : "Erro interno na verificação de segurança.",
      },
      500,
    );
  }
});
