import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const FUNDADOR_EMAIL = "harolldolima@gmail.com";
const FUNDADOR_USER_ID = "5b3a86c4-a230-42da-8517-8780b9105652";

function jsonResp(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function calcularDiasTrial(criadoEm?: string): number {
  if (!criadoEm) return 14;
  const inicio = new Date(criadoEm).getTime();
  if (Number.isNaN(inicio)) return 14;
  const decorridos = Math.floor((Date.now() - inicio) / (1000 * 60 * 60 * 24));
  return Math.max(0, 14 - decorridos);
}

async function montarResumoFallback(supabaseAdmin: any) {
  const { data: usersData, error: usersErr } = await supabaseAdmin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (usersErr) throw usersErr;

  const users = usersData?.users || [];

  const [perfisRes, assinaturasRes, empresasRes, propostasRes, clientesRes] = await Promise.all([
    supabaseAdmin.from("perfis_conta").select("*"),
    supabaseAdmin.from("assinaturas_conta").select("*"),
    supabaseAdmin.from("empresas").select("owner_id"),
    supabaseAdmin.from("propostas").select("owner_id"),
    supabaseAdmin.from("clientes").select("owner_id"),
  ]);

  const mapaPerfil = new Map<string, any>();
  for (const p of perfisRes.data || []) {
    if (!mapaPerfil.has(p.owner_id)) mapaPerfil.set(p.owner_id, p);
  }

  const mapaAssin = new Map<string, any>();
  for (const a of assinaturasRes.data || []) {
    mapaAssin.set(a.owner_id, a);
  }

  const contarPorOwner = (rows: any[] | null | undefined) => {
    const m = new Map<string, number>();
    for (const r of rows || []) {
      m.set(r.owner_id, (m.get(r.owner_id) || 0) + 1);
    }
    return m;
  };

  const empCount = contarPorOwner(empresasRes.data);
  const propCount = contarPorOwner(propostasRes.data);
  const cliCount = contarPorOwner(clientesRes.data);

  return users
    .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((u: any) => {
      const pf = mapaPerfil.get(u.id);
      const a = mapaAssin.get(u.id);
      const email = String(u.email || "");
      return {
        user_id: u.id,
        email,
        nome:
          String(pf?.nome_exibicao || u.user_metadata?.nome || email.split("@")[0] || "").trim(),
        telefone: String(a?.telefone || pf?.telefone || "").trim(),
        email_verificado: Boolean(
          u.user_metadata?.email_verificado_codigo === true ||
            u.user_metadata?.email_verificado === true ||
            u.email_confirmed_at,
        ),
        criado_em: u.created_at,
        ultimo_login_em: u.last_sign_in_at || null,
        plano: String(a?.plano || "gratis"),
        ciclo: String(a?.ciclo || "mensal"),
        status_assinatura: String(a?.status || "trial"),
        valor: Number(a?.valor || 0),
        ultimo_pagamento_em: a?.ultimo_pagamento_em || null,
        proximo_vencimento: a?.proximo_vencimento || null,
        cancelada_em: a?.cancelada_em || null,
        atualizado_assinatura_em: a?.atualizado_em || null,
        utm_source: String(pf?.utm_source || ""),
        utm_medium: String(pf?.utm_medium || ""),
        utm_campaign: String(pf?.utm_campaign || ""),
        utm_content: String(pf?.utm_content || ""),
        total_empresas: empCount.get(u.id) || 0,
        total_propostas: propCount.get(u.id) || 0,
        total_clientes: cliCount.get(u.id) || 0,
      };
    });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!jwt) {
      return jsonResp({ ok: false, erro: "Sessão ausente." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(jwt);
    const user = userData?.user;
    if (userErr || !user?.id || !user?.email) {
      return jsonResp({ ok: false, erro: "Sessão inválida." }, 401);
    }

    const ehFundador =
      user.id === FUNDADOR_USER_ID && user.email.trim().toLowerCase() === FUNDADOR_EMAIL;
    if (!ehFundador) {
      return jsonResp({ ok: false, erro: "Acesso restrito ao administrador da plataforma." }, 403);
    }

    const body = await req.json().catch(() => ({}));
    const acao = String(body.acao || "resumo").trim();

    if (acao === "salvar_rastreamento") {
      const metaPixelId = String(body.metaPixelId || "").replace(/\D/g, "").slice(0, 24);
      const ga4MeasurementId = String(body.ga4MeasurementId || "").trim().toUpperCase().slice(0, 32);
      const googleAdsId = String(body.googleAdsId || "").trim().toUpperCase().slice(0, 32);
      const googleAdsLabelCadastro = String(body.googleAdsLabelCadastro || "").trim().slice(0, 64);
      const googleAdsLabelCompra = String(body.googleAdsLabelCompra || "").trim().slice(0, 64);

      if (metaPixelId && !/^\d{8,20}$/.test(metaPixelId)) {
        return jsonResp(
          { ok: false, erro: "O ID do Meta Pixel deve conter apenas números (8 a 20 dígitos)." },
          400,
        );
      }
      if (ga4MeasurementId && !/^G-[A-Z0-9]{6,20}$/.test(ga4MeasurementId)) {
        return jsonResp(
          { ok: false, erro: "O ID do Google Analytics 4 deve começar com G- (ex.: G-ABCD1234EF)." },
          400,
        );
      }
      if (googleAdsId && !/^AW-[0-9]{6,20}$/.test(googleAdsId)) {
        return jsonResp(
          { ok: false, erro: "O ID do Google Ads deve começar com AW- (ex.: AW-123456789)." },
          400,
        );
      }

      const { data: salvo, error: erroUpsert } = await supabaseAdmin
        .from("config_rastreamento")
        .upsert(
          {
            id: "principal",
            meta_pixel_id: metaPixelId,
            ga4_measurement_id: ga4MeasurementId,
            google_ads_id: googleAdsId,
            google_ads_label_cadastro: googleAdsLabelCadastro,
            google_ads_label_compra: googleAdsLabelCompra,
            atualizado_em: new Date().toISOString(),
          },
          { onConflict: "id" },
        )
        .select("*")
        .single();

      if (erroUpsert) {
        return jsonResp(
          {
            ok: false,
            codigoErro: "TABELA_RASTREAMENTO_AUSENTE",
            erro: "A tabela de configuração de pixels ainda precisa ser criada no banco de dados.",
          },
          500,
        );
      }

      return jsonResp({
        ok: true,
        rastreamento: {
          metaPixelId: salvo.meta_pixel_id || "",
          ga4MeasurementId: salvo.ga4_measurement_id || "",
          googleAdsId: salvo.google_ads_id || "",
          googleAdsLabelCadastro: salvo.google_ads_label_cadastro || "",
          googleAdsLabelCompra: salvo.google_ads_label_compra || "",
        },
      });
    }

    if (acao === "criar_cupom") {
      const codigo = String(body.codigo || "")
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, "")
        .slice(0, 32);
      const percentual = Math.round(Number(body.percentualDesconto || 0));
      const descricao = String(body.descricao || "").trim().slice(0, 140);
      const maxUsosRaw = body.maxUsos === "" || body.maxUsos === null || body.maxUsos === undefined
        ? null
        : Math.round(Number(body.maxUsos));
      const validoAteRaw = String(body.validoAte || "").trim();
      const validoAte = validoAteRaw ? new Date(`${validoAteRaw}T23:59:59-03:00`).toISOString() : null;

      if (codigo.length < 3) {
        return jsonResp(
          { ok: false, erro: "O código do cupom deve ter pelo menos 3 letras ou números." },
          400,
        );
      }
      if (!Number.isFinite(percentual) || percentual < 1 || percentual > 90) {
        return jsonResp(
          { ok: false, erro: "O desconto deve ficar entre 1% e 90%." },
          400,
        );
      }
      if (maxUsosRaw !== null && (!Number.isFinite(maxUsosRaw) || maxUsosRaw < 1)) {
        return jsonResp({ ok: false, erro: "Limite de usos inválido." }, 400);
      }

      const { data: cupomSalvo, error: erroCupom } = await supabaseAdmin
        .from("cupons_promocionais")
        .upsert(
          {
            codigo,
            descricao,
            percentual_desconto: percentual,
            ativo: true,
            max_usos: maxUsosRaw,
            valido_ate: validoAte,
          },
          { onConflict: "codigo" },
        )
        .select("*")
        .single();

      if (erroCupom) {
        return jsonResp(
          {
            ok: false,
            erro: "Tabela cupons_promocionais ainda não encontrada no banco. Rode o SQL da Parte 3 no Supabase.",
          },
          500,
        );
      }

      return jsonResp({ ok: true, cupom: cupomSalvo });
    }

    if (acao === "alternar_cupom") {
      const codigo = String(body.codigo || "").trim().toUpperCase();
      const ativo = Boolean(body.ativo);
      const { error: erroAlt } = await supabaseAdmin
        .from("cupons_promocionais")
        .update({ ativo })
        .eq("codigo", codigo);
      if (erroAlt) return jsonResp({ ok: false, erro: "Não foi possível atualizar o cupom." }, 500);
      return jsonResp({ ok: true });
    }

    if (acao === "excluir_cupom") {
      const codigo = String(body.codigo || "").trim().toUpperCase();
      const { error: erroDel } = await supabaseAdmin
        .from("cupons_promocionais")
        .delete()
        .eq("codigo", codigo);
      if (erroDel) return jsonResp({ ok: false, erro: "Não foi possível excluir o cupom." }, 500);
      return jsonResp({ ok: true });
    }

    // AÇÃO PADRÃO: RESUMO COMPLETO DO PAINEL DO FUNDADOR
    let linhas: any[] = [];
    const { data: rpcRows, error: rpcErr } = await supabaseAdmin.rpc(
      "resumo_painel_fundador_interno",
    );
    if (!rpcErr && Array.isArray(rpcRows)) {
      linhas = rpcRows;
    } else {
      linhas = await montarResumoFallback(supabaseAdmin);
    }

    const [{ data: cfgRast }, { data: listaCupons }] = await Promise.all([
      supabaseAdmin.from("config_rastreamento").select("*").eq("id", "principal").maybeSingle(),
      supabaseAdmin
        .from("cupons_promocionais")
        .select("*")
        .order("criado_em", { ascending: false }),
    ]);

    const contas = linhas.map((row: any) => {
      const ehContaFundador = String(row.email || "").toLowerCase() === FUNDADOR_EMAIL;
      const diasTrial = calcularDiasTrial(row.criado_em);
      const status = String(row.status_assinatura || "trial");
      const plano = String(row.plano || "gratis");
      const valor = Number(row.valor || 0);
      const paganteReal = status === "ativa" && plano !== "gratis" && valor > 0 && !ehContaFundador;

      let categoria:
        | "fundador"
        | "pagante"
        | "pix_pendente"
        | "trial_ativo"
        | "trial_expirado"
        | "cancelada";

      if (ehContaFundador) {
        categoria = "fundador";
      } else if (paganteReal) {
        categoria = "pagante";
      } else if (status === "pendente" || status === "atrasada") {
        categoria = "pix_pendente";
      } else if (status === "cancelada") {
        categoria = "cancelada";
      } else if (diasTrial > 0) {
        categoria = "trial_ativo";
      } else {
        categoria = "trial_expirado";
      }

      return {
        userId: String(row.user_id),
        email: String(row.email || ""),
        nome: String(row.nome || ""),
        telefone: String(row.telefone || ""),
        emailVerificado: Boolean(row.email_verificado),
        criadoEm: String(row.criado_em || ""),
        ultimoLoginEm: row.ultimo_login_em ? String(row.ultimo_login_em) : null,
        plano,
        ciclo: String(row.ciclo || "mensal"),
        statusAssinatura: status,
        valor,
        ultimoPagamentoEm: row.ultimo_pagamento_em ? String(row.ultimo_pagamento_em) : null,
        proximoVencimento: row.proximo_vencimento ? String(row.proximo_vencimento) : null,
        canceladaEm: row.cancelada_em ? String(row.cancelada_em) : null,
        utmSource: String(row.utm_source || ""),
        utmMedium: String(row.utm_medium || ""),
        utmCampaign: String(row.utm_campaign || ""),
        utmContent: String(row.utm_content || ""),
        totalEmpresas: Number(row.total_empresas || 0),
        totalPropostas: Number(row.total_propostas || 0),
        totalClientes: Number(row.total_clientes || 0),
        diasRestantesTrial: diasTrial,
        categoria,
      };
    });

    const clientesReais = contas.filter((c) => c.categoria !== "fundador");
    const pagantes = clientesReais.filter((c) => c.categoria === "pagante");
    const mrr = pagantes.reduce((acc, c) => {
      return acc + (c.ciclo === "anual" ? c.valor / 12 : c.valor);
    }, 0);

    const kpis = {
      totalContas: clientesReais.length,
      verificadas: clientesReais.filter((c) => c.emailVerificado).length,
      emTrial: clientesReais.filter((c) => c.categoria === "trial_ativo").length,
      trialAcabando: clientesReais.filter(
        (c) => c.categoria === "trial_ativo" && c.diasRestantesTrial <= 5,
      ).length,
      trialExpirado: clientesReais.filter((c) => c.categoria === "trial_expirado").length,
      pixPendentes: clientesReais.filter((c) => c.categoria === "pix_pendente").length,
      pagantesAtivos: pagantes.length,
      canceladas: clientesReais.filter((c) => c.categoria === "cancelada").length,
      mrr: Number(mrr.toFixed(2)),
    };

    return jsonResp({
      ok: true,
      kpis,
      contas,
      cupons: Array.isArray(listaCupons) ? listaCupons : [],
      rastreamento: {
        metaPixelId: cfgRast?.meta_pixel_id || "",
        ga4MeasurementId: cfgRast?.ga4_measurement_id || "",
        googleAdsId: cfgRast?.google_ads_id || "",
        googleAdsLabelCadastro: cfgRast?.google_ads_label_cadastro || "",
        googleAdsLabelCompra: cfgRast?.google_ads_label_compra || "",
      },
    });
  } catch (err) {
    return jsonResp(
      { ok: false, erro: err instanceof Error ? err.message : "Erro ao carregar painel do fundador." },
      500,
    );
  }
});
