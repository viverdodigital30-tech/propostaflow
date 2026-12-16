import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LIMITE_IA_POR_PLANO: Record<string, number> = {
  gratis: 20,
  starter: 200,
  pro: 500,
  enterprise: 2000,
};

function jsonResp(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function prefixarMarca(nome: string, artigo?: string, maiusculo = false): string {
  if (artigo === "a") return `${maiusculo ? "A " : "a "}${nome}`;
  if (artigo === "o") return `${maiusculo ? "O " : "o "}${nome}`;
  return nome;
}

function preposicaoDeMarca(nome: string, artigo?: string): string {
  if (artigo === "a") return `da ${nome}`;
  if (artigo === "o") return `do ${nome}`;
  return `de ${nome}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!jwt) {
      return jsonResp({ ok: false, error: "Sessão ausente. Faça login novamente." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(jwt);
    if (userErr || !userData?.user?.id) {
      return jsonResp({ ok: false, error: "Sessão inválida ou expirada." }, 401);
    }

    const user = userData.user;
    const body = await req.json().catch(() => ({}));

    // Determinar plano efetivo e cota mensal de IA
    const { data: assinatura } = await supabaseAdmin
      .from("assinaturas_conta")
      .select("plano, status")
      .eq("owner_id", user.id)
      .maybeSingle();

    const criadoMs = user.created_at ? new Date(user.created_at).getTime() : Date.now();
    const emTrial = Date.now() - criadoMs < 14 * 24 * 60 * 60 * 1000;

    let planoEfetivo = "";
    if (assinatura?.status === "ativa" && assinatura?.plano && assinatura.plano !== "gratis") {
      planoEfetivo = String(assinatura.plano);
    } else if (emTrial && (!assinatura || ["trial", "pendente", "atrasada"].includes(String(assinatura.status)))) {
      planoEfetivo = "pro";
    }

    if (!planoEfetivo) {
      return jsonResp(
        {
          ok: false,
          codigoErro: "ASSINATURA_EXPIRADA",
          error:
            "Seu período de teste gratuito de 14 dias terminou. Assine um plano para continuar usando o PropostaFlow.",
        },
        402,
      );
    }

    const limiteMes = LIMITE_IA_POR_PLANO[planoEfetivo] ?? 20;
    const inicioMes = new Date();
    inicioMes.setUTCDate(1);
    inicioMes.setUTCHours(0, 0, 0, 0);

    const { count: usoAtual } = await supabaseAdmin
      .from("logs_atividade")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", user.id)
      .eq("entidade", "ia")
      .gte("criado_em", inicioMes.toISOString());

    const usado = usoAtual ?? 0;
    if (usado >= limiteMes) {
      return jsonResp(
        {
          ok: false,
          codigoErro: "COTA_IA_ATINGIDA",
          error: `Você atingiu o limite mensal de ${limiteMes} gerações com IA do seu plano. Faça upgrade em Configurações > Plano & Cobrança.`,
          usoMes: usado,
          limiteMes,
        },
        429,
      );
    }

    const empresaId = String(body.empresaId || "").trim();
    const modo = String(body.modo || "proposta").trim();
    const geminiKey = Deno.env.get("GEMINI_API_KEY")?.trim();

    const registrarUsoIa = async (itemNome: string, detalhes: string) => {
      if (!empresaId) return;
      const { data: empValida } = await supabaseAdmin
        .from("empresas")
        .select("id")
        .eq("id", empresaId)
        .eq("owner_id", user.id)
        .maybeSingle();
      if (!empValida?.id) return;

      await supabaseAdmin.from("logs_atividade").insert({
        owner_id: user.id,
        empresa_id: empValida.id,
        acao: "criou",
        entidade: "ia",
        item_nome: itemNome.slice(0, 120),
        detalhes: detalhes.slice(0, 240),
      });
    };

    if (modo === "diagnostico_funil") {
      const resumoMetricas = String(body.resumoMetricas || "").trim();
      const empresaNome = String(body.empresaNome || "Sua empresa").trim();

      if (geminiKey && resumoMetricas) {
        const promptDiag = [
          "Você é um diretor comercial B2B especialista em conversão de propostas no Brasil.",
          `Analise os indicadores abaixo da operação de ${empresaNome}:`,
          resumoMetricas,
          "Responda APENAS com um objeto JSON válido com a chave 'insights' contendo um array de exatamente 4 recomendações práticas e diretas em português (sem markdown e sem travessões):",
          '{"insights": ["...", "...", "...", "..."]}',
        ].join("\n");

        const resp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptDiag }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
            }),
          },
        );

        if (resp.ok) {
          const json = await resp.json().catch(() => ({}));
          const texto = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (texto) {
            const parsed = JSON.parse(texto);
            if (Array.isArray(parsed?.insights) && parsed.insights.length > 0) {
              await registrarUsoIa("Diagnóstico Comercial IA", `Análise do funil de ${empresaNome}`);
              return jsonResp({
                ok: true,
                insights: parsed.insights.slice(0, 4).map(String),
                fonte: "ia-nuvem",
                usoMes: usado + 1,
                limiteMes,
              });
            }
          }
        }
      }

      await registrarUsoIa("Diagnóstico Comercial IA", `Análise estruturada de ${empresaNome}`);
      return jsonResp({
        ok: true,
        insights: null,
        fonte: "assistente-local",
        usoMes: usado + 1,
        limiteMes,
      });
    }

    const empresaNome = String(body.empresaNome || "Nossa empresa").trim();
    const artigoMarca = String(body.artigoMarca || "a").trim();
    const empresaSlogan = String(body.empresaSlogan || "").trim();
    const segmento = String(body.segmento || "Serviços").trim();
    const clienteNome = String(body.clienteNome || "").trim();
    const clienteEmpresa = String(body.clienteEmpresa || "").trim();
    const briefing = String(body.briefing || "").trim();
    const objetivo = String(body.objetivo || "").trim();
    const tom = String(body.tom || "executivo").trim();

    if (geminiKey) {
      const prompt = [
        "Você é um redator comercial B2B experiente em português do Brasil.",
        "Gere textos objetivos, persuasivos e sem clichês para uma proposta comercial.",
        `Empresa emissora: ${empresaNome}${empresaSlogan ? ` (${empresaSlogan})` : ""}`,
        `Segmento: ${segmento}`,
        `Cliente: ${clienteNome || "Não informado"}${clienteEmpresa ? ` | Organização: ${clienteEmpresa}` : ""}`,
        `Briefing do cliente: ${briefing || "Não informado"}`,
        `Objetivo principal: ${objetivo || "Melhorar resultados com previsibilidade"}`,
        `Tom de voz: ${tom}`,
        "Responda APENAS com um objeto JSON válido com exatamente 3 chaves de texto simples (sem markdown e sem travessões):",
        '{"apresentacao": "...", "problema": "...", "solucao": "..."}',
        "Cada texto deve ter de 2 a 3 frases claras e profissionais.",
      ].join("\n");

      const resposta = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.5,
            },
          }),
        },
      );

      if (resposta.ok) {
        const json = await resposta.json().catch(() => ({}));
        const texto = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (texto) {
          const parsed = JSON.parse(texto);
          if (parsed?.apresentacao && parsed?.problema && parsed?.solucao) {
            await registrarUsoIa(
              clienteEmpresa || clienteNome || "Redação de proposta",
              `Redação comercial com IA (${tom})`,
            );
            return jsonResp({
              ok: true,
              apresentacao: String(parsed.apresentacao),
              problema: String(parsed.problema),
              solucao: String(parsed.solucao),
              fonte: "ia-nuvem",
              usoMes: usado + 1,
              limiteMes,
            });
          }
        }
      }
    }

    const destino = clienteEmpresa
      ? `a ${clienteEmpresa}`
      : clienteNome
        ? clienteNome
        : "sua empresa";
    const resumo = (briefing || "estruturar o projeto com clareza e previsibilidade").replace(/[.!?]+$/, "");
    const meta = (objetivo || "gerar resultados consistentes").replace(/[.!?]+$/, "");
    const marcaInicio = prefixarMarca(empresaNome, artigoMarca, true);
    const deMarca = preposicaoDeMarca(empresaNome, artigoMarca);

    await registrarUsoIa(
      clienteEmpresa || clienteNome || "Redação de proposta",
      `Assistente comercial (${tom})`,
    );

    return jsonResp({
      ok: true,
      apresentacao: `${marcaInicio} apresenta esta proposta comercial para ${destino}, unindo experiência em ${segmento.toLowerCase()} e execução focada em entregas mensuráveis.`,
      problema: `O principal desafio identificado envolve ${resumo}, o que reduz eficiência e atrasa o avanço em direção a ${meta}.`,
      solucao: `Propomos um plano estruturado conduzido pela equipe ${deMarca}, com cronograma definido, validação por etapa e entregas desenhadas para alcançar ${meta}.`,
      fonte: "assistente-local",
      usoMes: usado + 1,
      limiteMes,
    });
  } catch (err) {
    return jsonResp(
      { ok: false, error: err instanceof Error ? err.message : "Erro ao gerar textos." },
      400,
    );
  }
});
