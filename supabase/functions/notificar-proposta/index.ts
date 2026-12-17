import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function escapeHtml(s: string): string {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatarBrl(valor: number): string {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function calcularTotalProposta(itens: any[], desconto: number): number {
  const lista = Array.isArray(itens) ? itens : [];
  const sub = lista.reduce(
    (acc, item) => acc + Number(item?.qtd || 0) * Number(item?.preco || 0),
    0,
  );
  const fator = 1 - Math.min(Math.max(Number(desconto || 0), 0), 100) / 100;
  return sub * fator;
}

async function enviarEmailResend(
  apiKey: string,
  to: string,
  subject: string,
  html: string,
  text: string,
): Promise<boolean> {
  const remetente =
    Deno.env.get("RESEND_FROM_EMAIL")?.trim() ||
    "PropostaFlow <nao-responda@propostasflow.com.br>";

  let resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: remetente, to: [to], subject, html, text }),
  });

  if (!resp.ok && !Deno.env.get("RESEND_FROM_EMAIL")) {
    const err = await resp.clone().json().catch(() => ({}));
    if (String(err?.message || "").toLowerCase().includes("not verified")) {
      resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "PropostaFlow <onboarding@resend.dev>",
          to: [to],
          subject,
          html,
          text,
        }),
      });
    }
  }

  return resp.ok;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY")?.trim();
    if (!resendApiKey) {
      return new Response(
        JSON.stringify({ ok: false, ignorado: "RESEND_API_KEY ausente" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const body = await req.json().catch(() => ({}));
    const evento = String(body.evento || "").trim();

    // 1. CONVITE DE EQUIPE (Exige sessão autenticada do proprietário)
    if (evento === "convite_equipe") {
      const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
      if (!jwt) {
        return new Response(JSON.stringify({ ok: false, erro: "Não autorizado." }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: authData } = await supabaseAdmin.auth.getUser(jwt);
      const user = authData?.user;
      if (!user) {
        return new Response(JSON.stringify({ ok: false, erro: "Sessão inválida." }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const membroId = String(body.membroId || "").trim();
      const { data: membro } = await supabaseAdmin
        .from("membros_equipe")
        .select("id, nome, email, papel, empresa_id, owner_id")
        .eq("id", membroId)
        .eq("owner_id", user.id)
        .maybeSingle();

      if (!membro?.email) {
        return new Response(JSON.stringify({ ok: false, erro: "Convite não encontrado." }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: emp } = await supabaseAdmin
        .from("empresas")
        .select("nome")
        .eq("id", membro.empresa_id)
        .maybeSingle();

      const nomeEmpresa = escapeHtml(emp?.nome || "sua equipe");
      const nomeConvidado = escapeHtml(membro.nome || membro.email.split("@")[0]);
      const papel = escapeHtml(membro.papel || "vendedor");

      const html = `
        <div style="font-family: Inter, -apple-system, sans-serif; background-color: #f4f5f7; padding: 32px 16px;">
          <div style="max-width: 500px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
            <div style="background: #0A1124; padding: 20px 28px;">
              <span style="color: #ffffff; font-size: 18px; font-weight: 700;">Proposta<span style="color: #38BDF8;">Flow</span></span>
            </div>
            <div style="padding: 28px; color: #09090b;">
              <h1 style="margin: 0 0 12px; font-size: 20px;">Convite para integrar ${nomeEmpresa}</h1>
              <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #52525b;">
                Olá, <strong>${nomeConvidado}</strong>. Você foi convidado(a) para atuar com o perfil <strong>${papel}</strong> na área de trabalho de <strong>${nomeEmpresa}</strong> no PropostaFlow.
              </p>
              <a href="https://propostasflow.com.br/app" style="display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 999px;">
                Acessar PropostaFlow
              </a>
            </div>
          </div>
        </div>
      `;

      const ok = await enviarEmailResend(
        resendApiKey,
        membro.email,
        `Convite para a equipe ${emp?.nome || "PropostaFlow"}`,
        html,
        `Olá ${membro.nome}. Você foi convidado para ${emp?.nome || "PropostaFlow"} (${membro.papel}). Acesse https://propostasflow.com.br/app`,
      );

      return new Response(JSON.stringify({ ok }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. EVENTOS DE LINK PÚBLICO ("visualizada" | "aceita" | "pedido_ajuste" | "obter_assinatura")
    const token = String(body.token || "").trim();
    if (
      token.length < 12 ||
      !["visualizada", "aceita", "pedido_ajuste", "obter_assinatura"].includes(evento)
    ) {
      return new Response(JSON.stringify({ ok: false, erro: "Parâmetros inválidos." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: proposta } = await supabaseAdmin
      .from("propostas")
      .select("*")
      .eq("public_token", token)
      .eq("publico_ativo", true)
      .maybeSingle();

    if (!proposta?.owner_id) {
      return new Response(JSON.stringify({ ok: false, erro: "Proposta não localizada." }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (evento === "obter_assinatura") {
      const { data: evAssin } = await supabaseAdmin
        .from("proposta_eventos")
        .select("metadata")
        .eq("proposta_id", proposta.id)
        .eq("tipo", "assinatura_visual")
        .order("criado_em", { ascending: false })
        .limit(1)
        .maybeSingle();

      const imagem =
        typeof evAssin?.metadata?.imagem === "string" ? evAssin.metadata.imagem : "";
      return new Response(JSON.stringify({ ok: true, assinaturaImagem: imagem }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: ownerRes } = await supabaseAdmin.auth.admin.getUserById(proposta.owner_id);
    const ownerEmail = ownerRes?.user?.email;
    if (!ownerEmail) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: perfil } = await supabaseAdmin
      .from("perfis_conta")
      .select("preferencias_notificacao")
      .eq("owner_id", proposta.owner_id)
      .maybeSingle();

    const prefs = (perfil?.preferencias_notificacao || {}) as Record<string, any>;
    const titulo = escapeHtml(proposta.titulo || proposta.codigo || "Proposta Comercial");
    const cliente = escapeHtml(proposta.cliente_nome || "Seu cliente");
    const empresaEmissora = escapeHtml(proposta.empresa_nome || "Sua empresa");
    const valorFormatado = formatarBrl(calcularTotalProposta(proposta.itens, proposta.desconto));

    if (evento === "pedido_ajuste") {
      const mensagem = String(body.mensagem || "").trim().slice(0, 1200);
      if (mensagem.length < 5) {
        return new Response(
          JSON.stringify({ ok: false, erro: "Descreva brevemente o ajuste desejado." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      // Cooldown anti-spam de 2 minutos por proposta
      const doisMinAtras = new Date(Date.now() - 2 * 60 * 1000).toISOString();
      const { data: recenteAjuste } = await supabaseAdmin
        .from("proposta_eventos")
        .select("id")
        .eq("proposta_id", proposta.id)
        .eq("tipo", "ajuste_solicitado")
        .gte("criado_em", doisMinAtras)
        .limit(1);

      if (recenteAjuste && recenteAjuste.length > 0) {
        return new Response(
          JSON.stringify({
            ok: false,
            erro: "Seu último pedido acabou de ser enviado. Aguarde um instante antes de enviar outro.",
          }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      const nomeSolicitante = String(body.nome || proposta.cliente_nome || "Cliente")
        .trim()
        .slice(0, 120);
      const emailSolicitante = String(body.email || "").trim().slice(0, 160);

      await supabaseAdmin.from("proposta_eventos").insert({
        owner_id: proposta.owner_id,
        proposta_id: proposta.id,
        tipo: "ajuste_solicitado",
        descricao: `Pedido de ajuste de ${nomeSolicitante}: ${mensagem.slice(0, 180)}`,
        metadata: {
          nome: nomeSolicitante,
          email: emailSolicitante,
          mensagem,
        },
      });

      if (["enviada", "visualizada", "rascunho"].includes(String(proposta.status || ""))) {
        await supabaseAdmin
          .from("propostas")
          .update({
            status: "negociando",
            atualizado_em: new Date().toISOString(),
          })
          .eq("id", proposta.id);
      }

      const htmlAjuste = `
        <div style="font-family: Inter, -apple-system, sans-serif; background-color: #f4f5f7; padding: 32px 16px;">
          <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
            <div style="background: #d97706; padding: 20px 28px;">
              <span style="color: #ffffff; font-size: 17px; font-weight: 700;">Pedido de Ajuste · PropostaFlow</span>
            </div>
            <div style="padding: 28px; color: #09090b;">
              <h1 style="margin: 0 0 12px; font-size: 20px;">${escapeHtml(nomeSolicitante)} pediu um ajuste na proposta</h1>
              <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 16px; margin: 0 0 18px; font-size: 13px; color: #78350f;">
                <p style="margin: 0 0 6px;"><strong>Proposta:</strong> ${titulo} (${valorFormatado})</p>
                ${emailSolicitante ? `<p style="margin: 0 0 6px;"><strong>E-mail:</strong> ${escapeHtml(emailSolicitante)}</p>` : ""}
                <p style="margin: 8px 0 0; white-space: pre-line;"><strong>Mensagem do cliente:</strong><br/>${escapeHtml(mensagem)}</p>
              </div>
              <p style="margin: 0 0 18px; font-size: 13px; color: #52525b;">
                Movemos automaticamente esta proposta para <strong>Em negociação</strong> no seu Pipeline.
              </p>
              <a href="https://propostasflow.com.br/app" style="display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 999px;">
                Ajustar proposta no PropostaFlow
              </a>
            </div>
          </div>
        </div>
      `;

      await enviarEmailResend(
        resendApiKey,
        ownerEmail,
        `💬 Pedido de ajuste em "${proposta.titulo || "Proposta"}" (${nomeSolicitante})`,
        htmlAjuste,
        `${nomeSolicitante} solicitou um ajuste na proposta "${proposta.titulo}": ${mensagem}. Acesse https://propostasflow.com.br/app`,
      );

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (evento === "visualizada") {
      if (prefs?.proposta_aberta?.email === false) {
        return new Response(JSON.stringify({ ok: true, ignorado: "preferencia_desativada" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Anti-spam: no máximo 1 alerta de abertura a cada 15 minutos por proposta
      const quinzeMinAtras = new Date(Date.now() - 15 * 60 * 1000).toISOString();
      const { data: recente } = await supabaseAdmin
        .from("proposta_eventos")
        .select("id")
        .eq("proposta_id", proposta.id)
        .eq("tipo", "email_abertura_enviado")
        .gte("criado_em", quinzeMinAtras)
        .limit(1);

      if (recente && recente.length > 0) {
        return new Response(JSON.stringify({ ok: true, ignorado: "cooldown_15m" }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const leituras = Number(proposta.visualizacoes || 1);
      const html = `
        <div style="font-family: Inter, -apple-system, sans-serif; background-color: #f4f5f7; padding: 32px 16px;">
          <div style="max-width: 500px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
            <div style="background: #0A1124; padding: 20px 28px; display: flex; justify-content: space-between;">
              <span style="color: #ffffff; font-size: 18px; font-weight: 700;">Proposta<span style="color: #38BDF8;">Flow</span></span>
            </div>
            <div style="padding: 28px; color: #09090b;">
              <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #0284c7; text-transform: uppercase;">Alerta de Leitura ao Vivo</p>
              <h1 style="margin: 0 0 12px; font-size: 20px;">${cliente} acabou de abrir sua proposta</h1>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; margin: 0 0 20px; font-size: 13px; color: #334155;">
                <p style="margin: 0 0 6px;"><strong>Proposta:</strong> ${titulo}</p>
                <p style="margin: 0 0 6px;"><strong>Empresa:</strong> ${empresaEmissora}</p>
                <p style="margin: 0 0 6px;"><strong>Valor:</strong> ${valorFormatado}</p>
                <p style="margin: 0;"><strong>Total de leituras:</strong> ${leituras}x</p>
              </div>
              <p style="margin: 0 0 20px; font-size: 13px; color: #52525b;">
                Aproveite o momento em que o cliente está com o documento aberto para fazer contato com contexto.
              </p>
              <a href="https://propostasflow.com.br/app" style="display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 999px;">
                Ver no painel PropostaFlow
              </a>
            </div>
          </div>
        </div>
      `;

      const ok = await enviarEmailResend(
        resendApiKey,
        ownerEmail,
        `🔔 ${proposta.cliente_nome || "Cliente"} abriu "${proposta.titulo || "sua proposta"}" (${leituras}x)`,
        html,
        `${proposta.cliente_nome || "Cliente"} acabou de abrir a proposta "${proposta.titulo}" (${valorFormatado}). Total de leituras: ${leituras}x. Acesse https://propostasflow.com.br/app`,
      );

      if (ok) {
        await supabaseAdmin.from("proposta_eventos").insert({
          owner_id: proposta.owner_id,
          proposta_id: proposta.id,
          tipo: "email_abertura_enviado",
          descricao: "Alerta de abertura enviado por e-mail",
          metadata: { leituras },
        });
      }

      return new Response(JSON.stringify({ ok }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // EVENTO === "aceita"
    const assinaturaImagem = String(body.assinaturaImagem || "").trim();
    if (
      assinaturaImagem.startsWith("data:image/png;base64,") &&
      assinaturaImagem.length <= 160_000
    ) {
      const { data: jaAssin } = await supabaseAdmin
        .from("proposta_eventos")
        .select("id")
        .eq("proposta_id", proposta.id)
        .eq("tipo", "assinatura_visual")
        .limit(1);

      if (!jaAssin || jaAssin.length === 0) {
        await supabaseAdmin.from("proposta_eventos").insert({
          owner_id: proposta.owner_id,
          proposta_id: proposta.id,
          tipo: "assinatura_visual",
          descricao: "Rubrica manuscrita anexada ao aceite eletrônico",
          metadata: { imagem: assinaturaImagem },
        });
      }
    }

    const { data: jaEnviado } = await supabaseAdmin
      .from("proposta_eventos")
      .select("id")
      .eq("proposta_id", proposta.id)
      .eq("tipo", "email_aceite_enviado")
      .limit(1);

    if (jaEnviado && jaEnviado.length > 0) {
      return new Response(JSON.stringify({ ok: true, ignorado: "aceite_ja_notificado" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const assinante = escapeHtml(proposta.aceite_nome || proposta.cliente_nome || "Cliente");
    const hashSha = escapeHtml(proposta.aceite_hash || "");
    const dataAceite = proposta.aceita_em
      ? new Date(proposta.aceita_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
      : new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

    if (prefs?.aceite_digital?.email !== false) {
      const htmlOwner = `
        <div style="font-family: Inter, -apple-system, sans-serif; background-color: #f4f5f7; padding: 32px 16px;">
          <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
            <div style="background: #059669; padding: 20px 28px;">
              <span style="color: #ffffff; font-size: 17px; font-weight: 700;">Proposta Aprovada · PropostaFlow</span>
            </div>
            <div style="padding: 28px; color: #09090b;">
              <h1 style="margin: 0 0 12px; font-size: 20px;">Negócio fechado! ${assinante} assinou sua proposta</h1>
              <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 16px; margin: 0 0 18px; font-size: 13px; color: #064e3b;">
                <p style="margin: 0 0 6px;"><strong>Proposta:</strong> ${titulo}</p>
                <p style="margin: 0 0 6px;"><strong>Valor aprovado:</strong> ${valorFormatado}</p>
                <p style="margin: 0 0 6px;"><strong>Assinante:</strong> ${assinante}</p>
                <p style="margin: 0 0 6px;"><strong>Data/Hora (BRT):</strong> ${dataAceite}</p>
                <p style="margin: 0; word-break: break-all;"><strong>Hash SHA-256:</strong> ${hashSha}</p>
              </div>
              <a href="https://propostasflow.com.br/app" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 999px;">
                Abrir proposta aprovada
              </a>
            </div>
          </div>
        </div>
      `;

      await enviarEmailResend(
        resendApiKey,
        ownerEmail,
        `✅ Proposta aprovada: "${proposta.titulo || "Proposta"}" (${valorFormatado})`,
        htmlOwner,
        `Proposta aprovada por ${proposta.aceite_nome || cliente} em ${dataAceite}. Valor: ${valorFormatado}. Hash SHA-256: ${proposta.aceite_hash}`,
      );
    }

    // Envia também comprovante oficial ao cliente assinante se ele informou e-mail
    const emailAssinante = String(proposta.aceite_email || "").trim();
    if (emailAssinante.includes("@") && emailAssinante.includes(".")) {
      const htmlReciboCliente = `
        <div style="font-family: Inter, -apple-system, sans-serif; background-color: #f4f5f7; padding: 32px 16px;">
          <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
            <div style="background: #0A1124; padding: 20px 28px;">
              <span style="color: #ffffff; font-size: 17px; font-weight: 700;">Comprovante de Aceite Eletrônico</span>
            </div>
            <div style="padding: 28px; color: #09090b;">
              <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #334155;">
                Olá, <strong>${assinante}</strong>. Confirmamos o registro eletrônico do seu aceite na proposta emitida por <strong>${empresaEmissora}</strong>.
              </p>
              <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; margin: 0 0 18px; font-size: 13px; color: #1e293b;">
                <p style="margin: 0 0 6px;"><strong>Documento:</strong> ${titulo}</p>
                <p style="margin: 0 0 6px;"><strong>Valor total:</strong> ${valorFormatado}</p>
                <p style="margin: 0 0 6px;"><strong>Data e hora oficial:</strong> ${dataAceite}</p>
                <p style="margin: 0; word-break: break-all; font-family: monospace; font-size: 11px;"><strong>SHA-256:</strong> ${hashSha}</p>
              </div>
              <a href="https://propostasflow.com.br/p/${encodeURIComponent(token)}" style="display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 13px; padding: 10px 20px; border-radius: 999px;">
                Visualizar documento assinado
              </a>
            </div>
          </div>
        </div>
      `;

      await enviarEmailResend(
        resendApiKey,
        emailAssinante,
        `Comprovante de Aceite Eletrônico · ${proposta.titulo || proposta.empresa_nome}`,
        htmlReciboCliente,
        `Comprovante de aceite da proposta "${proposta.titulo}" (${empresaEmissora}) em ${dataAceite}. Hash SHA-256: ${proposta.aceite_hash}`,
      );
    }

    await supabaseAdmin.from("proposta_eventos").insert({
      owner_id: proposta.owner_id,
      proposta_id: proposta.id,
      tipo: "email_aceite_enviado",
      descricao: "Notificação e comprovante de aceite enviados por e-mail",
      metadata: { assinante: proposta.aceite_nome, emailAssinante: Boolean(emailAssinante) },
    });

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, erro: err instanceof Error ? err.message : "Erro interno" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
