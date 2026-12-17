import { supabase } from "./supabase";

export type ConfigRastreamento = {
  metaPixelId: string;
  ga4MeasurementId: string;
  googleAdsId: string;
  googleAdsLabelCadastro: string;
  googleAdsLabelCompra: string;
};

export type DadosUtm = {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  referrer: string;
  capturadoEm: string;
};

const CHAVE_UTM = "pf_utm_origem_v1";
const CHAVE_COMPRAS_ENVIADAS = "pf_compras_rastreadas_v1";

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: any;
    dataLayer?: any[];
    gtag?: (...args: any[]) => void;
  }
}

let configAtiva: ConfigRastreamento = {
  metaPixelId: "",
  ga4MeasurementId: "",
  googleAdsId: "",
  googleAdsLabelCadastro: "",
  googleAdsLabelCompra: "",
};

let inicializado = false;
let metaCarregado = false;
let gtagCarregado = false;

export function capturarUtmsDaUrl(): DadosUtm | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = (params.get("utm_source") || "").trim().slice(0, 120);
    const utmMedium = (params.get("utm_medium") || "").trim().slice(0, 120);
    const utmCampaign = (params.get("utm_campaign") || "").trim().slice(0, 160);
    const utmContent = (params.get("utm_content") || "").trim().slice(0, 160);
    const utmTerm = (params.get("utm_term") || "").trim().slice(0, 160);
    const temUtm = Boolean(utmSource || utmMedium || utmCampaign || utmContent || utmTerm);

    const existenteRaw = localStorage.getItem(CHAVE_UTM);
    if (temUtm) {
      const dados: DadosUtm = {
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        referrer: (document.referrer || "").slice(0, 240),
        capturadoEm: new Date().toISOString(),
      };
      localStorage.setItem(CHAVE_UTM, JSON.stringify(dados));
      return dados;
    }

    if (existenteRaw) {
      return JSON.parse(existenteRaw) as DadosUtm;
    }

    if (document.referrer && !document.referrer.includes(window.location.hostname)) {
      const dadosRef: DadosUtm = {
        utmSource: "",
        utmMedium: "referral",
        utmCampaign: "",
        utmContent: "",
        utmTerm: "",
        referrer: document.referrer.slice(0, 240),
        capturadoEm: new Date().toISOString(),
      };
      localStorage.setItem(CHAVE_UTM, JSON.stringify(dadosRef));
      return dadosRef;
    }
  } catch {
    // ignora storage bloqueado
  }
  return null;
}

export function obterUtmsSalvas(): DadosUtm | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CHAVE_UTM);
    if (!raw) return null;
    return JSON.parse(raw) as DadosUtm;
  } catch {
    return null;
  }
}

export async function salvarUtmsNaConta(ownerId: string): Promise<void> {
  if (!supabase || !ownerId) return;
  const utms = obterUtmsSalvas();
  if (!utms) return;
  if (!utms.utmSource && !utms.utmCampaign && !utms.referrer) return;
  try {
    const { data: existente } = await supabase
      .from("perfis_conta")
      .select("id, utm_source, utm_campaign")
      .eq("owner_id", ownerId)
      .limit(1)
      .maybeSingle();

    if (existente && (existente.utm_source || existente.utm_campaign)) return;

    if (existente?.id) {
      await supabase
        .from("perfis_conta")
        .update({
          utm_source: utms.utmSource,
          utm_medium: utms.utmMedium,
          utm_campaign: utms.utmCampaign,
          utm_content: utms.utmContent,
          utm_term: utms.utmTerm,
          referrer: utms.referrer,
        })
        .eq("id", existente.id);
    }
  } catch {
    // Colunas opcionais: nunca interrompe o carregamento do app
  }
}

