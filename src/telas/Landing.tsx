import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Clock,
  Columns3,
  CreditCard,
  Crown,
  Database,
  Eye,
  Flame,
  HelpCircle,
  Link2,
  Lock,
  LogIn,
  MapPin,
  Menu,
  MessageCircle,
  Play,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import {
  CertificadoComplianceMockup,
  HeroDashboardStage,
  InsightsSessaoMockup,
  KanbanPipelineMockup,
  QuatroAbasCriacaoMockup,
} from "../components/landing/MockupsLanding";
import { LogoPropostaFlow } from "../components/LogoPropostaFlow";

type Props = {
  logado: boolean;
  onIrParaApp: (modo?: "entrar" | "criar") => void;
};

const TERMOS_TYPEWRITER = [
  "hora certa.",
  "leitura do preço.",
  "reabertura do sócio.",
  "decisão final.",
];

const PLANOS = [
  {
    nome: "Free",
    subtitulo: "Para freelancers e autônomos organizarem propostas profissionais sem custo.",
    mensal: "Grátis",
    anual: "Grátis",
    detalheCiclo: "",
    destaqueLaranja: false,
    cta: "Começar grátis",
    estiloBotao: "outline" as const,
    limites: [
      ["Áreas de Trabalho", "1"],
      ["Membros", "1"],
      ["Propostas", "20"],
      ["Modelos", "5"],
      ["Produtos & Serviços", "30"],
      ["Clientes", "15"],
      ["Armazenamento", "200 MB"],
      ["Créditos de IA / mês", "20"],
    ],
    recursos: [
      "Identidade visual personalizada",
      "Catálogo de produtos e serviços",
      "Exportação em PDF A4 executivo",
      "Resumo pronto para WhatsApp",
      "Link público com aceite digital",
      "Redator de propostas com IA",
    ],
  },
  {
    nome: "Starter",
    subtitulo: "Para equipes comerciais com rastreio completo, pipeline e aprovação interna.",
    mensal: "R$ 97",
    anual: "R$ 77",
    detalheCiclo: "R$ 924 cobrado anualmente",
    destaqueLaranja: true,
    cta: "Testar grátis",
    estiloBotao: "orange" as const,
    limites: [
      ["Áreas de Trabalho", "3"],
      ["Membros", "15"],
      ["Propostas", "200"],
      ["Modelos", "20"],
      ["Produtos & Serviços", "150"],
      ["Clientes", "200"],
      ["Armazenamento", "2 GB"],
      ["Créditos de IA / mês", "200"],
    ],
    recursos: [
      "Tudo do plano Free",
      "Contagem e alertas de abertura ao vivo",
      "Pipeline Kanban de 6 etapas",
      "Aceite eletrônico com Hash SHA-256",
      "Alçada de aprovação interna",
      "Importação e exportação via CSV",
    ],
  },
  {
    nome: "Pro",
    subtitulo: "Para empresas em escala com múltiplas marcas, insights IA e auditoria completa.",
    mensal: "R$ 249",
    anual: "R$ 199",
    detalheCiclo: "R$ 2.388 cobrado anualmente",
    destaqueLaranja: false,
    cta: "Testar grátis",
    estiloBotao: "brand" as const,
    limites: [
      ["Áreas de Trabalho", "10"],
      ["Membros", "50"],
      ["Propostas", "1.000"],
      ["Modelos", "50"],
      ["Produtos & Serviços", "500"],
      ["Clientes", "500"],
      ["Armazenamento", "10 GB"],
      ["Créditos de IA / mês", "500"],
    ],
    recursos: [
      "Tudo do plano Starter",
      "Diagnóstico comercial com IA",
      "Ocultar selo da plataforma nas propostas",
      "Extração automática de cores da logo",
      "Logs administrativos de acesso e LGPD",
      "Gestão multi-CNPJ independente",
    ],
  },
  {
    nome: "Enterprise",
    subtitulo: "Para operações corporativas que exigem limites sob medida, SLA e domínio próprio.",
    mensal: "R$ 649",
    anual: "R$ 549",
    detalheCiclo: "Cobrança anual corporativa",
    destaqueLaranja: false,
    cta: "Personalizar",
    estiloBotao: "dark" as const,
    limites: [
      ["Áreas de Trabalho", "20+"],
      ["Membros", "100+"],
      ["Propostas", "2.000+"],
      ["Modelos", "100+"],
      ["Produtos & Serviços", "1.000+"],
      ["Clientes", "1.000+"],
      ["Armazenamento", "20 GB+"],
      ["Créditos de IA / mês", "1.000+"],
    ],
    recursos: [
      "Tudo do plano Pro",
      "White Label com domínio próprio CNAME",
      "Disparo de e-mails com SMTP corporativo",
      "Prévia neutra personalizada no WhatsApp",
      " Exportação de auditoria para DPO",
      "Atendimento prioritário e onboarding",
    ],
  },
];

