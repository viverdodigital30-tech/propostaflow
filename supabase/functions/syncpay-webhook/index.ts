import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const STATUS_PAGOS = new Set([
  "completed",
  "paid",
  "approved",
  "confirmed",
  "paga",
  "pago",
  "active",
]);

function baseSyncPay(): string {
  return (
    Deno.env.get("SYNCPAY_BASE_URL")?.trim() ||
    "https://api.syncpayments.com.br/api/partner/v1"
  ).replace(/\/+$/, "");
}

function somarDiasIso(dias: number): string {
  return new Date(Date.now() + dias * 86400 * 1000 - 3 * 3600 * 1000)
    .toISOString()
    .slice(0, 10);
}

function compararTempoConstante(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function validarHmacHex(rawBody: string, secret: string, assinaturaRecebida: string): Promise<boolean> {
  const limpa = assinaturaRecebida.replace(/^sha256=/i, "").trim().toLowerCase();
  if (!limpa) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(rawBody));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return compararTempoConstante(hex, limpa);
}

async function obterTokenSyncPay(): Promise<string | null> {
  const clientId = Deno.env.get("SYNCPAY_CLIENT_ID")?.trim();
  const clientSecret = Deno.env.get("SYNCPAY_CLIENT_SECRET")?.trim();
  if (!clientId || !clientSecret) return null;

  const resp = await fetch(`${baseSyncPay()}/auth-token`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret }),
  });
  const json = await resp.json().catch(() => ({}));
  return String(json?.access_token || json?.data?.access_token || "").trim() || null;
}

