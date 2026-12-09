import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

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

function baseUrlAsaas(apiKey: string): string {
  const ambiente = (Deno.env.get("ASAAS_AMBIENTE") || "").trim().toLowerCase();
  if (ambiente === "sandbox" || apiKey.includes("_hmlg_")) {
    return "https://api-sandbox.asaas.com/v3";
  }
  return "https://api.asaas.com/v3";
}

function hojeBrasilIso(): string {
  return new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
}

async function chamarAsaas(
  apiKey: string,
  metodo: string,
  caminho: string,
  corpo?: Record<string, any>,
) {
  const url = `${baseUrlAsaas(apiKey)}${caminho}`;
  const resp = await fetch(url, {
    method: metodo,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      access_token: apiKey,
      "User-Agent": "PropostaFlow-SaaS/1.0",
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const json = await resp.json().catch(() => ({}));
  return { ok: resp.ok, status: resp.status, json };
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

    const asaasKey = Deno.env.get("ASAAS_API_KEY")?.trim();
    if (!asaasKey) {
      return new Response(
        JSON.stringify({
          ok: false,
          codigoErro: "ASAAS_NAO_CONFIGURADO",
          erro: "Configure a chave ASAAS_API_KEY nas Secrets do Supabase para gerar cobranças automáticas.",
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

    // AÇÃO 1: SINCRONIZAR STATUS DE PAGAMENTO DIRETO NO ASAAS
    if (acao === "sincronizar") {
      if (!atual?.asaas_subscription_id) {
        return new Response(
          JSON.stringify({ ok: false, erro: "Nenhuma assinatura pendente para verificar." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      const listaCobrancas = await chamarAsaas(
        asaasKey,
        "GET",
        `/subscriptions/${encodeURIComponent(atual.asaas_subscription_id)}/payments`,
      );

      const pagamentos: any[] = Array.isArray(listaCobrancas.json?.data)
        ? listaCobrancas.json.data
        : [];
      const pago = pagamentos.find((p) =>
        ["RECEIVED", "CONFIRMED", "RECEIVED_IN_CASH"].includes(String(p.status || "")),
      );
      const pendente = pagamentos[0];

      const novoStatus = pago
        ? "ativa"
        : pendente?.status === "OVERDUE"
          ? "atrasada"
          : atual.status;

      const { data: atualizado } = await supabaseAdmin
        .from("assinaturas_conta")
        .update({
          status: novoStatus,
          ultima_fatura_url: pendente?.invoiceUrl || atual.ultima_fatura_url,
          proximo_vencimento: pendente?.dueDate || atual.proximo_vencimento,
          ultimo_pagamento_em: pago ? new Date().toISOString() : atual.ultimo_pagamento_em,
          atualizado_em: new Date().toISOString(),
        })
        .eq("owner_id", user.id)
        .select("*")
        .single();

      return new Response(
        JSON.stringify({
          ok: true,
          pago: Boolean(pago),
          assinatura: atualizado,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // AÇÃO 2: CANCELAR ASSINATURA
    if (acao === "cancelar") {
      if (atual?.asaas_subscription_id) {
        await chamarAsaas(
          asaasKey,
          "DELETE",
          `/subscriptions/${encodeURIComponent(atual.asaas_subscription_id)}`,
        );
      }

      const { data: cancelada } = await supabaseAdmin
        .from("assinaturas_conta")
        .update({
          status: "cancelada",
          plano: "gratis",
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

    // AÇÃO 3: CRIAR / ATUALIZAR ASSINATURA ("assinar")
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
          erro: "Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido para emissão da cobrança.",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const nomePagador =
      String(body.nome || user.user_metadata?.nome || user.email.split("@")[0]).trim() ||
      "Cliente PropostaFlow";
    const formaBruta = String(body.formaPagamento || "UNDEFINED").toUpperCase();
    const billingType = ["PIX", "BOLETO", "CREDIT_CARD", "UNDEFINED"].includes(formaBruta)
      ? formaBruta
      : "UNDEFINED";

    // 3.1 Localiza ou cria Customer no Asaas
    let customerId = atual?.asaas_customer_id || "";
    if (!customerId) {
      const buscaCliente = await chamarAsaas(
        asaasKey,
        "GET",
        `/customers?externalReference=${encodeURIComponent(user.id)}`,
      );
      customerId = buscaCliente.json?.data?.[0]?.id || "";
    }

    if (!customerId) {
      const criaCliente = await chamarAsaas(asaasKey, "POST", "/customers", {
        name: nomePagador,
        email: user.email,
        cpfCnpj,
        externalReference: user.id,
        notificationDisabled: false,
      });
      if (!criaCliente.ok || !criaCliente.json?.id) {
        const msgAsaas =
          criaCliente.json?.errors?.[0]?.description ||
          "Não foi possível validar o CPF/CNPJ informado no Asaas.";
        return new Response(JSON.stringify({ ok: false, erro: msgAsaas }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      customerId = criaCliente.json.id;
    } else {
      await chamarAsaas(asaasKey, "PUT", `/customers/${encodeURIComponent(customerId)}`, {
        name: nomePagador,
        cpfCnpj,
      });
    }

    // 3.2 Cancela assinatura anterior se existir para evitar duplicidade
    if (atual?.asaas_subscription_id) {
      await chamarAsaas(
        asaasKey,
        "DELETE",
        `/subscriptions/${encodeURIComponent(atual.asaas_subscription_id)}`,
      );
    }

    const infoPlano = TABELA_PRECOS[planoId];
    const valor = ciclo === "anual" ? infoPlano.anual : infoPlano.mensal;
    const vencimento = hojeBrasilIso();

    const novaSub = await chamarAsaas(asaasKey, "POST", "/subscriptions", {
      customer: customerId,
      billingType,
      value: valor,
      nextDueDate: vencimento,
      cycle: ciclo === "anual" ? "YEARLY" : "MONTHLY",
      description: `PropostaFlow · Plano ${infoPlano.nome} (${ciclo === "anual" ? "Anual" : "Mensal"})`,
      externalReference: user.id,
    });

    if (!novaSub.ok || !novaSub.json?.id) {
      const msgSub =
        novaSub.json?.errors?.[0]?.description ||
        "Não foi possível gerar a assinatura no Asaas.";
      return new Response(JSON.stringify({ ok: false, erro: msgSub }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const subId = String(novaSub.json.id);
    let cobrancas = await chamarAsaas(
      asaasKey,
      "GET",
      `/subscriptions/${encodeURIComponent(subId)}/payments`,
    );
    let primeiraCobranca = cobrancas.json?.data?.[0];
    if (!primeiraCobranca) {
      await new Promise((r) => setTimeout(r, 700));
      cobrancas = await chamarAsaas(
        asaasKey,
        "GET",
        `/subscriptions/${encodeURIComponent(subId)}/payments`,
      );
      primeiraCobranca = cobrancas.json?.data?.[0];
    }
    const faturaUrl = String(primeiraCobranca?.invoiceUrl || primeiraCobranca?.bankSlipUrl || "");

    const payloadBanco = {
      owner_id: user.id,
      plano: planoId,
      ciclo,
      status: "pendente",
      cpf_cnpj: cpfCnpj,
      asaas_customer_id: customerId,
      asaas_subscription_id: subId,
      ultima_fatura_url: faturaUrl,
      valor,
      proximo_vencimento: primeiraCobranca?.dueDate || vencimento,
      atualizado_em: new Date().toISOString(),
    };

    const { data: salva, error: dbErr } = await supabaseAdmin
      .from("assinaturas_conta")
      .upsert(payloadBanco, { onConflict: "owner_id" })
      .select("*")
      .single();

    if (dbErr) {
      return new Response(
        JSON.stringify({ ok: false, erro: "Assinatura gerada, mas houve erro ao registrar no banco." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        faturaUrl,
        assinatura: salva,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        erro: err instanceof Error ? err.message : "Erro ao processar cobrança.",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