const FAQ_ITENS = [
  {
    p: "Preciso cadastrar cartão de crédito pra começar o teste?",
    r: "Não. Você cria sua conta gratuitamente sem informar cartão de crédito e já pode configurar sua empresa, subir seu logotipo e enviar propostas reais.",
  },
  {
    p: "O que acontece quando o período de avaliação de 14 dias termina?",
    r: "Suas propostas, clientes e catálogo continuam salvos com segurança. Você pode escolher um plano compatível com seu volume ou seguir no plano Free sem perder dados.",
  },
  {
    p: "O meu cliente precisa criar conta ou instalar algo pra abrir a proposta?",
    r: "Não. O cliente abre o link exclusivo direto no celular ou computador, lê a proposta formatada com a sua marca, baixa em PDF se quiser e assina digitalmente em poucos segundos.",
  },
  {
    p: "Como funciona o rastreamento de leitura pós-envio?",
    r: "Cada proposta compartilhada gera um link único criptografado. Sempre que o cliente abre ou reabre o documento, registramos a contagem, data e hora e destacamos propostas quentes no Pipeline.",
  },
  {
    p: "O cliente percebe que a leitura da proposta está sendo acompanhada?",
    r: "Não. Para o seu cliente, a experiência é a de uma página executiva limpa, rápida e responsiva com a identidade visual da sua empresa.",
  },
  {
    p: "A assinatura eletrônica tem validade jurídica real no Brasil?",
    r: "Sim. No aceite, calculamos um código criptográfico único (Hash SHA-256) amarrando itens, valores, data/hora oficial e identificação do signatário, respaldado pela MP 2.200-2/2001 (§ 2º) e Lei 14.063/2020.",
  },
  {
    p: "O sistema atende aos requisitos da LGPD e isolamento entre empresas?",
    r: "Sim. Utilizamos Row Level Security forçado no PostgreSQL, senhas com hash irreversível Bcrypt, servidores em São Paulo e exportação completa de portabilidade em JSON a qualquer momento.",
  },
  {
    p: "Consigo importar meus clientes e produtos que hoje estão em planilha?",
    r: "Sim. Nas abas de Clientes e Produtos & Serviços você importa arquivos CSV em lote, com conversão automática de valores em R$ e detecção de cadastros duplicados.",
  },
  {
    p: "Quantos vendedores ou áreas de trabalho posso adicionar?",
    r: "No Starter você conta com até 3 áreas de trabalho e 15 membros; no Pro até 10 áreas e 50 membros; e no Enterprise os limites são dimensionados sob medida.",
  },
  {
    p: "Como revogo o acesso quando um vendedor sai da equipe?",
    r: "Em Configurações > Equipe & Convites você suspende ou remove o acesso em um clique, mantendo todo o histórico de propostas e clientes preservado na empresa.",
  },
  {
    p: "Como funcionam os recursos de Inteligência Artificial?",
    r: "A IA auxilia em três frentes: redação persuasiva de apresentação e escopo no editor, extração automática da paleta de cores do seu logotipo e diagnóstico comercial na aba de Insights.",
  },
  {
    p: "Tem integração direta com WhatsApp?",
    r: "Sim. Toda proposta gera automaticamente uma mensagem executiva formatada com resumo de valores, validade e link interativo pronta para disparo em um clique no WhatsApp do cliente.",
  },
  {
    p: "Existe desconto na contratação anual?",
    r: "Sim. Optando pelo ciclo anual você economiza 20% em relação à mensalidade avulsa em qualquer plano pago.",
  },
  {
    p: "Posso cancelar ou mudar de plano quando quiser?",
    r: "Sim, sem fidelidade forçada nem multa no plano mensal. E você pode exportar 100% dos seus dados estruturados quando desejar.",
  },
];

const MARQUEE_FRASES = [
  "VENDER FICOU MAIS FÁCIL",
  "RASTREIO PÓS-ENVIO",
  "PIPELINE EM TEMPO REAL",
  "ACEITE COM HASH SHA-256",
  "COMPLIANCE LGPD NATIVO",
  "HOSPEDADO EM SÃO PAULO",
  "MULTI-EMPRESA ISOLADO",
];

type DocLegal = "termos" | "privacidade" | "reembolso" | null;