function injetarMetaPixel(pixelId: string) {
  const limpo = pixelId.replace(/\D/g, "");
  if (!limpo || limpo.length < 8 || metaCarregado || typeof window === "undefined") return;
  metaCarregado = true;

  const w = window;
  if (!w.fbq) {
    const n: any = function (...args: any[]) {
      if (n.callMethod) {
        n.callMethod.apply(n, args);
      } else {
        n.queue.push(args);
      }
    };
    if (!w._fbq) w._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    w.fbq = n;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  w.fbq("init", limpo);
  w.fbq("track", "PageView");
}

function injetarGoogleTag(ga4Id: string, adsId: string) {
  const ga = /^G-[A-Z0-9]{6,20}$/i.test(ga4Id.trim()) ? ga4Id.trim().toUpperCase() : "";
  const ads = /^AW-[0-9]{6,20}$/i.test(adsId.trim()) ? adsId.trim().toUpperCase() : "";
  const principal = ga || ads;
  if (!principal || gtagCarregado || typeof window === "undefined") return;
  gtagCarregado = true;

  const w = window;
  w.dataLayer = w.dataLayer || [];
  if (!w.gtag) {
    w.gtag = function (...args: any[]) {
      w.dataLayer?.push(args);
    };
  }

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(principal)}`;
  document.head.appendChild(script);

  w.gtag("js", new Date());
  if (ga) w.gtag("config", ga);
  if (ads) w.gtag("config", ads);
}

export function aplicarConfigRastreamento(cfg: Partial<ConfigRastreamento>) {
  configAtiva = {
    metaPixelId: String(cfg.metaPixelId || "").trim(),
    ga4MeasurementId: String(cfg.ga4MeasurementId || "").trim(),
    googleAdsId: String(cfg.googleAdsId || "").trim(),
    googleAdsLabelCadastro: String(cfg.googleAdsLabelCadastro || "").trim(),
    googleAdsLabelCompra: String(cfg.googleAdsLabelCompra || "").trim(),
  };

  if (configAtiva.metaPixelId) {
    injetarMetaPixel(configAtiva.metaPixelId);
  }
  if (configAtiva.ga4MeasurementId || configAtiva.googleAdsId) {
    injetarGoogleTag(configAtiva.ga4MeasurementId, configAtiva.googleAdsId);
  }
}

export async function inicializarRastreamento(): Promise<void> {
  capturarUtmsDaUrl();
  if (inicializado) return;
  inicializado = true;

  // 1. Tenta variáveis de ambiente opcionais primeiro
  const envMeta = String(import.meta.env.VITE_META_PIXEL_ID || "").trim();
  const envGa4 = String(import.meta.env.VITE_GA4_ID || "").trim();
  const envAds = String(import.meta.env.VITE_GOOGLE_ADS_ID || "").trim();
  if (envMeta || envGa4 || envAds) {
    aplicarConfigRastreamento({
      metaPixelId: envMeta,
      ga4MeasurementId: envGa4,
      googleAdsId: envAds,
    });
  }

  // 2. Carrega a configuração salva no Painel do Fundador (se existir no banco)
  if (!supabase) return;
  try {
    const { data, error } = await supabase
      .from("config_rastreamento")
      .select(
        "meta_pixel_id, ga4_measurement_id, google_ads_id, google_ads_label_cadastro, google_ads_label_compra",
      )
      .eq("id", "principal")
      .maybeSingle();

    if (!error && data) {
      aplicarConfigRastreamento({
        metaPixelId: data.meta_pixel_id || envMeta,
        ga4MeasurementId: data.ga4_measurement_id || envGa4,
        googleAdsId: data.google_ads_id || envAds,
        googleAdsLabelCadastro: data.google_ads_label_cadastro || "",
        googleAdsLabelCompra: data.google_ads_label_compra || "",
      });
    }
  } catch {
    // Tabela opcional: falha silenciosa nunca impacta a experiência do usuário
  }
}

export function rastrearCadastroCompleto() {
  if (typeof window === "undefined") return;
  try {
    window.fbq?.("track", "CompleteRegistration", {
      content_name: "Conta Trial 14 dias",
      status: true,
    });
    window.gtag?.("event", "sign_up", { method: "email_otp" });
    if (configAtiva.googleAdsId && configAtiva.googleAdsLabelCadastro) {
      window.gtag?.("event", "conversion", {
        send_to: `${configAtiva.googleAdsId}/${configAtiva.googleAdsLabelCadastro}`,
      });
    }
  } catch {
    // ignora
  }
}

export function rastrearInicioCheckout(params: {
  plano: string;
  ciclo: "mensal" | "anual";
  valor: number;
}) {
  if (typeof window === "undefined") return;
  try {
    const nome = `PropostaFlow ${params.plano.toUpperCase()} (${params.ciclo})`;
    window.fbq?.("track", "InitiateCheckout", {
      content_name: nome,
      value: params.valor,
      currency: "BRL",
    });
    window.gtag?.("event", "begin_checkout", {
      currency: "BRL",
      value: params.valor,
      items: [{ item_id: `${params.plano}_${params.ciclo}`, item_name: nome, price: params.valor, quantity: 1 }],
    });
  } catch {
    // ignora
  }
}

export function rastrearCompraConfirmada(params: {
  plano: string;
  ciclo: "mensal" | "anual";
  valor: number;
  referencia?: string;
}) {
  if (typeof window === "undefined" || params.valor <= 0) return;
  try {
    const chave = params.referencia || `${params.plano}_${params.ciclo}_${params.valor}`;
    const jaEnviadas: string[] = JSON.parse(localStorage.getItem(CHAVE_COMPRAS_ENVIADAS) || "[]");
    if (jaEnviadas.includes(chave)) return;

    const nome = `PropostaFlow ${params.plano.toUpperCase()} (${params.ciclo})`;
    window.fbq?.("track", "Purchase", {
      content_name: nome,
      value: params.valor,
      currency: "BRL",
    });
    window.gtag?.("event", "purchase", {
      transaction_id: chave,
      currency: "BRL",
      value: params.valor,
      items: [{ item_id: `${params.plano}_${params.ciclo}`, item_name: nome, price: params.valor, quantity: 1 }],
    });
    if (configAtiva.googleAdsId && configAtiva.googleAdsLabelCompra) {
      window.gtag?.("event", "conversion", {
        send_to: `${configAtiva.googleAdsId}/${configAtiva.googleAdsLabelCompra}`,
        value: params.valor,
        currency: "BRL",
        transaction_id: chave,
      });
    }

    localStorage.setItem(CHAVE_COMPRAS_ENVIADAS, JSON.stringify([...jaEnviadas.slice(-20), chave]));
  } catch {
    // ignora
  }
}
