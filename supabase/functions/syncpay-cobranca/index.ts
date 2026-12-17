import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import QRCode from "npm:qrcode@1.5.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type PlanoPagoId = "starter" | "pro" | "enterprise";

const TABELA_PRECOS: Record<
  PlanoPagoId,
  { nome: string; mensal: number; anual: number }
> = {
  starter: { nome: "Starter", mensal: 89.9, anual: 838.8 },
  pro: { nome: "Pro", mensal: 229.9, anual: 2158.8 },
  enterprise: { nome: "Enterprise", mensal: 599.9, anual: 5998.8 },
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

async function validarCupomNoBanco(
  supabaseAdmin: any,
  codigoBruto: string,
): Promise<{
  ok: boolean;
  cupom?: { codigo: string; percentualDesconto: number; descricao: string; usosAtuais: number };
  erro?: string;
}> {
  const codigo = String(codigoBruto || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "");
  if (codigo.length < 3) {
    return { ok: false, erro: "Informe um código de cupom válido." };
  }

  const { data: cupom, error } = await supabaseAdmin
    .from("cupons_promocionais")
    .select("*")
    .eq("codigo", codigo)
    .maybeSingle();

  if (error || !cupom) {
    return { ok: false, erro: "Cupom não encontrado ou inválido." };
  }
  if (!cupom.ativo) {
    return { ok: false, erro: "Este cupom está pausado ou inativo." };
  }
  if (cupom.valido_ate && new Date(cupom.valido_ate).getTime() < Date.now()) {
    return { ok: false, erro: "A validade deste cupom expirou." };
  }
  if (cupom.max_usos !== null && Number(cupom.usos_atuais || 0) >= Number(cupom.max_usos)) {
    return { ok: false, erro: "Este cupom atingiu o limite máximo de utilizações." };
  }

  return {
    ok: true,
    cupom: {
      codigo: String(cupom.codigo),
      percentualDesconto: Number(cupom.percentual_desconto),
      descricao: String(cupom.descricao || ""),
      usosAtuais: Number(cupom.usos_atuais || 0),
    },
  };
}

async function obterOuCriarPlanoSyncPay(
  syncToken: string,
  supabaseAdmin: any,
  planoId: PlanoPagoId,
  ciclo: "mensal" | "anual",
  valorOverride?: number,
  sufixoCupom?: string,
): Promise<{ ok: boolean; planToken: string; checkoutUrl: string; erro?: string }> {
  const infoPlano = TABELA_PRECOS[planoId];
  const valor =
    typeof valorOverride === "number" && valorOverride > 0
      ? valorOverride
      : ciclo === "anual"
        ? infoPlano.anual
        : infoPlano.mensal;
  const diasCiclo = ciclo === "anual" ? 365 : 30;
  const rotuloCiclo = ciclo === "anual" ? "Anual" : "Mensal";
  const tagCupom = sufixoCupom ? ` · Cupom ${sufixoCupom}` : "";
  const descricao = `PropostaFlow - Plano ${infoPlano.nome} (${rotuloCiclo}${tagCupom})`;

  const sufixoChave = sufixoCupom ? `_cupom_${sufixoCupom.toLowerCase()}` : "";
  const chavePlanoFull = `${planoId}_${ciclo}${sufixoChave}`;
  const chavePlanoFallback = `${planoId}_${ciclo}${sufixoChave}_pixrec`;

  const { data: planosCache } = await supabaseAdmin
    .from("syncpay_planos_cache")
    .select("*")
    .in("chave", [chavePlanoFull, chavePlanoFallback]);

  const valorIgual = (v: unknown) => Math.abs(Number(v) - valor) < 0.005;

  const cacheFull = (planosCache || []).find((p: any) => p.chave === chavePlanoFull);
  if (cacheFull?.plan_token && cacheFull?.checkout_url && valorIgual(cacheFull.valor)) {
    return {
      ok: true,
      planToken: String(cacheFull.plan_token),
      checkoutUrl: String(cacheFull.checkout_url),
    };
  }

  const cacheFallback = (planosCache || []).find((p: any) => p.chave === chavePlanoFallback);
  const fallbackRecente =
    cacheFallback?.criado_em &&
    Date.now() - new Date(cacheFallback.criado_em).getTime() < 30 * 60 * 1000;

  if (
    fallbackRecente &&
    cacheFallback?.plan_token &&
    cacheFallback?.checkout_url &&
    valorIgual(cacheFallback.valor)
  ) {
    return {
      ok: true,
      planToken: String(cacheFallback.plan_token),
      checkoutUrl: String(cacheFallback.checkout_url),
    };
  }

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

  let ultimoErroPlano = "Não foi possível gerar o plano de assinatura na Sync Pay.";

  for (const tent of tentativasMetodos) {
    // Se já existia plano em cache (com valor antigo ou fallback), tenta atualizar o mesmo token primeiro
    const cacheParaAtualizar =
      tent.chaveSalvar === chavePlanoFull ? cacheFull || cacheFallback : cacheFallback;
    if (cacheParaAtualizar?.plan_token) {
      const atualiza = await chamarSyncPay(
        syncToken,
        "PUT",
        `/subscription-plans/${encodeURIComponent(String(cacheParaAtualizar.plan_token))}`,
        {
          name: descricao,
          description: `Acesso completo ao ${descricao}`,
          amount: valor.toFixed(2),
          periodicity_days: diasCiclo,
          billing_methods: tent.methods,
          default_billing_method: tent.padrao,
        },
      );
      const dadosUpd = atualiza.json?.data || atualiza.json || {};
      const urlUpd = String(dadosUpd.checkout_url || cacheParaAtualizar.checkout_url || "").trim();
      if (atualiza.ok && urlUpd) {
        const tkUpd = String(dadosUpd.token || cacheParaAtualizar.plan_token);
        await supabaseAdmin.from("syncpay_planos_cache").upsert(
          {
            chave: tent.chaveSalvar,
            plano: planoId,
            ciclo,
            valor,
            periodicidade_dias: diasCiclo,
            plan_token: tkUpd,
            checkout_url: urlUpd,
            criado_em: new Date().toISOString(),
          },
          { onConflict: "chave" },
        );
        return { ok: true, planToken: tkUpd, checkoutUrl: urlUpd };
      }
    }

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
      await supabaseAdmin.from("syncpay_planos_cache").upsert(
        {
          chave: tent.chaveSalvar,
          plano: planoId,
          ciclo,
          valor,
          periodicidade_dias: diasCiclo,
          plan_token: tk,
          checkout_url: url,
          criado_em: new Date().toISOString(),
        },
        { onConflict: "chave" },
      );
      return { ok: true, planToken: tk, checkoutUrl: url };
    }

    if (criaPlano.json?.message) {
      ultimoErroPlano = String(criaPlano.json.message);
    }
  }

  return { ok: false, planToken: "", checkoutUrl: "", erro: ultimoErroPlano };
}