export function Landing({ logado, onIrParaApp }: Props) {
  const [menuMobile, setMenuMobile] = useState(false);
  const [rolou, setRolou] = useState(false);
  const [secaoAtiva, setSecaoAtiva] = useState("inicio");
  const [ciclo, setCiclo] = useState<"mensal" | "anual">("mensal");
  const [visaoPlano, setVisaoPlano] = useState<"limites" | "recursos">("limites");
  const [faqAberta, setFaqAberta] = useState<number | null>(0);
  const [docLegal, setDocLegal] = useState<DocLegal>(null);
  const [chatAberto, setChatAberto] = useState(false);

  // Typewriter state
  const [termoIdx, setTermoIdx] = useState(0);
  const [subTexto, setSubTexto] = useState(TERMOS_TYPEWRITER[0]);
  const [apagando, setApagando] = useState(false);

  useEffect(() => {
    const aoRolar = () => {
      setRolou(window.scrollY > 14);
      const ids = ["inicio", "tracking", "pipeline", "criacao", "compliance", "precos", "faq"];
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i]);
        if (el && el.getBoundingClientRect().top <= 160) {
          setSecaoAtiva(ids[i]);
          break;
        }
      }
    };
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzido) return;

    const alvo = TERMOS_TYPEWRITER[termoIdx];
    let delay = apagando ? 38 : 68;

    if (!apagando && subTexto === alvo) {
      delay = 2200;
      const t = setTimeout(() => setApagando(true), delay);
      return () => clearTimeout(t);
    }

    if (apagando && subTexto === "") {
      setApagando(false);
      setTermoIdx((i) => (i + 1) % TERMOS_TYPEWRITER.length);
      return;
    }

    const t = setTimeout(() => {
      setSubTexto((atual) =>
        apagando ? alvo.slice(0, atual.length - 1) : alvo.slice(0, atual.length + 1),
      );
    }, delay);
    return () => clearTimeout(t);
  }, [subTexto, apagando, termoIdx]);

  const irParaPlanos = () => {
    document.getElementById("precos")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-slate-950 selection:bg-[#0284c7] selection:text-white">
      {/* ====================================================================
          0. STICKY TOP NAVBAR
          ==================================================================== */}
      <header
        className={`sticky top-0 z-50 transition-colors duration-200 ${
          rolou
            ? "border-b border-slate-200/90 bg-white/95 shadow-[0_2px_16px_-6px_rgba(15,23,42,0.08)] backdrop-blur-xl"
            : "border-b border-transparent bg-white/85 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex shrink-0 items-center" aria-label="PropostaFlow">
            <LogoPropostaFlow variante="horizontal" fundo="claro" className="h-8 w-auto sm:h-9" />
          </a>

          <nav
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex"
            aria-label="Navegação principal"
          >
            {[
              ["inicio", "Início"],
              ["tracking", "Tracking"],
              ["pipeline", "Pipeline"],
              ["criacao", "Criação"],
              ["compliance", "Compliance"],
              ["precos", "Preços"],
              ["faq", "FAQ"],
            ].map(([id, rotulo]) => {
              const ativo = secaoAtiva === id;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  className={`relative py-1 transition-colors duration-150 ${
                    ativo ? "font-semibold text-slate-950" : "hover:text-slate-950"
                  }`}
                >
                  {rotulo}
                  {ativo && (
                    <span
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#0284c7]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 sm:flex">
            {logado ? (
              <button
                type="button"
                onClick={() => onIrParaApp("entrar")}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0284c7] px-5 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-90"
              >
                <span>Abrir meu painel</span>
                <ArrowUpRight size={16} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onIrParaApp("entrar")}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50"
                >
                  <span>Entrar</span>
                  <LogIn size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onIrParaApp("criar")}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0284c7] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-6px_rgba(2,132,199,0.45)] transition-opacity duration-150 hover:opacity-90"
                >
                  <span>Testar grátis</span>
                  <ArrowUpRight size={15} />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={menuMobile ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuMobile}
            onClick={() => setMenuMobile((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 sm:hidden"
          >
            {menuMobile ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {menuMobile && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 sm:hidden">
            <div className="flex flex-col space-y-3 text-sm font-medium text-slate-700">
              {[
                ["#tracking", "Tracking"],
                ["#pipeline", "Pipeline"],
                ["#criacao", "Criação & IA"],
                ["#compliance", "Compliance"],
                ["#precos", "Preços"],
                ["#faq", "FAQ"],
              ].map(([href, rot]) => (
                <a key={href} href={href} onClick={() => setMenuMobile(false)}>
                  {rot}
                </a>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onIrParaApp("entrar")}
                  className="h-10 rounded-full border border-slate-200 font-semibold text-slate-900"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => onIrParaApp("criar")}
                  className="h-10 rounded-full bg-[#0284c7] font-semibold text-white"
                >
                  Testar grátis
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ====================================================================
            1. HERO SECTION + TYPEWRITER H1 + FLOATING 3D DASHBOARD STAGE
            ==================================================================== */}
        <section
          id="inicio"
          className="pf-hero-grid relative -mt-[68px] overflow-hidden pb-20 pt-[122px] sm:pb-28 sm:pt-[142px]"
        >
          {/* Ambient radial glow top-right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-20 h-[560px] w-[560px] rounded-full opacity-75 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(14, 165, 233, 0.22) 0%, rgba(16, 185, 129, 0.08) 45%, transparent 72%)",
            }}
          />

          <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/80 bg-white/95 px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-sm">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-100 text-[#0284c7]">
                  <Zap size={12} />
                </span>
                <span>Vender ficou mais previsível</span>
              </div>

              <h1 className="mt-6 text-[clamp(2.45rem,5.8vw,4.55rem)] font-extrabold leading-[1.06] tracking-[-0.035em] text-slate-950">
                <span className="block">
                  Fique sabendo <span className="text-[#0284c7]">de tudo.</span>
                </span>
                <span className="mt-1 block">
                  Ligue na{" "}
                  <span className="text-[#0ea5e9]">
                    {subTexto}
                    <span className="pf-cursor" aria-hidden="true" />
                  </span>
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                A plataforma onde equipes e empresas criam, enviam e fecham propostas sabendo
                exatamente o que o cliente leu. Rastreamento ao vivo, pipeline e assinatura
                eletrônica com validade jurídica.
              </p>

              {/* CTA Pair */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0284c7] px-7 text-base font-semibold text-white shadow-[0_14px_32px_-8px_rgba(2,132,199,0.5)] transition-opacity duration-150 hover:opacity-90"
                >
                  <span>{logado ? "Abrir meu painel" : "Testar grátis"}</span>
                  <ArrowUpRight size={18} />
                </button>

                <button
                  type="button"
                  onClick={irParaPlanos}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-200 bg-white px-7 text-base font-semibold text-slate-900 shadow-sm transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50"
                >
                  <span>Conheça os Planos</span>
                  <Crown size={17} className="text-amber-500" />
                </button>
              </div>

              {/* 3 Reassurance Micro-Pills */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-slate-600">
                {[
                  [ShieldCheck, "Não precisa de cartão de crédito"],
                  [Clock, "Teste por 14 dias"],
                  [Sparkles, "Todos os recursos liberados"],
                ].map(([Icone, texto]: any) => (
                  <span
                    key={texto}
                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/70 bg-sky-50/60 px-3.5 py-1.5 text-slate-700"
                  >
                    <Icone size={13} className="text-[#0284c7]" />
                    <span>{texto}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-14 sm:mt-16">
              <HeroDashboardStage onCta={() => onIrParaApp(logado ? "entrar" : "criar")} />
            </div>
          </div>
        </section>

        {/* ====================================================================
            2. POST-SEND INTELLIGENCE & SESSION REPLAY (#tracking)
            ==================================================================== */}
        <section
          id="tracking"
          className="scroll-mt-20 border-t border-slate-100 bg-white py-20 sm:py-28"
        >
          <div className="mx-auto grid max-w-[1280px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="min-w-0 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/70 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0284c7]">
                <Eye size={13} /> INTELIGÊNCIA PÓS-ENVIO
              </span>

              <h2 className="mt-4 text-3xl font-extrabold leading-[1.06] tracking-[-0.035em] text-slate-950 sm:text-5xl">
                Veja a proposta como o cliente viu.
              </h2>

              <p className="mt-5 text-base leading-relaxed text-slate-600">
                Chega de mandar PDF no WhatsApp e ficar esperando no escuro. Você descobre quanto
                tempo o cliente passou no bloco de investimento, de qual aparelho abriu e aborda no
                momento exato da decisão.
              </p>

              <ul className="mt-8 space-y-4">
                {[
                  [Play, "Replay interativo da leitura do cliente"],
                  [TrendingUp, "Engajamento por seção: onde a atenção parou"],
                  [MapPin, "De onde, quando e em qual dispositivo abriu"],
                  [Bell, "Alerta imediato no instante em que reabre"],
                ].map(([Icone, texto]: any) => (
                  <li key={texto} className="flex items-center gap-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-50 text-[#0284c7]">
                      <Icone size={15} />
                    </span>
                    <span className="border-b border-slate-200 pb-2 text-sm font-semibold text-slate-900 sm:text-base">
                      {texto}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-9">
                <button
                  type="button"
                  onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0284c7] px-7 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(2,132,199,0.45)] transition-opacity duration-150 hover:opacity-90"
                >
                  <span>Testar grátis por 14 dias</span>
                  <ArrowUpRight size={16} />
                </button>
                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <CreditCard size={13} /> Sem cartão de crédito · cancele quando quiser
                </p>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <InsightsSessaoMockup />
            </div>
          </div>
        </section>

        {/* ====================================================================
            3. CONNECTED WORKFLOW 3-PILLAR STACK ("TUDO CONECTADO")
            ==================================================================== */}
        <section className="pf-col-grid border-t border-slate-100 bg-[#fbfdff] py-20 sm:py-28">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0284c7]">
                <Link2 size={13} /> TUDO CONECTADO
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Crie, gerencie e feche sem trocar de ferramenta no meio.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-slate-600">
                Substitua o editor de texto improvisado, a planilha paralela e a cobrança manual por
                um fluxo comercial único.
              </p>
            </div>

            <div className="mx-auto mt-14 max-w-2xl">
              {[
                {
                  Icone: Zap,
                  titulo: "Crie em minutos, com a sua cara",
                  texto:
                    "Modelos prontos da empresa, catálogo com cálculo automático de descontos e recorrência mensal, extração de cores da logo por IA e documento A4 ao vivo.",
                },
                {
                  Icone: Columns3,
                  titulo: "Gerencie sem perder ninguém de vista",
                  texto:
                    "Pipeline Kanban de 6 etapas, alçada de aprovação interna antes do envio para descontos elevados e visão consolidada por empresa ou vendedor.",
                },
                {
                  Icone: ShieldCheck,
                  titulo: "Feche com peso jurídico real",
                  texto:
                    "Assinatura eletrônica com Hash SHA-256 gravado na aprovação, trilha completa de auditoria, conformidade LGPD nativa e servidores em São Paulo.",
                },
              ].map(({ Icone, titulo, texto }, idx) => (
                <div key={titulo} className="flex flex-col items-center">
                  {idx > 0 && (
                    <div
                      aria-hidden="true"
                      className="h-7 w-[2px] bg-gradient-to-b from-sky-200 to-[#0284c7]"
                    />
                  )}
                  <article className="w-full rounded-2xl border border-sky-200/80 bg-gradient-to-br from-white via-white to-sky-50/60 p-7 shadow-[0_16px_40px_-20px_rgba(2,132,199,0.18)]">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0284c7] text-white shadow-sm">
                      <Icone size={20} />
                    </span>
                    <h3 className="mt-5 text-xl font-extrabold tracking-tight text-slate-950">
                      {titulo}
                    </h3>
                    <div className="mt-2.5 h-0.5 w-7 bg-[#0284c7]" aria-hidden="true" />
                    <p className="mt-3.5 text-base leading-relaxed text-slate-600">{texto}</p>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ====================================================================
            4. REAL-TIME SALES PIPELINE: 4 CONNECTED STEPS + 6-COLUMN KANBAN
            ==================================================================== */}
        <section
          id="pipeline"
          className="scroll-mt-20 border-t border-slate-100 bg-white py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0284c7]">
                <Columns3 size={13} /> FUNIL EM TEMPO REAL
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Vendedor enxerga seu pipeline. Gestor enxerga o time inteiro.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Cada abertura e aceite atualizam os indicadores na hora, sem precisar alimentar CRM
                manualmente no fim do dia.
              </p>
            </div>

            {/* 4 Connected Steps Row */}
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [
                  "01 · Sem proposta perdida",
                  "Aposente as planilhas soltas: toda proposta emitida já nasce posicionada no funil.",
                ],
                [
                  "02 · Atualiza sozinho",
                  "Quando o cliente abre ou assina o link, a etapa, o score e os totais mudam ao vivo.",
                ],
                [
                  "03 · Sabe quando ligar",
                  "Filtre propostas quentes (2+ leituras) e orçamentos que vencem nas próximas horas.",
                ],
                [
                  "04 · Decide com números",
                  "Ticket médio, volume ativo e taxa de conversão calculados automaticamente por período.",
                ],
              ].map(([titulo, desc], idx) => (
                <div key={titulo} className="relative">
                  <div className="h-full rounded-2xl border border-slate-200/90 bg-slate-50/50 p-5">
                    <p className="text-base font-bold text-slate-950">{titulo}</p>
                    <div className="mt-2 h-0.5 w-6 bg-[#0284c7]" aria-hidden="true" />
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{desc}</p>
                  </div>
                  {idx < 3 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-sky-200 bg-white text-[#0284c7] shadow-sm lg:flex"
                    >
                      <ArrowRight size={12} />
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-10">
              <KanbanPipelineMockup />
            </div>
          </div>
        </section>

        {/* ====================================================================
            5. INTERACTIVE 4-TAB CREATION & BRANDING STAGE (#criacao)
            ==================================================================== */}
        <section
          id="criacao"
          className="pf-col-grid scroll-mt-20 border-t border-slate-100 bg-[#fbfdff] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0284c7]">
                <Zap size={13} /> DA IDENTIDADE AO ACEITE
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Proposta com cara de marca. Pronta antes do café esfriar.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Branding aplicado em todas as páginas, modelos prontos, catálogo CSV e IA para
                rascunhar. O comercial para de brigar com formatação e foca no fechamento.
              </p>
            </div>

            <QuatroAbasCriacaoMockup />
          </div>
        </section>

        {/* ====================================================================
            6. LEGAL VALIDITY, CRYPTOGRAPHIC E-SIGNATURE & LGPD (#compliance)
            ==================================================================== */}
        <section
          id="compliance"
          className="scroll-mt-20 border-t border-slate-100 bg-white py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0284c7]">
                <ShieldCheck size={13} /> ACEITE COM PROVA JURÍDICA
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Sua proposta com peso jurídico real.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Troque o informal "ok, fechado" perdido no chat por um comprovante criptográfico
                imutável do escopo, valores e condições aceitas.
              </p>
            </div>

            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="space-y-6 lg:col-span-6">
                {[
                  {
                    Icone: ShieldCheck,
                    titulo: "Assinatura eletrônica com Hash SHA-256 + Timestamp",
                    texto:
                      "No aceite, o servidor gera uma impressão digital única do conteúdo, valores e identificação do signatário, em plena conformidade com a MP 2.200-2/2001 (§ 2º) e Lei 14.063/2020.",
                  },
                  {
                    Icone: Lock,
                    titulo: "LGPD nativo, senhas Bcrypt e isolamento estrito",
                    texto:
                      "Políticas FORCE RLS garantem que nenhum usuário acesse dados de terceiros. Inclui exportação completa de portabilidade em JSON a qualquer momento.",
                  },
                  {
                    Icone: Database,
                    titulo: "Logs administrativos e trilha de auditoria",
                    texto:
                      "Histórico cronológico completo de criações, edições, aprovações internas, aberturas de links públicos e aceites assinados.",
                  },
                  {
                    Icone: Server,
                    titulo: "Infraestrutura 100% no Brasil (São Paulo)",
                    texto:
                      "Banco de dados e armazenamento de arquivos operam integralmente na região brasileira sa-east-1 para mínima latência e conformidade regulatória.",
                  },
                ].map(({ Icone, titulo, texto }) => (
                  <div key={titulo} className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-[#0284c7]">
                      <Icone size={18} />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-950">{titulo}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{texto}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-6">
                <CertificadoComplianceMockup />
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            7. PRICING PLANS WITH DUAL SEGMENTED TOGGLES (#precos)
            ==================================================================== */}
        <section
          id="precos"
          className="pf-col-grid scroll-mt-20 border-t border-slate-100 bg-[#fbfdff] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0284c7]">
                <Rocket size={13} /> COMECE A FECHAR MAIS HOJE
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Free pra sempre. Pro pra fechar mais.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                O plano certo para cada momento do seu time. Comece grátis e evolua quando quiser,
                sem multa nem letra miúda.
              </p>

              {/* Dual Segmented Pill Controls */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <div
                  role="group"
                  aria-label="Ciclo de pagamento"
                  className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1 text-xs shadow-sm"
                >
                  <button
                    type="button"
                    aria-pressed={ciclo === "mensal"}
                    onClick={() => setCiclo("mensal")}
                    className={`h-8 rounded-full px-4 font-semibold transition-colors duration-150 ${
                      ciclo === "mensal"
                        ? "bg-[#0284c7] text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Mensal
                  </button>
                  <button
                    type="button"
                    aria-pressed={ciclo === "anual"}
                    onClick={() => setCiclo("anual")}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full px-4 font-semibold transition-colors duration-150 ${
                      ciclo === "anual"
                        ? "bg-[#0284c7] text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    <span>Anual</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        ciclo === "anual"
                          ? "bg-white/20 text-white"
                          : "bg-emerald-500 text-white"
                      }`}
                    >
                      Economize
                    </span>
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Alternar entre limites e recursos"
                  className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1 text-xs shadow-sm"
                >
                  <button
                    type="button"
                    aria-pressed={visaoPlano === "limites"}
                    onClick={() => setVisaoPlano("limites")}
                    className={`h-8 rounded-full px-4 font-semibold transition-colors duration-150 ${
                      visaoPlano === "limites"
                        ? "bg-[#0284c7] text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Limites
                  </button>
                  <button
                    type="button"
                    aria-pressed={visaoPlano === "recursos"}
                    onClick={() => setVisaoPlano("recursos")}
                    className={`h-8 rounded-full px-4 font-semibold transition-colors duration-150 ${
                      visaoPlano === "recursos"
                        ? "bg-[#0284c7] text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Recursos
                  </button>
                </div>
              </div>
            </div>

            {/* 4-Column Pricing Cards */}
            <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {PLANOS.map((plano) => {
                const preco = ciclo === "anual" ? plano.anual : plano.mensal;
                return (
                  <div
                    key={plano.nome}
                    className={`relative flex flex-col justify-between rounded-2xl border bg-white p-6 transition-shadow duration-150 ${
                      plano.destaqueLaranja
                        ? "border-orange-400 shadow-[0_24px_55px_-16px_rgba(249,115,22,0.22)] ring-1 ring-orange-400/40"
                        : "border-slate-200/90 shadow-sm"
                    }`}
                  >
                    {plano.destaqueLaranja && (
                      <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-orange-500 px-3.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                        <Crown size={11} /> Mais escolhido
                      </span>
                    )}

                    <div>
                      <h3 className="text-lg font-extrabold text-slate-950">{plano.nome}</h3>
                      <p className="mt-2 min-h-[54px] text-xs leading-relaxed text-slate-500">
                        {plano.subtitulo}
                      </p>

                      <div className="mt-5 tabular-nums">
                        {plano.nome === "Enterprise" && (
                          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                            A partir de · Personalizável
                          </p>
                        )}
                        <div className="flex items-baseline gap-1">
                          <span
                            className={`text-3xl font-extrabold tracking-tight ${
                              preco === "Grátis" ? "text-[#0284c7]" : "text-slate-950"
                            }`}
                          >
                            {preco}
                          </span>
                          {preco !== "Grátis" && (
                            <span className="text-xs font-medium text-slate-500">/mês</span>
                          )}
                        </div>
                        <p className="mt-1 min-h-[16px] text-[11px] text-slate-400">
                          {preco === "Grátis"
                            ? "Sem prazo de expiração"
                            : ciclo === "anual"
                              ? plano.detalheCiclo
                              : "Cobrança mensal sem fidelidade"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onIrParaApp("criar")}
                        className={`mt-5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-opacity duration-150 hover:opacity-90 ${
                          plano.estiloBotao === "orange"
                            ? "bg-orange-500 text-white shadow-sm"
                            : plano.estiloBotao === "brand"
                              ? "bg-[#0284c7] text-white shadow-sm"
                              : plano.estiloBotao === "dark"
                                ? "bg-[#0A1124] text-white"
                                : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                        }`}
                      >
                        {(plano.estiloBotao === "orange" || plano.estiloBotao === "brand") && (
                          <Crown size={13} />
                        )}
                        {plano.estiloBotao === "dark" && <Rocket size={13} />}
                        <span>{plano.cta}</span>
                      </button>

                      {visaoPlano === "limites" ? (
                        <dl className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs tabular-nums">
                          {plano.limites.map(([rotulo, qtd]) => (
                            <div key={rotulo} className="flex items-center justify-between">
                              <dt className="text-slate-500">{rotulo}</dt>
                              <dd className="font-bold text-slate-900">{qtd}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        <ul className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-700">
                          {plano.recursos.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <Check size={14} className="mt-0.5 shrink-0 text-[#0284c7]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ====================================================================
            8. 14-QUESTION FAQ ACCORDION (#faq)
            ==================================================================== */}
        <section id="faq" className="scroll-mt-20 border-t border-slate-100 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/80 px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#0284c7]">
                <HelpCircle size={13} /> PERGUNTAS FREQUENTES
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Pra cada dúvida, uma resposta direta.
              </h2>
              <p className="mt-3 text-sm text-slate-500">
                Quer testar na prática antes de decidir?{" "}
                <button
                  type="button"
                  onClick={() => onIrParaApp("criar")}
                  className="font-semibold text-[#0284c7] hover:underline"
                >
                  Crie sua conta grátis em 1 minuto.
                </button>
              </p>
            </div>

            <div className="mt-12 space-y-2.5">
              {FAQ_ITENS.map((item, idx) => {
                const aberta = faqAberta === idx;
                return (
                  <div
                    key={item.p}
                    className="overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-[0_2px_10px_-4px_rgba(15,23,42,0.05)]"
                  >
                    <button
                      type="button"
                      aria-expanded={aberta}
                      onClick={() => setFaqAberta(aberta ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 sm:text-[15px]"
                    >
                      <span>{item.p}</span>
                      <ChevronDown
                        size={17}
                        className={`shrink-0 text-slate-400 transition-transform duration-150 ${
                          aberta ? "rotate-180 text-[#0284c7]" : ""
                        }`}
                      />
                    </button>
                    {aberta && (
                      <p className="border-t border-slate-100 px-5 pb-4 pt-3.5 text-sm leading-relaxed text-slate-600">
                        {item.r}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ====================================================================
            9A. HORIZONTAL SPARKLE MARQUEE STRIP
            ==================================================================== */}
        <div className="overflow-hidden border-y border-slate-200/80 bg-slate-50/70 py-3.5">
          <div className="pf-marquee-track items-center gap-8 px-4 text-xs font-bold tracking-wider text-slate-600">
            {[...MARQUEE_FRASES, ...MARQUEE_FRASES].map((frase, i) => (
              <span key={`${frase}-${i}`} className="inline-flex shrink-0 items-center gap-8">
                <span>{frase}</span>
                <Sparkles size={13} className="text-[#0284c7]" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
      </main>

      {/* ======================================================================
          9B & 9C. FINAL CLOSING CTA + MINIMALIST CENTERED FOOTER + GIANT WORDMARK
          ====================================================================== */}
      <footer className="pf-hero-grid relative overflow-hidden bg-white pt-20 sm:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-8 h-80 w-[680px] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(14, 165, 233, 0.22) 0%, rgba(16, 185, 129, 0.08) 55%, transparent 75%)",
          }}
        />

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-[clamp(2.35rem,5.8vw,4.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-slate-950">
            Pronto pra fechar mais?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
            Tudo num só lugar para você apresentar melhor e abordar na hora certa. Sem cartão de
            crédito, sem amarra e sem mandar proposta no escuro.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0284c7] px-8 text-base font-semibold text-white shadow-[0_14px_30px_-8px_rgba(2,132,199,0.5)] transition-opacity duration-150 hover:opacity-90"
            >
              <span>{logado ? "Abrir meu painel" : "Testar grátis"}</span>
              <ArrowUpRight size={18} />
            </button>
            <button
              type="button"
              onClick={irParaPlanos}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-200 bg-white px-7 text-base font-semibold text-slate-900 shadow-sm transition-colors duration-150 hover:bg-slate-50"
            >
              <span>Conheça os Planos</span>
              <Crown size={17} className="text-amber-500" />
            </button>
          </div>

          {/* Legal Pills Row */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-2.5 border-t border-slate-200/80 pt-10 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => setDocLegal("termos")}
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 hover:border-slate-300 hover:text-slate-950"
            >
              Termos de Uso
            </button>
            <button
              type="button"
              onClick={() => setDocLegal("privacidade")}
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 hover:border-slate-300 hover:text-slate-950"
            >
              Política de Privacidade
            </button>
            <button
              type="button"
              onClick={() => setDocLegal("reembolso")}
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 hover:border-slate-300 hover:text-slate-950"
            >
              Política de Reembolso
            </button>
          </div>

          {/* Centered Brand Logo + Copyright */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3">
            <LogoPropostaFlow variante="horizontal" fundo="claro" className="h-9 w-auto" />
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} PropostaFlow · Feito e hospedado no Brasil (São Paulo)
            </p>
          </div>
        </div>

        {/* Cropped Giant Bottom Wordmark */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-10 select-none overflow-hidden text-center"
        >
          <p className="-mb-[0.22em] text-[clamp(3.6rem,13.2vw,11.5rem)] font-extrabold leading-none tracking-[-0.05em] text-slate-900/[0.04]">
            PROPOSTAFLOW
          </p>
        </div>
      </footer>

      {/* ======================================================================
          FLOATING QUICK-ACTION WIDGET (BOTTOM RIGHT)
          ====================================================================== */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatAberto && (
          <div className="mb-3 w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#0A1124] px-4 py-3 text-white">
              <span className="text-xs font-bold">Comece em 60 segundos</span>
              <button
                type="button"
                onClick={() => setChatAberto(false)}
                aria-label="Fechar janela rápida"
                className="text-slate-400 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>
            <div className="space-y-3 p-4 text-xs text-slate-600">
              <p className="leading-relaxed">
                Teste todos os recursos Pro por <strong>14 dias sem cartão</strong> ou acesse sua
                conta existente.
              </p>
              <button
                type="button"
                onClick={() => onIrParaApp("criar")}
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0284c7] font-bold text-white hover:opacity-90"
              >
                <span>Criar conta grátis</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setChatAberto((v) => !v)}
          aria-label="Atendimento rápido PropostaFlow"
          className="ml-auto flex h-13 w-13 items-center justify-center rounded-full bg-[#0284c7] p-3.5 text-white shadow-[0_14px_30px_-6px_rgba(2,132,199,0.55)] transition-transform duration-150 hover:scale-105"
        >
          <MessageCircle size={22} />
        </button>
      </div>

      {/* ======================================================================
          MODAL DE TERMOS / PRIVACIDADE / REEMBOLSO
          ====================================================================== */}
      {docLegal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDocLegal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold">
                {docLegal === "termos" && "Termos de Uso · PropostaFlow"}
                {docLegal === "privacidade" && "Política de Privacidade e LGPD"}
                {docLegal === "reembolso" && "Política de Cancelamento e Reembolso"}
              </h3>
              <button
                type="button"
                onClick={() => setDocLegal(null)}
                className="text-slate-400 hover:text-slate-900"
              >
                <X size={17} />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-600">
              {docLegal === "termos" && (
                <>
                  <p>
                    O PropostaFlow fornece infraestrutura em nuvem para elaboração, envio,
                    rastreamento e formalização eletrônica de propostas comerciais B2B.
                  </p>
                  <p>
                    Cada titular é integralmente proprietário das propostas, marcas, catálogos e
                    dados cadastrais inseridos em suas áreas de trabalho, protegidos por isolamento
                    individual no banco de dados.
                  </p>
                </>
              )}
              {docLegal === "privacidade" && (
                <>
                  <p>
                    Operamos em conformidade com a Lei Geral de Proteção de Dados (Lei 13.709/2018),
                    com custódia primária em São Paulo (sa-east-1), senhas sob hash irreversível
                    Bcrypt e políticas restritivas de acesso por titular (FORCE RLS).
                  </p>
                  <p>
                    Você pode exportar 100% dos seus registros em formato estruturado JSON a
                    qualquer momento em Configurações &gt; Segurança &amp; LGPD.
                  </p>
                </>
              )}
              {docLegal === "reembolso" && (
                <>
                  <p>
                    Novas contas contam com período gratuito para avaliação real da plataforma sem
                    exigência de cartão de crédito.
                  </p>
                  <p>
                    Em contratações pagas, respeitamos integralmente o direito de arrependimento em
                    até 7 dias corridos (art. 49 do CDC), além de cancelamento livre sem multa nos
                    ciclos mensais.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