async function enviarReciboAtivacao(
  supabaseAdmin: any,
  ownerId: string,
  plano: string,
): Promise<void> {
  const resendKey = Deno.env.get("RESEND_API_KEY")?.trim();
  if (!resendKey) return;

  const { data: ownerData } = await supabaseAdmin.auth.admin.getUserById(ownerId);
  const emailOwner = ownerData?.user?.email;
  if (!emailOwner) return;

  const nomePlano = String(plano || "Starter").toUpperCase();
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
        <div style="font-family: Inter, -apple-system, sans-serif; background: #f4f5f7; padding: 32px 16px;">
          <div style="max-width: 480px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden;">
            <div style="background: #0A1124; padding: 20px 28px;">
              <span style="color: #ffffff; font-size: 18px; font-weight: 700;">Proposta<span style="color: #38BDF8;">Flow</span></span>
            </div>
            <div style="padding: 28px; color: #09090b;">
              <h1 style="margin: 0 0 12px; font-size: 20px;">Sua assinatura ${nomePlano} está ativa!</h1>
              <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #52525b;">
                Recebemos a confirmação do seu pagamento via Sync Pay e todas as cotas do plano <strong>${nomePlano}</strong> já estão liberadas na sua conta.
              </p>
              <a href="https://propostasflow.com.br/app" style="display: inline-block; background: #0284c7; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 999px;">
                Acessar meu painel
              </a>
            </div>
          </div>
        </div>
      `,
      text: `Pagamento confirmado via Sync Pay! Seu plano ${nomePlano} está ativo em https://propostasflow.com.br/app`,
    }),
  }).catch(() => {});
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const rawBody = await req.text();
    const webhookSecret = Deno.env.get("SYNCPAY_WEBHOOK_SECRET")?.trim();
    const sigHeader =
      req.headers.get("x-webhook-signature") ||
      req.headers.get("x-syncpay-signature") ||
      "";

    let hmacVerificado = false;
    if (webhookSecret && sigHeader) {
      hmacVerificado = await validarHmacHex(rawBody, webhookSecret, sigHeader);
      if (!hmacVerificado) {
        return new Response(JSON.stringify({ ok: false, erro: "Assinatura HMAC inválida." }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    const body = JSON.parse(rawBody || "{}");
    const subEventHeader = (req.headers.get("x-subscription-event") || "").trim().toLowerCase();
    const evento = String(subEventHeader || body.event || "").toLowerCase();

    const txObj = body.transaction || body.data || body;
    const subObj = body.subscription || {};
    const chargeObj = body.charge || {};
    const customerObj = body.customer || subObj.customer || txObj.client || {};

    const identifier = String(
      txObj.identifier || txObj.reference_id || body.identifier || "",
    ).trim();
    const subToken = String(
      subObj.subscription_token || subObj.token || "",
    ).trim();
    const planToken = String(subObj.plan_token || "").trim();
    const docCliente = String(
      customerObj.document || customerObj.cpf || "",
    ).replace(/\D/g, "");

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Verificação Zero-Trust direta na API da Sync Pay quando HMAC não foi configurado
    let confirmadoNaApi = hmacVerificado;
    let statusRemoto = String(
      txObj.status || chargeObj.status || subObj.status || "",
    ).toLowerCase();

    if (!confirmadoNaApi) {
      const apiToken = await obterTokenSyncPay();
      if (!apiToken) {
        return new Response(JSON.stringify({ ok: false, erro: "Credenciais Sync Pay ausentes." }), {
          status: 503,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (identifier) {
        const resp = await fetch(
          `${baseSyncPay()}/transaction/${encodeURIComponent(identifier)}`,
          { headers: { Accept: "application/json", Authorization: `Bearer ${apiToken}` } },
        );
        if (resp.ok) {
          const json = await resp.json().catch(() => ({}));
          statusRemoto = String(
            json?.data?.status || json?.transaction?.status || json?.status || "",
          ).toLowerCase();
          confirmadoNaApi = true;
        }
      } else if (subToken) {
        const resp = await fetch(
          `${baseSyncPay()}/subscriptions/${encodeURIComponent(subToken)}`,
          { headers: { Accept: "application/json", Authorization: `Bearer ${apiToken}` } },
        );
        if (resp.ok) {
          const json = await resp.json().catch(() => ({}));
          statusRemoto = String(
            json?.data?.status || json?.subscription?.status || json?.status || "",
          ).toLowerCase();
          confirmadoNaApi = true;
        }
      }
    }

    if (!confirmadoNaApi) {
      return new Response(JSON.stringify({ ok: false, erro: "Transação não verificável." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Localiza a assinatura no banco
    let conta: any = null;
    if (identifier) {
      const { data } = await supabaseAdmin
        .from("assinaturas_conta")
        .select("*")
        .eq("syncpay_identifier", identifier)
        .maybeSingle();
      conta = data;
    }
    if (!conta && subToken) {
      const { data } = await supabaseAdmin
        .from("assinaturas_conta")
        .select("*")
        .eq("syncpay_subscription_token", subToken)
        .maybeSingle();
      conta = data;
    }
    if (!conta && docCliente) {
      let query = supabaseAdmin
        .from("assinaturas_conta")
        .select("*")
        .eq("cpf_cnpj", docCliente);
      if (planToken) {
        query = query.eq("syncpay_plan_token", planToken);
      }
      const { data } = await query.limit(1);
      conta = data?.[0] || null;
    }

    if (!conta) {
      return new Response(JSON.stringify({ ok: true, ignorado: "conta_nao_localizada" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const foiPago =
      STATUS_PAGOS.has(statusRemoto) ||
      evento === "assinatura_ativada" ||
      evento === "cobranca_paga";

    const foiCancelado =
      ["cancelled", "canceled", "refunded", "chargeback"].includes(statusRemoto) ||
      evento === "assinatura_cancelada";

    if (foiPago) {
      const jaEstavaAtiva = conta.status === "ativa";
      const diasCiclo = conta.ciclo === "anual" ? 365 : 30;

      await supabaseAdmin
        .from("assinaturas_conta")
        .update({
          status: "ativa",
          syncpay_subscription_token: subToken || conta.syncpay_subscription_token,
          ultimo_pagamento_em: new Date().toISOString(),
          proximo_vencimento: somarDiasIso(diasCiclo),
          cancelada_em: null,
          syncpay_pix_code: null,
          syncpay_pix_qr: null,
          atualizado_em: new Date().toISOString(),
        })
        .eq("id", conta.id);

      if (!jaEstavaAtiva) {
        await enviarReciboAtivacao(supabaseAdmin, conta.owner_id, conta.plano);
      }
    } else if (foiCancelado) {
      const eraAssinantePago =
        conta.status === "ativa" || Boolean(conta.ultimo_pagamento_em);
      const planoAnterior = eraAssinantePago ? String(conta.plano || "pro") : "";
      const agoraIso = new Date().toISOString();

      await supabaseAdmin
        .from("assinaturas_conta")
        .update({
          status: "cancelada",
          plano: "gratis",
          cancelada_em: eraAssinantePago ? agoraIso : conta.cancelada_em ?? null,
          plano_anterior: eraAssinantePago ? planoAnterior : conta.plano_anterior ?? "",
          atualizado_em: agoraIso,
        })
        .eq("id", conta.id);

      if (eraAssinantePago) {
        const { data: ownerData } = await supabaseAdmin.auth.admin.getUserById(conta.owner_id);
        const ownerEmail = ownerData?.user?.email;
        if (ownerEmail) {
          await fetch(`${supabaseUrl}/functions/v1/automacao-retencao`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${serviceRoleKey}`,
            },
            body: JSON.stringify({
              acao: "cancelamento_imediato",
              userId: conta.owner_id,
              email: ownerEmail,
              nome: String(ownerData.user?.user_metadata?.nome || ownerEmail.split("@")[0]),
              planoAnterior,
              referenciaCiclo: new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10),
            }),
          }).catch(() => {});
        }
      }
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
