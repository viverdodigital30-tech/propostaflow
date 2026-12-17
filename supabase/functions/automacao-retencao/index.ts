import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const APP_URL = "https://propostasflow.com.br/app";
const WHATSAPP_URL =
  "https://wa.me/5511914962070?text=Ol%C3%A1!%20Gostaria%20de%20ajuda%20para%20reativar%20ou%20escolher%20meu%20plano%20no%20PropostaFlow.";

type TipoEmailCiclo =
  | "trial_5d"
  | "trial_3d"
  | "trial_0d"
  | "cancelamento_imediato"
  | "reativacao_3d"
  | "reativacao_10d"
  | "pix_abandonado";

type DestinatarioCiclo = {
  user_id: string;
  email: string;
  nome: string;
  tipo_email: TipoEmailCiclo;
  referencia_ciclo: string;
  plano_anterior?: string;
  dias_restantes?: number;
};

function jsonResp(payload: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatarNomePlano(plano?: string): string {
  const p = String(plano || "").toLowerCase();
  if (p === "enterprise") return "Enterprise";
  if (p === "starter") return "Starter";
  return "Pro";
}

function montarLayoutHtml(params: {
  badge: string;
  corBadgeBg: string;
  corBadgeTexto: string;
  titulo: string;
  saudacao: string;
  paragrafos: string[];
  destaqueCaixa: string;
  ctaTexto: string;
  ctaUrl: string;
  mostrarWhatsApp?: boolean;
}): string {
  const listaParagrafos = params.paragrafos
    .map(
      (p) =>
        `<p style="margin: 0 0 14px; font-size: 14px; line-height: 1.65; color: #3f3f46;">${p}</p>`,
    )
    .join("");

  const blocoWhatsApp = params.mostrarWhatsApp
    ? `<p style="margin: 16px 0 0; font-size: 12px; color: #71717a;">
         Prefere tirar uma dúvida rápida? <a href="${WHATSAPP_URL}" style="color: #059669; font-weight: 600; text-decoration: none;">Fale com nosso time no WhatsApp (11) 91496-2070</a>.
       </p>`
    : "";

  return `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f4f5f7; padding: 32px 16px;">
      <div style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 16px; overflow: hidden;">
        <div style="background-color: #0A1124; padding: 20px 28px;">
          <span style="color: #ffffff; font-size: 18px; font-weight: 700; letter-spacing: -0.02em;">Proposta<span style="color: #38BDF8;">Flow</span></span>
        </div>
        <div style="padding: 28px; color: #09090b;">
          <span style="display: inline-block; background-color: ${params.corBadgeBg}; color: ${params.corBadgeTexto}; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.03em; text-transform: uppercase;">
            ${params.badge}
          </span>
          <h1 style="margin: 14px 0 12px; font-size: 21px; line-height: 1.25; font-weight: 700; color: #09090b;">
            ${params.titulo}
          </h1>
          <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.65; color: #3f3f46;">
            Olá, <strong>${params.saudacao}</strong>.
          </p>
          ${listaParagrafos}
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; margin: 18px 0 22px; font-size: 13px; line-height: 1.55; color: #1e293b;">
            ${params.destaqueCaixa}
          </div>
          <a href="${params.ctaUrl}" style="display: inline-block; background-color: #0284c7; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 999px;">
            ${params.ctaTexto}
          </a>
          ${blocoWhatsApp}
          <p style="margin: 24px 0 0; padding-top: 16px; border-top: 1px solid #f1f5f9; font-size: 11px; color: #94a3b8;">
            Mensagem automática enviada por <strong>propostasflow.com.br</strong>. Seus dados, clientes e propostas permanecem protegidos com criptografia e isolamento RLS.
          </p>
        </div>
      </div>
    </div>
  `;
}

function construirEmail(dest: DestinatarioCiclo): { assunto: string; html: string; texto: string } {
  const nome = escapeHtml(dest.nome || dest.email.split("@")[0]);
  const planoAnt = formatarNomePlano(dest.plano_anterior);

  switch (dest.tipo_email) {
    case "trial_5d":
      return {
        assunto: "Faltam 5 dias para o fim do seu teste grátis no PropostaFlow",
        html: montarLayoutHtml({
          badge: "Avaliação Pro · 5 dias restantes",
          corBadgeBg: "#e0f2fe",
          corBadgeTexto: "#0369a1",
          titulo: "Faltam 5 dias para encerrar seu período de teste",
          saudacao: nome,
          paragrafos: [
            "Esperamos que você já esteja fechando negócios mais rápido com propostas interativas, telemetria de leitura e aceite digital SHA-256.",
            "Em <strong>5 dias</strong> o seu período gratuito de avaliação de 14 dias será encerrado. Após o término, será necessário ativar um plano para continuar criando e enviando propostas.",
          ],
          destaqueCaixa:
            "<strong>Planos disponíveis (Mensal ou Anual com até 22% OFF):</strong><br/>• Starter: R$ 89,90/mês ou R$ 69,90/mês no anual<br/>• Pro: R$ 229,90/mês ou R$ 179,90/mês no anual<br/>• Enterprise: R$ 599,90/mês ou R$ 499,90/mês no anual",
          ctaTexto: "Escolher meu plano agora",
          ctaUrl: APP_URL,
          mostrarWhatsApp: true,
        }),
        texto: `Olá, ${dest.nome}. Faltam 5 dias para encerrar seu teste grátis de 14 dias no PropostaFlow. Escolha seu plano (Starter, Pro ou Enterprise) em ${APP_URL} para continuar operando sem interrupções.`,
      };

    case "trial_3d":
      return {
        assunto: "Atenção: restam apenas 3 dias de teste grátis no PropostaFlow",
        html: montarLayoutHtml({
          badge: "Urgente · 3 dias restantes",
          corBadgeBg: "#fef3c7",
          corBadgeTexto: "#b45309",
          titulo: "Restam apenas 3 dias para garantir acesso contínuo",
          saudacao: nome,
          paragrafos: [
            "O seu período de teste gratuito de 14 dias no PropostaFlow termina em <strong>3 dias</strong>.",
            "Ao ativar sua assinatura agora via PIX ou assinatura recorrente, você mantém seu painel, pipeline Kanban, IA comercial e links ativos funcionando sem qualquer pausa.",
          ],
          destaqueCaixa:
            "<strong>Dica:</strong> escolhendo o ciclo anual você economiza <strong>até 22%</strong> (Starter por R$ 69,90/mês ou Pro por R$ 179,90/mês), com liberação automática em segundos via PIX na tela.",
          ctaTexto: "Ativar minha assinatura",
          ctaUrl: APP_URL,
          mostrarWhatsApp: true,
        }),
        texto: `Olá, ${dest.nome}. Restam apenas 3 dias para o fim do seu teste grátis no PropostaFlow. Ative seu plano agora em ${APP_URL} com até 22% de desconto no anual.`,
      };

    case "trial_0d":
      return {
        assunto: "Hoje é o último dia do seu teste grátis no PropostaFlow",
        html: montarLayoutHtml({
          badge: "Último dia de teste",
          corBadgeBg: "#fee2e2",
          corBadgeTexto: "#b91c1c",
          titulo: "Seu teste grátis de 14 dias encerra hoje",
          saudacao: nome,
          paragrafos: [
            "Hoje é o <strong>último dia</strong> da sua avaliação gratuita no PropostaFlow. A partir de amanhã, o acesso ao painel ficará pausado até a contratação de um plano.",
            "Fique tranquilo: suas empresas, propostas, clientes e catálogo continuam salvos com total segurança e voltam imediatamente assim que a assinatura for confirmada.",
          ],
          destaqueCaixa:
            "<strong>Liberação imediata:</strong> acesse <em>Configurações &gt; Plano &amp; Cobrança</em>, escolha o plano Starter, Pro ou Enterprise (Mensal ou Anual) e pague com PIX ou checkout recorrente Sync Pay.",
          ctaTexto: "Assinar agora e manter acesso",
          ctaUrl: APP_URL,
          mostrarWhatsApp: true,
        }),
        texto: `Olá, ${dest.nome}. Hoje é o último dia do seu teste grátis de 14 dias no PropostaFlow. Assine seu plano em ${APP_URL} para continuar enviando propostas sem interrupções.`,
      };

    case "cancelamento_imediato":
      return {
        assunto: "Assinatura cancelada — suas propostas continuam salvas no PropostaFlow",
        html: montarLayoutHtml({
          badge: "Cancelamento confirmado",
          corBadgeBg: "#f1f5f9",
          corBadgeTexto: "#334155",
          titulo: `Confirmamos o cancelamento do seu plano ${planoAnt}`,
          saudacao: nome,
          paragrafos: [
            `Recebemos a solicitação de cancelamento da sua assinatura <strong>${planoAnt}</strong> no PropostaFlow e nenhuma nova cobrança recorrente será lançada.`,
            "Queremos que saiba que <strong>todos os seus dados, modelos, clientes e histórico de propostas continuam guardados</strong> com segurança caso decida voltar a usar a plataforma.",
          ],
          destaqueCaixa:
            "<strong>Volte quando quiser em 1 clique:</strong> basta acessar sua conta e escolher qualquer plano (Mensal sem fidelidade ou Anual com até 22% de desconto) para reativar toda a sua operação na hora.",
          ctaTexto: "Reativar minha assinatura",
          ctaUrl: APP_URL,
          mostrarWhatsApp: true,
        }),
        texto: `Olá, ${dest.nome}. Confirmamos o cancelamento da sua assinatura ${planoAnt} no PropostaFlow. Seus dados continuam salvos e você pode assinar novamente a qualquer momento em ${APP_URL}.`,
      };

    case "reativacao_3d":
      return {
        assunto: "Sentimos sua falta no PropostaFlow — reative sua conta em 1 clique",
        html: montarLayoutHtml({
          badge: "Convite de retorno",
          corBadgeBg: "#e0f2fe",
          corBadgeTexto: "#0369a1",
          titulo: "Sua operação comercial ainda está pronta esperando por você",
          saudacao: nome,
          paragrafos: [
            "Faz alguns dias que sua assinatura foi cancelada, e passamos para lembrar que sua identidade visual, modelos próprios, catálogo e clientes continuam intactos na sua conta.",
            "Se o motivo foi volume de uso ou orçamento, você pode reativar no plano <strong>Starter (a partir de R$ 69,90/mês no anual ou R$ 89,90/mês no mensal)</strong> sem perder nada do que já configurou.",
          ],
          destaqueCaixa:
            "<strong>Por que voltar para o PropostaFlow?</strong><br/>• Telemetria de leitura por seção em tempo real<br/>• Aceite digital com hash SHA-256 e rubrica desenhada<br/>• Redação comercial e diagnóstico de funil com IA Gemini",
          ctaTexto: "Fazer nova assinatura",
          ctaUrl: APP_URL,
          mostrarWhatsApp: true,
        }),
        texto: `Olá, ${dest.nome}. Sua conta, modelos e clientes continuam prontos no PropostaFlow. Reative sua assinatura a partir de R$ 69,90/mês no anual em ${APP_URL}.`,
      };

    case "reativacao_10d":
      return {
        assunto: "Volte a fechar propostas com rastreamento ao vivo no PropostaFlow",
        html: montarLayoutHtml({
          badge: "Reative seu painel",
          corBadgeBg: "#ecfdf5",
          corBadgeTexto: "#047857",
          titulo: "Pronto para retomar suas propostas comerciais?",
          saudacao: nome,
          paragrafos: [
            "Enviar PDFs soltos no WhatsApp faz você perder o timing exato em que o cliente está analisando o preço.",
            "Com uma nova assinatura no PropostaFlow, você volta imediatamente a acompanhar cada leitura, receber alertas por e-mail em tempo real e colher aceites digitais com validade jurídica.",
          ],
          destaqueCaixa:
            "<strong>Ativação instantânea:</strong> escolha entre ciclo Mensal (sem fidelidade) ou Anual com <strong>até 22% de economia</strong> e desbloqueie seu painel em segundos via PIX.",
          ctaTexto: "Escolher plano e reativar",
          ctaUrl: APP_URL,
          mostrarWhatsApp: true,
        }),
        texto: `Olá, ${dest.nome}. Volte para o PropostaFlow e retome sua operação comercial com rastreamento ao vivo e aceite digital SHA-256 em ${APP_URL}.`,
      };

    case "pix_abandonado":
      return {
        assunto: `Seu PIX do Plano ${planoAnt} ainda está aguardando no PropostaFlow`,
        html: montarLayoutHtml({
          badge: "Ativação pendente",
          corBadgeBg: "#fef3c7",
          corBadgeTexto: "#b45309",
          titulo: `Falta só concluir o pagamento do seu Plano ${planoAnt}`,
          saudacao: nome,
          paragrafos: [
            `Notamos que você iniciou a contratação do <strong>Plano ${planoAnt}</strong> no PropostaFlow, mas o pagamento ainda não foi confirmado pela Sync Pay.`,
            "Se o QR Code expirou ou você fechou a janela antes de finalizar, basta acessar sua conta e gerar o código novamente em 1 clique — a liberação acontece automaticamente em segundos.",
          ],
          destaqueCaixa:
            "<strong>Precisa de ajuda com o pagamento ou nota fiscal?</strong> Nossa equipe responde na hora pelo WhatsApp (11) 91496-2070 para agilizar sua ativação.",
          ctaTexto: "Concluir minha assinatura",
          ctaUrl: APP_URL,
          mostrarWhatsApp: true,
        }),
        texto: `Olá, ${dest.nome}. Notamos que sua contratação do Plano ${planoAnt} no PropostaFlow ainda está aguardando pagamento. Acesse ${APP_URL} para concluir em segundos ou fale conosco no WhatsApp (11) 91496-2070.`,
      };
  }
}

async function enviarViaResend(
  resendKey: string,
  para: string,
  assunto: string,
  html: string,
  texto: string,
): Promise<boolean> {
  const from =
    Deno.env.get("RESEND_FROM_EMAIL")?.trim() ||
    "PropostaFlow <nao-responda@propostasflow.com.br>";

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [para], subject: assunto, html, text: texto }),
  });

  return resp.ok;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Autenticação restrita: somente pg_cron (x-cron-secret) ou chamadas internas com service_role
    const authHeader = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
    const cronSecret = (req.headers.get("x-cron-secret") || "").trim();

    let autorizado = false;
    if (serviceRoleKey && authHeader && authHeader === serviceRoleKey) {
      autorizado = true;
    } else if (cronSecret) {
      const { data: valido } = await supabaseAdmin.rpc("validar_segredo_cron_interno", {
        p_token: cronSecret,
      });
      autorizado = Boolean(valido);
    }

    if (!autorizado) {
      return jsonResp({ ok: false, erro: "Acesso não autorizado." }, 401);
    }

    const resendKey = Deno.env.get("RESEND_API_KEY")?.trim();
    if (!resendKey) {
      return jsonResp({ ok: false, erro: "RESEND_API_KEY não configurada." }, 503);
    }

    const body = await req.json().catch(() => ({}));
    const acao = String(body.acao || "processar_diario").trim();

    // Disparo imediato quando um assinante cancela o plano
    if (acao === "cancelamento_imediato") {
      const userId = String(body.userId || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const nome = String(body.nome || email.split("@")[0] || "Cliente").trim();
      const planoAnterior = String(body.planoAnterior || "Pro").trim();
      const refCiclo =
        String(body.referenciaCiclo || "").trim() ||
        new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);

      if (!userId || !email) {
        return jsonResp({ ok: false, erro: "Destinatário inválido." }, 400);
      }

      const { data: inserido } = await supabaseAdmin.rpc("registrar_email_ciclo_vida_interno", {
        p_user_id: userId,
        p_email: email,
        p_tipo_email: "cancelamento_imediato",
        p_referencia_ciclo: refCiclo,
      });

      if (!inserido) {
        return jsonResp({ ok: true, jaEnviado: true });
      }

      const conteudo = construirEmail({
        user_id: userId,
        email,
        nome,
        tipo_email: "cancelamento_imediato",
        referencia_ciclo: refCiclo,
        plano_anterior: planoAnterior,
      });

      const ok = await enviarViaResend(resendKey, email, conteudo.assunto, conteudo.html, conteudo.texto);
      return jsonResp({ ok, enviado: ok });
    }

    // Processamento diário automático (avisos de 5d, 3d, 0d do trial + reativação +3d e +10d pós-cancelamento)
    const { data: lista, error: listErr } = await supabaseAdmin.rpc(
      "listar_destinatarios_retencao_interno",
    );

    if (listErr) {
      return jsonResp({ ok: false, erro: listErr.message }, 500);
    }

    const destinatarios: DestinatarioCiclo[] = Array.isArray(lista) ? lista : [];
    let enviados = 0;
    let falhas = 0;

    for (const dest of destinatarios) {
      const conteudo = construirEmail(dest);
      const ok = await enviarViaResend(
        resendKey,
        dest.email,
        conteudo.assunto,
        conteudo.html,
        conteudo.texto,
      );

      if (ok) {
        await supabaseAdmin.rpc("registrar_email_ciclo_vida_interno", {
          p_user_id: dest.user_id,
          p_email: dest.email,
          p_tipo_email: dest.tipo_email,
          p_referencia_ciclo: dest.referencia_ciclo,
        });
        enviados++;
      } else {
        falhas++;
      }
    }

    return jsonResp({
      ok: true,
      analisados: destinatarios.length,
      enviados,
      falhas,
    });
  } catch (err) {
    return jsonResp(
      { ok: false, erro: err instanceof Error ? err.message : "Erro na automação de retenção." },
      500,
    );
  }
});