async function garantirCatalogoCompletoSyncPay(syncToken: string, supabaseAdmin: any) {
  const combinacoes: { plano: PlanoPagoId; ciclo: "mensal" | "anual" }[] = [
    { plano: "starter", ciclo: "mensal" },
    { plano: "starter", ciclo: "anual" },
    { plano: "pro", ciclo: "mensal" },
    { plano: "pro", ciclo: "anual" },
    { plano: "enterprise", ciclo: "mensal" },
    { plano: "enterprise", ciclo: "anual" },
  ];

  const resultados: Record<string, string> = {};
  for (const item of combinacoes) {
    const res = await obterOuCriarPlanoSyncPay(syncToken, supabaseAdmin, item.plano, item.ciclo);
    if (res.ok) {
      resultados[`${item.plano}_${item.ciclo}`] = res.checkoutUrl;
    }
  }
  return resultados;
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

    if (acao === "validar_cupom") {
      const resCupom = await validarCupomNoBanco(supabaseAdmin, String(body.codigo || ""));
      return new Response(JSON.stringify(resCupom), {
        status: resCupom.ok ? 200 : 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const syncToken = await obterTokenSyncPay(clientId, clientSecret);

    // AÇÃO 0: GARANTIR OS 4 PLANOS (STARTER/PRO x MENSAL/ANUAL) ATIVOS NA SYNC PAY
    if (acao === "garantir_planos") {
      const planos = await garantirCatalogoCompletoSyncPay(syncToken, supabaseAdmin);
      return new Response(JSON.stringify({ ok: true, planos }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: atual } = await supabaseAdmin
      .from("assinaturas_conta")
      .select("*")
      .eq("owner_id", user.id)
      .maybeSingle();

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
            cancelada_em: null,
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

      const eraAssinantePago =
        atual?.status === "ativa" || Boolean(atual?.ultimo_pagamento_em);
      const planoAnterior = eraAssinantePago ? String(atual?.plano || "pro") : "";
      const agoraIso = new Date().toISOString();

      const { data: cancelada } = await supabaseAdmin
        .from("assinaturas_conta")
        .update({
          status: "cancelada",
          plano: "gratis",
          cancelada_em: eraAssinantePago ? agoraIso : atual?.cancelada_em ?? null,
          plano_anterior: eraAssinantePago ? planoAnterior : atual?.plano_anterior ?? "",
          syncpay_pix_code: null,
          syncpay_pix_qr: null,
          atualizado_em: agoraIso,
        })
        .eq("owner_id", user.id)
        .select("*")
        .single();

      if (eraAssinantePago) {
        await fetch(`${supabaseUrl}/functions/v1/automacao-retencao`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${serviceRoleKey}`,
          },
          body: JSON.stringify({
            acao: "cancelamento_imediato",
            userId: user.id,
            email: user.email,
            nome: String(user.user_metadata?.nome || user.email.split("@")[0]),
            planoAnterior,
            referenciaCiclo: new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10),
          }),
        }).catch(() => {});
      }

      return new Response(JSON.stringify({ ok: true, assinatura: cancelada }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // AÇÃO 3: GERAR COBRANÇA PIX OU ASSINATURA RECORRENTE NA SYNC PAY
    const planoId = String(body.plano || "starter").toLowerCase() as PlanoPagoId;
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
    const valorBase = ciclo === "anual" ? infoPlano.anual : infoPlano.mensal;
    const codigoCupomBruto = String(body.codigoCupom || "").trim();
    let cupomAplicado: { codigo: string; percentualDesconto: number; usosAtuais: number } | null =
      null;
    let valor = valorBase;

    if (codigoCupomBruto) {
      const valid = await validarCupomNoBanco(supabaseAdmin, codigoCupomBruto);
      if (!valid.ok || !valid.cupom) {
        return new Response(
          JSON.stringify({ ok: false, erro: valid.erro || "Cupom promocional inválido." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      cupomAplicado = valid.cupom;
      valor = Math.max(
        1,
        Number((valorBase * (1 - cupomAplicado.percentualDesconto / 100)).toFixed(2)),
      );
    }

    const descricao = `PropostaFlow - Plano ${infoPlano.nome} (${ciclo === "anual" ? "Anual" : "Mensal"}${
      cupomAplicado ? ` · Cupom ${cupomAplicado.codigo}` : ""
    })`;
    const contaVipProprietario =
      atual?.status === "ativa" &&
      atual?.plano === "pro" &&
      Number(atual?.valor || 0) === 0;

    // Garante em paralelo que os planos padrão estejam cadastrados na Sync Pay
    await garantirCatalogoCompletoSyncPay(syncToken, supabaseAdmin);

    const registrarUsoCupom = async () => {
      if (!cupomAplicado) return;
      await supabaseAdmin
        .from("cupons_promocionais")
        .update({ usos_atuais: cupomAplicado.usosAtuais + 1 })
        .eq("codigo", cupomAplicado.codigo);
    };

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

      await registrarUsoCupom();

      return new Response(
        JSON.stringify({
          ok: true,
          modo: "pix",
          pixCode,
          pixQr,
          identifier,
          valorCobrado: valor,
          cupomAplicado: cupomAplicado?.codigo || null,
          assinatura: salva,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // MODO B: ASSINATURA RECORRENTE NO CARTÃO / PIX AUTOMÁTICO (/subscription-plans)
    const planoSync = await obterOuCriarPlanoSyncPay(
      syncToken,
      supabaseAdmin,
      planoId,
      ciclo,
      valor,
      cupomAplicado?.codigo,
    );
    if (!planoSync.ok || !planoSync.checkoutUrl) {
      return new Response(
        JSON.stringify({
          ok: false,
          erro: planoSync.erro || "Não foi possível obter o link de assinatura na Sync Pay.",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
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
          syncpay_plan_token: planoSync.planToken,
          syncpay_pix_code: null,
          syncpay_pix_qr: null,
          ultima_fatura_url: planoSync.checkoutUrl,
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

    await registrarUsoCupom();

    return new Response(
      JSON.stringify({
        ok: true,
        modo: "recorrente",
        faturaUrl: planoSync.checkoutUrl,
        valorCobrado: valor,
        cupomAplicado: cupomAplicado?.codigo || null,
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
