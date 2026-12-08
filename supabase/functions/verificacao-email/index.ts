import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!jwt) {
      return new Response(
        JSON.stringify({ ok: false, erro: "Sessão ausente. Faça login novamente." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(jwt);
    if (userErr || !userData?.user?.id || !userData?.user?.email) {
      return new Response(
        JSON.stringify({ ok: false, erro: "Sessão inválida ou expirada." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const user = userData.user;
    const body = await req.json().catch(() => ({}));
    const acao = String(body.acao || "enviar").trim();

    if (acao === "validar") {
      const codigo = String(body.codigo || "").replace(/\D/g, "");
      if (codigo.length !== 6) {
        return new Response(
          JSON.stringify({ ok: false, erro: "Informe os 6 dígitos numéricos do código." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      const { data: resultado, error: rpcErr } = await supabaseAdmin.rpc(
        "validar_codigo_verificacao_interno",
        { p_user_id: user.id, p_codigo: codigo },
      );

      if (rpcErr) {
        return new Response(
          JSON.stringify({ ok: false, erro: "Não foi possível validar o código agora." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      return new Response(JSON.stringify(resultado), {
        status: resultado?.ok ? 200 : 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY")?.trim();
    if (!resendApiKey) {
      return new Response(
        JSON.stringify({
          ok: false,
          codigoErro: "RESEND_NAO_CONFIGURADO",
          erro: "O serviço de envio de e-mail (RESEND_API_KEY) ainda não foi configurado nas Secrets do Supabase.",
        }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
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
      return new Response(
        JSON.stringify({
          ok: false,
          erro: emissao?.erro || "Aguarde alguns segundos antes de pedir outro código.",
        }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const remetentePrincipal =
      Deno.env.get("RESEND_FROM_EMAIL")?.trim() ||
      "PropostaFlow <nao-responda@propostasflow.com.br>";
    const nomeUsuario = escapeHtml(String(user.user_metadata?.nome || user.email.split("@")[0]));
    const assunto = `${codigo} é seu código de verificação PropostaFlow`;
    const textoPuro = `Olá, ${nomeUsuario}. Seu código de verificação PropostaFlow é: ${codigo}. Válido por 10 minutos.`;

    const html = `
      <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f5f7; padding: 32px 16px;">
        <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
          <div style="background-color: #0A1124; padding: 20px 28px;">
            <span style="color: #ffffff; font-size: 18px; font-weight: 700; letter-spacing: -0.02em;">Proposta<span style="color: #38BDF8;">Flow</span></span>
          </div>
          <div style="padding: 28px; color: #09090b;">
            <h1 style="margin: 0 0 10px; font-size: 20px; font-weight: 700;">Confirme seu e-mail de acesso</h1>
            <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #52525b;">
              Olá, <strong>${nomeUsuario}</strong>. Utilize o código de segurança abaixo para validar sua identidade e liberar sua conta no PropostaFlow:
            </p>
            <div style="background-color: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 18px; text-align: center; margin: 0 0 20px;">
              <span style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #0A1124;">${codigo}</span>
            </div>
            <p style="margin: 0 0 8px; font-size: 12px; color: #71717a;">
              • Este código expira em <strong>10 minutos</strong> e é de uso único.
            </p>
            <p style="margin: 0; font-size: 12px; color: #71717a;">
              • Enviado oficialmente por <strong>propostasflow.com.br</strong>. Se você não solicitou este cadastro, ignore esta mensagem.
            </p>
          </div>
        </div>
      </div>
    `;

    let resendResp = await dispararResend(
      resendApiKey,
      remetentePrincipal,
      user.email,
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
          user.email,
          assunto,
          html,
          textoPuro,
        );
      }
    }

    if (!resendResp.ok) {
      const errJson = await resendResp.json().catch(() => ({}));
      const detalhe = String(errJson?.message || "");
      const msgAmigavel =
        detalhe.includes("testing emails") || detalhe.includes("verify a domain")
          ? "Conclua a verificação DNS do domínio propostasflow.com.br em resend.com/domains para disparar códigos para qualquer e-mail."
          : detalhe || "Falha ao enviar o e-mail pelo Resend.";
      return new Response(
        JSON.stringify({ ok: false, erro: msgAmigavel }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        emailDestino: user.email,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        erro: err instanceof Error ? err.message : "Erro interno na verificação de segurança.",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
