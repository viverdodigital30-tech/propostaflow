import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const empresaNome = String(body.empresaNome || "Nossa empresa").trim();
    const empresaSlogan = String(body.empresaSlogan || "").trim();
    const segmento = String(body.segmento || "Serviços").trim();
    const clienteNome = String(body.clienteNome || "").trim();
    const clienteEmpresa = String(body.clienteEmpresa || "").trim();
    const briefing = String(body.briefing || "").trim();
    const objetivo = String(body.objetivo || "").trim();
    const tom = String(body.tom || "executivo").trim();

    const geminiKey = Deno.env.get("GEMINI_API_KEY")?.trim();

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
        "Responda APENAS com um objeto JSON válido com exatamente 3 chaves de texto simples (sem markdown, sem travessões):",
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
        const json = await resposta.json();
        const texto = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (texto) {
          const parsed = JSON.parse(texto);
          if (parsed?.apresentacao && parsed?.problema && parsed?.solucao) {
            return new Response(
              JSON.stringify({
                apresentacao: String(parsed.apresentacao),
                problema: String(parsed.problema),
                solucao: String(parsed.solucao),
                fonte: "ia-nuvem",
              }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" } },
            );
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

    return new Response(
      JSON.stringify({
        apresentacao: `A ${empresaNome} apresenta esta proposta comercial para ${destino}, unindo experiência em ${segmento.toLowerCase()} e execução focada em entregas mensuráveis.`,
        problema: `O principal desafio identificado envolve ${resumo}, o que reduz eficiência e atrasa o avanço em direção a ${meta}.`,
        solucao: `Propomos um plano estruturado conduzido pela equipe da ${empresaNome}, com cronograma definido, validação por etapa e entregas desenhadas para alcançar ${meta}.`,
        fonte: "assistente-local",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Erro ao gerar textos." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
