import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const tokenConfigurado = Deno.env.get("ASAAS_WEBHOOK_TOKEN")?.trim();
    const tokenRecebido = (req.headers.get("asaas-access-token") || "").trim();

    if (!tokenConfigurado || tokenRecebido !== tokenConfigurado) {
      return new Response(JSON.stringify({ ok: false, erro: "Webhook token inválido." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const body = await req.json().catch(() => ({}));
    const evento = String(body.event || "").toUpperCase();
    const payment = body.payment || {};
    const subscription = body.subscription || {};

    const subId = String(payment.subscription || subscription.id || "").trim();
    const ownerRef = String(payment.externalReference || subscription.externalReference || "").trim();

    if (!subId && !ownerRef) {
      return new Response(JSON.stringify({ ok: true, ignorado: "sem_referencia" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const consulta = subId
      ? supabaseAdmin.from("assinaturas_conta").select("*").eq("asaas_subscription_id", subId).maybeSingle()
      : supabaseAdmin.from("assinaturas_conta").select("*").eq("owner_id", ownerRef).maybeSingle();

    const { data: conta } = await consulta;
    if (!conta) {
      return new Response(JSON.stringify({ ok: true, ignorado: "assinatura_nao_localizada" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (evento === "PAYMENT_RECEIVED" || evento === "PAYMENT_CONFIRMED") {
      await supabaseAdmin
        .from("assinaturas_conta")
        .update({
          status: "ativa",
          ultima_fatura_url: payment.invoiceUrl || conta.ultima_fatura_url,
          proximo_vencimento: payment.dueDate || conta.proximo_vencimento,
          ultimo_pagamento_em: new Date().toISOString(),
          atualizado_em: new Date().toISOString(),
        })
        .eq("id", conta.id);

      // Envia recibo de ativação por e-mail via Resend
      const resendKey = Deno.env.get("RESEND_API_KEY")?.trim();
      if (resendKey) {
        const { data: ownerData } = await supabaseAdmin.auth.admin.getUserById(conta.owner_id);
        const emailOwner = ownerData?.user?.email;
        if (emailOwner) {
          const nomePlano = String(conta.plano || "Starter").toUpperCase();
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from:
                Deno.env.get("RESEND_FROM_EMAIL")?.trim() ||
                "PropostaFlow <nao-responda@propostasflow.com.br>",
              to: [emailOwner],
              subject: `Pagamento confirmado · Plano ${nomePlano} ativo no PropostaFlow`,
              html: `
                <div style="font-family: Inter, sans-serif; background: #f4f5f7; padding: 32px 16px;">
                  <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
                    <div style="background: #0A1124; padding: 20px 28px;">
                      <span style="color: #ffffff; font-size: 18px; font-weight: 700;">Proposta<span style="color: #38BDF8;">Flow</span></span>
                    </div>
                    <div style="padding: 28px; color: #09090b;">
                      <h1 style="margin: 0 0 12px; font-size: 20px;">Sua assinatura ${nomePlano} está ativa!</h1>
                      <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #52525b;">
                        Recebemos a confirmação do seu pagamento e todas as cotas do plano <strong>${nomePlano}</strong> já estão liberadas na sua conta.
                      </p>
                      <a href="https://propostasflow.com.br/app" style="display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 999px;">
                        Acessar meu painel
                      </a>
                    </div>
                  </div>
                </div>
              `,
              text: `Pagamento confirmado! Seu plano ${nomePlano} está ativo em https://propostasflow.com.br/app`,
            }),
          }).catch(() => {});
        }
      }
    } else if (evento === "PAYMENT_OVERDUE") {
      await supabaseAdmin
        .from("assinaturas_conta")
        .update({ status: "atrasada", atualizado_em: new Date().toISOString() })
        .eq("id", conta.id);
    } else if (evento === "SUBSCRIPTION_DELETED" || evento === "PAYMENT_REFUNDED") {
      await supabaseAdmin
        .from("assinaturas_conta")
        .update({
          status: "cancelada",
          plano: "gratis",
          atualizado_em: new Date().toISOString(),
        })
        .eq("id", conta.id);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, erro: err instanceof Error ? err.message : "Erro webhook" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
});
