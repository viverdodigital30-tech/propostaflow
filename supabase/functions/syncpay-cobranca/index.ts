import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import QRCode from "npm:qrcode@1.5.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const TABELA_PRECOS: Record<
  "starter" | "pro",
  { nome: string; mensal: number; anual: number }
> = {
  starter: { nome: "Starter", mensal: 97.0, anual: 924.0 },
  pro: { nome: "Pro", mensal: 249.0, anual: 2388.0 },
};

const STATUS_PAGOS = new Set([
  "completed",
  "paid",
  "approved",
  "confirmed",
  "paga",
  "pago",
  "active",
]);

let tokenCache = "";
let tokenExpiraEm = 0;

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

async function obterTokenSyncPay(clientId: string, clientSecret: string): Promise<string> {
  if (tokenCache && Date.now() < tokenExpiraEm - 60_000) {
    return tokenCache;
  }

  const resp = await fetch(`${baseSyncPay()}/auth-token`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  const json = await resp.json().catch(() => ({}));
  const accessToken = String(
    json?.access_token || json?.token || json?.data?.access_token || json?.data?.token || "",
  ).trim();
  if (!resp.ok || !accessToken) {
    const msg =
      json?.message ||
      json?.error ||
      "Falha ao autenticar na Sync Pay. Verifique SYNCPAY_CLIENT_ID e SYNCPAY_CLIENT_SECRET.";
    throw new Error(String(msg));
  }

  const expiresIn = Number(json?.expires_in || 3600);
  tokenCache = accessToken;
  tokenExpiraEm = Date.now() + expiresIn * 1000;
  return accessToken;
}

async function chamarSyncPay(
  token: string,
  metodo: string,
  caminho: string,
  corpo?: Record<string, any>,
) {
  const resp = await fetch(`${baseSyncPay()}${caminho}`, {
    method: metodo,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const json = await resp.json().catch(() => ({}));
  return { ok: resp.ok, status: resp.status, json };
}

async function gerarQrSvgDataUrl(pixCode: string): Promise<string> {
  try {
    const svg = await QRCode.toString(pixCode, {
      type: "svg",
      margin: 1,
      width: 240,
      color: { dark: "#09090b", light: "#ffffff" },
    });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  } catch {
    return "";
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!jwt) {
      return new Response(JSON.stringify({ ok: false, erro: "Sessão ausente." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(jwt);
    const user = userData?.user;
    if (userErr || !user?.id || !user?.email) {
      return new Response(JSON.stringify({ ok: false, erro: "Sessão inválida." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const clientId = Deno.env.get("SYNCPAY_CLIENT_ID")?.trim();
    const clientSecret = Deno.env.get("SYNCPAY_CLIENT_SECRET")?.trim();
    if (!clientId || !clientSecret) {
      return new Response(
        JSON.stringify({
          ok: false,
          codigoErro: "SYNCPAY_NAO_CONFIGURADO",
          erro: "Configure SYNCPAY_CLIENT_ID e SYNCPAY_CLIENT_SECRET nas Secrets do Supabase para ativar cobranças via Sync Pay.",
        }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const body = await req.json().catch(() => ({}));
    const acao = String(body.acao || "assinar").trim();

    const { data: atual } = await supabaseAdmin
      .from("assinaturas_conta")
      .select("*")
      .eq("owner_id", user.id)
      .maybeSingle();

    const syncToken = await obterTokenSyncPay(clientId, clientSecret);

    // AÇÃO 1: VERIFICAR / SINCRONIZAR PAGAMENTO DIRETO NA SYNC PAY
    if (acao === "sincronizar") {
      if (!atual?.syncpay_identifier && !atual?.syncpay_subscription_token) {
        return new Response(
          JSON.stringify({ ok: false, erro: "Nenhuma cobrança Sync Pay pendente para consultar." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      let pago = false;

      if (atual.syncpay_identifier) {
        const tx = await chamarSyncPay(
          syncToken,
          "GET",
          `/transaction/${encodeURIComponent(atual.syncpay_identifier)}`,
        );
        const statusTx = String(
          tx.json?.data?.status || tx.json?.transaction?.status || tx.json?.status || "",
        ).toLowerCase();
        if (STATUS_PAGOS.has(statusTx)) {
          pago = true;
        }
      }

      if (!pago && atual.syncpay_subscription_token) {
        const sub = await chamarSyncPay(
          syncToken,
          "GET",
          `/subscriptions/${encodeURIComponent(atual.syncpay_subscription_token)}`,
        );
        const statusSub = String(
          sub.json?.data?.status || sub.json?.subscription?.status || sub.json?.status || "",
        ).toLowerCase();
        if (statusSub === "active" || STATUS_PAGOS.has(statusSub)) {
          pago = true;
        }
      }

      if (pago) {
        const diasCiclo = atual.ciclo === "anual" ? 365 : 30;
        const { data: ativada } = await supabaseAdmin
          .from("assinaturas_conta")
          .update({
            status: "ativa",
            ultimo_pagamento_em: new Date().toISOString(),
            proximo_vencimento: somarDiasIso(diasCiclo),
            syncpay_pix_code: null,
            syncpay_pix_qr: null,
            atualizado_em: new Date().toISOString(),
          })
          .eq("owner_id", user.id)
          .select("*")
          .single();

        return new Response(
          JSON.stringify({ ok: true, pago: true, assinatura: ativada }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({ ok: true, pago: false, assinatura: atual }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // AÇÃO 2: CANCELAR ASSINATURA
    if (acao === "cancelar") {
      if (atual?.syncpay_subscription_token) {
        await chamarSyncPay(
          syncToken,
          "PATCH",
          `/subscriptions/${encodeURIComponent(atual.syncpay_subscription_token)}/cancel`,
          { reason: "Cancelamento solicitado pelo cliente no painel PropostaFlow" },
        );
      }

      const { data: cancelada } = await supabaseAdmin
        .from("assinaturas_conta")
        .update({
          status: "cancelada",
          plano: "gratis",
          syncpay_pix_code: null,
          syncpay_pix_qr: null,
          atualizado_em: new Date().toISOString(),
        })
        .eq("owner_id", user.id)
        .select("*")
        .single();

      return new Response(JSON.stringify({ ok: true, assinatura: cancelada }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // AÇÃO 3: GERAR COBRANÇA PIX OU ASSINATURA RECORRENTE NA SYNC PAY
    const planoId = String(body.plano || "starter").toLowerCase() as "starter" | "pro";
    if (!TABELA_PRECOS[planoId]) {
      return new Response(JSON.stringify({ ok: false, erro: "Plano selecionado inválido." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ciclo = String(body.ciclo || "mensal").toLowerCase() === "anual" ? "anual" : "mensal";
    const cpfCnpj = String(body.cpfCnpj || atual?.cpf_cnpj || "").replace(/\D/g, "");
    if (cpfCnpj.length !== 11 && cpfCnpj.length !== 14) {
      return new Response(
        JSON.stringify({
          ok: false,
          erro: "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido para pagamento na Sync Pay.",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const nomePagador =
      String(body.nome || user.user_metadata?.nome || user.email.split("@")[0]).trim() ||
      "Cliente PropostaFlow";
    const telDigitos = String(body.telefone || atual?.telefone || "").replace(/\D/g, "");
    const telefoneFinal = telDigitos.length >= 10 ? telDigitos.slice(0, 11) : "11999999999";
    const forma = String(body.formaPagamento || "PIX").toUpperCase();

    const infoPlano = TABELA_PRECOS[planoId];
    const valor = ciclo === "anual" ? infoPlano.anual : infoPlano.mensal;
    const diasCiclo = ciclo === "anual" ? 365 : 30;
    const descricao = `PropostaFlow - Plano ${infoPlano.nome} (${ciclo === "anual" ? "Anual" : "Mensal"})`;
    const contaVipProprietario =
      atual?.status === "ativa" &&
      atual?.plano === "pro" &&
      Number(atual?.valor || 0) === 0;

    // MODO A: PIX DIRETO NA TELA (QR CODE + COPIA E COLA VIA /cash-in)
    if (forma === "PIX") {
      const webhookUrl = `${supabaseUrl}/functions/v1/syncpay-webhook`;
      const cashIn = await chamarSyncPay(syncToken, "POST", "/cash-in", {
        amount: valor,
        description: descricao,
        webhook_url: webhookUrl,
        client: {
          name: nomePagador,
          document: cpfCnpj,
          email: user.email,
          phone: telefoneFinal,
        },
      });

      const pixCode = String(
        cashIn.json?.pix_code ||
          cashIn.json?.data?.pix_code ||
          cashIn.json?.brcode ||
          cashIn.json?.data?.brcode ||
          cashIn.json?.qrcode ||
          cashIn.json?.data?.qrcode ||
          cashIn.json?.qr_code_text ||
          "",
      ).trim();
      const identifier = String(
        cashIn.json?.identifier ||
          cashIn.json?.data?.identifier ||
          cashIn.json?.reference_id ||
          cashIn.json?.data?.reference_id ||
          "",
      ).trim();

      if (!cashIn.ok || !pixCode) {
        const erroMsg =
          cashIn.json?.message ||
          Object.values(cashIn.json?.errors || {})?.[0]?.[0] ||
          "Não foi possível gerar o código PIX na Sync Pay.";
        return new Response(JSON.stringify({ ok: false, erro: String(erroMsg) }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const pixQr = await gerarQrSvgDataUrl(pixCode);

      const { data: salva, error: dbErr } = await supabaseAdmin
        .from("assinaturas_conta")
        .upsert(
          {
            owner_id: user.id,
            provedor: "syncpay",
            plano: contaVipProprietario ? "pro" : planoId,
            ciclo: contaVipProprietario ? atual.ciclo : ciclo,
            status: contaVipProprietario ? "ativa" : "pendente",
            cpf_cnpj: cpfCnpj,
            telefone: telefoneFinal,
            valor: contaVipProprietario ? 0 : valor,
            syncpay_identifier: identifier || null,
            syncpay_pix_code: pixCode,
            syncpay_pix_qr: pixQr,
            ultima_fatura_url: "",
            atualizado_em: new Date().toISOString(),
          },
          { onConflict: "owner_id" },
        )
        .select("*")
        .single();

      if (dbErr) {
        return new Response(
          JSON.stringify({ ok: false, erro: "PIX gerado, mas falhou ao registrar no banco." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      return new Response(
        JSON.stringify({
          ok: true,
          modo: "pix",
          pixCode,
          pixQr,
          identifier,
          assinatura: salva,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // MODO B: ASSINATURA RECORRENTE NO CARTÃO / PIX AUTOMÁTICO (/subscription-plans)
    const chavePlanoFull = `${planoId}_${ciclo}`;
    const chavePlanoFallback = `${planoId}_${ciclo}_pixrec`;

    const { data: planosCache } = await supabaseAdmin
      .from("syncpay_planos_cache")
      .select("*")
      .in("chave", [chavePlanoFull, chavePlanoFallback]);

    const cacheFull = (planosCache || []).find((p: any) => p.chave === chavePlanoFull);
    const cacheFallback = (planosCache || []).find((p: any) => p.chave === chavePlanoFallback);
    const fallbackRecente =
      cacheFallback?.criado_em &&
      Date.now() - new Date(cacheFallback.criado_em).getTime() < 30 * 60 * 1000;

    let planToken = String(cacheFull?.plan_token || (fallbackRecente ? cacheFallback?.plan_token : "") || "");
    let checkoutUrl = String(cacheFull?.checkout_url || (fallbackRecente ? cacheFallback?.checkout_url : "") || "");

    if (!planToken || !checkoutUrl) {
      const tentativasMetodos: {
        chaveSalvar: string;
        methods: string[];
        padrao: string;
      }[] = [
        {
          chaveSalvar: chavePlanoFull,
          methods: ["credit_card", "pix_automatico", "qr_code"],
          padrao: "credit_card",
        },
        {
          chaveSalvar: chavePlanoFallback,
          methods: ["pix_automatico", "qr_code"],
          padrao: "pix_automatico",
        },
        {
          chaveSalvar: chavePlanoFallback,
          methods: ["qr_code"],
          padrao: "qr_code",
        },
      ];

      let ultimoErroPlano = "Não foi possível gerar o link de assinatura recorrente na Sync Pay.";

      for (const tent of tentativasMetodos) {
        const criaPlano = await chamarSyncPay(syncToken, "POST", "/subscription-plans", {
          name: descricao,
          description: `Acesso completo ao ${descricao}`,
          amount: valor.toFixed(2),
          periodicity_days: diasCiclo,
          billing_methods: tent.methods,
          default_billing_method: tent.padrao,
        });

        const dadosPlano = criaPlano.json?.data || criaPlano.json || {};
        const tk = String(dadosPlano.token || "").trim();
        const url = String(dadosPlano.checkout_url || "").trim();

        if (criaPlano.ok && url) {
          planToken = tk;
          checkoutUrl = url;
          await supabaseAdmin.from("syncpay_planos_cache").upsert(
            {
              chave: tent.chaveSalvar,
              plano: planoId,
              ciclo,
              valor,
              periodicidade_dias: diasCiclo,
              plan_token: planToken,
              checkout_url: checkoutUrl,
              criado_em: new Date().toISOString(),
            },
            { onConflict: "chave" },
          );
          break;
        }

        if (criaPlano.json?.message) {
          ultimoErroPlano = String(criaPlano.json.message);
        }
      }

      if (!checkoutUrl) {
        return new Response(JSON.stringify({ ok: false, erro: ultimoErroPlano }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const { data: salvaSub, error: subErr } = await supabaseAdmin
      .from("assinaturas_conta")
      .upsert(
        {
          owner_id: user.id,
          provedor: "syncpay",
          plano: contaVipProprietario ? "pro" : planoId,
          ciclo: contaVipProprietario ? atual.ciclo : ciclo,
          status: contaVipProprietario ? "ativa" : "pendente",
          cpf_cnpj: cpfCnpj,
          telefone: telefoneFinal,
          valor: contaVipProprietario ? 0 : valor,
          syncpay_plan_token: planToken,
          syncpay_pix_code: null,
          syncpay_pix_qr: null,
          ultima_fatura_url: checkoutUrl,
          atualizado_em: new Date().toISOString(),
        },
        { onConflict: "owner_id" },
      )
      .select("*")
      .single();

    if (subErr) {
      return new Response(
        JSON.stringify({ ok: false, erro: "Link gerado, mas houve erro ao salvar assinatura." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        modo: "recorrente",
        faturaUrl: checkoutUrl,
        assinatura: salvaSub,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        erro: err instanceof Error ? err.message : "Erro ao comunicar com a Sync Pay.",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
