import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  Check,
  ChevronDown,
  Clock,
  Database,
  Eye,
  FileWarning,
  Lock,
  Menu,
  MessageCircle,
  Server,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  CertificadoComplianceMockup,
  ConstrutorInterativoMockup,
  HeroConsoleMockup,
  KanbanPipelineMockup,
  RastreamentoMockup,
} from "../components/landing/MockupsLanding";

type Props = {
  logado: boolean;
  onIrParaApp: (modo?: "entrar" | "criar") => void;
};

const FRASES_HERO = [
  {
    antes: "Crie propostas com sua marca, ",
    destaque: "saiba quando abriram",
    depois: " e feche mais negócios.",
  },
  {
    antes: "Pare de mandar PDF solto ",
    destaque: "e esperar no escuro",
    depois: " sem saber se o cliente leu.",
  },
  {
    antes: "Do catálogo salvo ao ",
    destaque: "aceite com hash SHA-256",
    depois: " em menos de dois minutos.",
  },
] as const;

const SEGMENTOS_TICKER = [
  "Consultorias empresariais",
  "Agências de marketing",
  "Software houses e TI",
  "Arquitetura e engenharia",
  "Escritórios contábeis",
  "Advocacia corporativa",
  "Energia solar",
  "Produção de eventos",
  "Clínicas e saúde",
  "Automação comercial",
  "Treinamentos B2B",
  "Comunicação visual",
];

const PLANOS = [
  {
    nome: "Grátis",
    subtitulo: "Para autônomos e pequenas operações organizarem suas propostas.",
    mensal: "Grátis",
    anual: "Grátis",
    detalheAnual: "Sem prazo de expiração",
    destaque: false,
    cta: "Começar grátis",
    estiloBotao: "outline" as const,
    recursos: [
      "Identidade visual personalizada",
      "Catálogo de serviços e clientes",
      "Exportação em PDF A4 executivo",
      "Resumo pronto para WhatsApp",
      "Assistente comercial estruturado",
    ],
    limites: [
      "1 empresa configurada",
      "Até 15 propostas ativas",
      "Até 3 modelos próprios",
      "Até 30 itens no catálogo",
      "Até 25 clientes salvos",
    ],
  },
  {
    nome: "Starter",
    subtitulo: "Para equipes e negócios que vendem toda semana e precisam de rastreio.",
    mensal: "R$ 89",
    anual: "R$ 69",
    detalheAnual: "R$ 828 cobrado anualmente",
    destaque: true,
    cta: "Testar Starter grátis",
    estiloBotao: "primary" as const,
    recursos: [
      "Link público exclusivo por proposta",
      "Contagem de aberturas em tempo real",
      "Aceite digital com hash SHA-256",
      "Pipeline Kanban + Ticket médio",
      "Recorrência Setup + Mensalidade",
    ],
    limites: [
      "Até 3 empresas isoladas",
      "Até 200 propostas por mês",
      "Até 20 modelos próprios",
      "Até 150 itens no catálogo",
      "Até 200 clientes salvos",
    ],
  },
  {
    nome: "Pro",
    subtitulo: "Para agências, consultorias e grupos com múltiplas marcas em escala.",
    mensal: "R$ 219",
    anual: "R$ 179",
    detalheAnual: "R$ 2.148 cobrado anualmente",
    destaque: false,
    cta: "Começar no Pro",
    estiloBotao: "dark" as const,
    recursos: [
      "Multi-empresa completo sem fricção",
      "Trilha de auditoria detalhada",
      "Alertas de propostas a vencer",
      "Redação comercial com I.A. na nuvem",
      "Suporte prioritário em português",
    ],
    limites: [
      "Até 10 empresas isoladas",
      "Até 1.000 propostas por mês",
      "Modelos próprios ilimitados",
      "Catálogo de itens ilimitado",
      "Base de clientes ilimitada",
    ],
  },
  {
    nome: "Enterprise",
    subtitulo: "Para operações corporativas com alto volume e governança dedicada.",
    mensal: "R$ 549",
    anual: "R$ 449",
    detalheAnual: "Plano corporativo anual",
    destaque: false,
    cta: "Criar conta corporativa",
    estiloBotao: "outline" as const,
    recursos: [
      "Tudo do plano Pro liberado",
      "Múltiplas unidades e filiais",
      "Auditoria estendida de eventos",
      "Acompanhamento de implantação",
      "Atendimento dedicado",
    ],
    limites: [
      "25+ empresas isoladas",
      "Propostas ilimitadas",
      "Modelos e catálogos ilimitados",
      "Armazenamento expandido de logos",
      "SLA prioritário",
    ],
  },
];

const FAQ_ITENS = [
  {
    p: "Preciso cadastrar cartão de crédito para criar minha conta e testar?",
    r: "Não. Você cria sua conta gratuitamente em menos de um minuto, configura sua empresa com logotipo e cores próprias e já pode montar e exportar propostas reais sem informar cartão.",
  },
  {
    p: "O cliente precisa criar login ou instalar aplicativo para ver e aprovar a proposta?",
    r: "Não. Ao ativar o compartilhamento, o PropostaFlow gera um link exclusivo que abre direto no navegador do celular ou computador. O cliente lê, baixa o PDF se quiser e confirma o aceite na mesma página.",
  },
  {
    p: "O aceite digital registrado na plataforma tem validade jurídica no Brasil?",
    r: "Sim. O aceite grava nome completo, CPF ou CNPJ, e-mail, data e hora exatas, trilha de eventos e um hash criptográfico SHA-256 calculado sobre o conteúdo aprovado, respaldado pela MP 2.200-2/2001 (§2º) e pela Lei 14.063/2020.",
  },
  {
    p: "Como funciona o suporte para várias empresas na mesma conta?",
    r: "Você pode cadastrar múltiplos ambientes empresariais e alternar entre eles no topo do painel. Cada empresa mantém seu próprio logotipo, cor de destaque, tipografia, catálogo de serviços, clientes e propostas isolados.",
  },
  {
    p: "Consigo cobrar valor único de implantação junto com mensalidade recorrente?",
    r: "Sim. Cada linha de item permite definir cobrança única ou recorrente mensal. O sistema calcula descontos e separa automaticamente o investimento inicial e a mensalidade no A4, no link público e no WhatsApp.",
  },
  {
    p: "Eu sei quando meu cliente abriu a proposta enviada?",
    r: "Sim. Toda vez que o link público é acessado, o contador de visualizações e o horário da última abertura são atualizados e registrados na trilha de auditoria da proposta.",
  },
  {
    p: "Onde os dados das minhas empresas e propostas ficam armazenados?",
    r: "Toda a base de dados PostgreSQL e o armazenamento de logotipos rodam na região de São Paulo (sa-east-1), com isolamento por conta via Row Level Security (RLS) e adequação à LGPD.",
  },
  {
    p: "Posso continuar gerando PDF tradicional além do link online?",
    r: "Sim. Toda proposta conta com diagramação executiva em folha A4 pronta tanto para impressão e salvamento em PDF quanto para envio por link interativo.",
  },
];

export function Landing({ logado, onIrParaApp }: Props) {
  const [rolou, setRolou] = useState(false);
  const [menuMobile, setMenuMobile] = useState(false);
  const [fraseIdx, setFraseIdx] = useState(0);
  const [ciclo, setCiclo] = useState<"anual" | "mensal">("anual");
  const [visaoPlano, setVisaoPlano] = useState<"recursos" | "limites">("recursos");
  const [faqAberta, setFaqAberta] = useState<number | null>(0);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 10);
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const id = window.setInterval(() => {
      setFraseIdx((atual) => (atual + 1) % FRASES_HERO.length);
    }, 4600);
    return () => window.clearInterval(id);
  }, []);

  const frase = FRASES_HERO[fraseIdx];

  return (
    <div className="min-h-screen bg-white text-slate-950 selection:bg-blue-600 selection:text-white">
      <header
        className={`sticky top-0 z-50 transition-colors duration-200 ${
          rolou
            ? "border-b border-slate-200/80 bg-white/85 backdrop-blur-xl"
            : "border-b border-transparent bg-white/60 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a href="#inicio" className="flex items-center gap-2.5 text-slate-950">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="7" fill="#09090b" />
              <path d="M8 8.5h8.5a3.75 3.75 0 0 1 0 7.5H11v4.5H8V8.5Z" fill="#ffffff" />
              <rect x="14.5" y="17" width="6.5" height="3.5" rx="1.2" fill="#2563eb" />
            </svg>
            <span className="text-lg font-extrabold tracking-tight">PropostaFlow</span>
          </a>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex"
            aria-label="Navegação principal"
          >
            <a href="#rastreamento" className="transition-colors duration-150 hover:text-slate-950">
              Rastreamento
            </a>
            <a href="#pipeline" className="transition-colors duration-150 hover:text-slate-950">
              Pipeline
            </a>
            <a href="#personalizacao" className="transition-colors duration-150 hover:text-slate-950">
              Multi-empresa
            </a>
            <a href="#seguranca" className="transition-colors duration-150 hover:text-slate-950">
              Compliance
            </a>
            <a href="#planos" className="transition-colors duration-150 hover:text-slate-950">
              Planos
            </a>
            <a href="#faq" className="transition-colors duration-150 hover:text-slate-950">
              FAQ
            </a>
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            {logado ? (
              <button
                type="button"
                onClick={() => onIrParaApp("entrar")}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#2563eb] px-5 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-90"
              >
                <span>Abrir painel</span>
                <ArrowUpRight size={16} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onIrParaApp("entrar")}
                  className="h-10 rounded-full px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-950"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => onIrParaApp("criar")}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#2563eb] px-5 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-90"
                >
                  <span>Testar grátis</span>
                  <ArrowUpRight size={16} />
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label={menuMobile ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuMobile}
            onClick={() => setMenuMobile((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 sm:hidden"
          >
            {menuMobile ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {menuMobile && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 sm:hidden">
            <div className="flex flex-col space-y-3 text-sm font-medium text-slate-700">
              <a href="#rastreamento" onClick={() => setMenuMobile(false)}>
                Rastreamento
              </a>
              <a href="#pipeline" onClick={() => setMenuMobile(false)}>
                Pipeline
              </a>
              <a href="#personalizacao" onClick={() => setMenuMobile(false)}>
                Multi-empresa
              </a>
              <a href="#seguranca" onClick={() => setMenuMobile(false)}>
                Compliance
              </a>
              <a href="#planos" onClick={() => setMenuMobile(false)}>
                Planos
              </a>
              <a href="#faq" onClick={() => setMenuMobile(false)}>
                FAQ
              </a>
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
                  className="h-10 rounded-full bg-[#2563eb] font-semibold text-white"
                >
                  Testar grátis
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main>
        <section
          id="inicio"
          className="pf-hero-grid relative -mt-[68px] overflow-hidden pb-20 pt-[124px] sm:pb-28 sm:pt-[148px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-[520px] w-[520px] rounded-full opacity-60 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(37, 99, 235, 0.22) 0%, rgba(56, 189, 248, 0.1) 45%, transparent 72%)",
            }}
          />

          <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <h1 className="min-h-[3.3em] text-[clamp(2.35rem,5.2vw,4.35rem)] font-extrabold leading-[1.07] tracking-[-0.035em] text-slate-950 sm:min-h-[2.25em]">
                <span>{frase.antes}</span>
                <span className="text-[#2563eb]">{frase.destaque}</span>
                <span>{frase.depois}</span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                A plataforma onde equipes e empresas criam propostas com identidade própria,
                acompanham leituras ao vivo e formalizam o aceite com validade jurídica.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#2563eb] px-7 text-base font-semibold text-white shadow-[0_14px_30px_-8px_rgba(37,99,235,0.45)] transition-opacity duration-150 hover:opacity-90"
                >
                  <span>{logado ? "Abrir meu painel agora" : "Começar grátis agora"}</span>
                  <ArrowUpRight size={18} />
                </button>
                <p className="text-sm text-slate-500">
                  Sem cartão de crédito · Multi-empresa nativo · Servidores em São Paulo
                </p>
              </div>
            </div>

            <div className="mt-14 sm:mt-16">
              <HeroConsoleMockup />
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden border-y border-slate-200/80 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-[1320px] px-4 text-center sm:px-6 lg:px-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Do consultor independente a grupos com dezenas de empresas
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-base text-slate-600">
              Estrutura pronta para quem envia 5 propostas no mês ou coordena várias marcas ao mesmo
              tempo.
            </p>
          </div>

          <div className="mt-8 overflow-hidden">
            <div className="pf-marquee-track gap-3 px-4">
              {[...SEGMENTOS_TICKER, ...SEGMENTOS_TICKER].map((seg, i) => (
                <span
                  key={`${seg}-${i}`}
                  className=" shrink-0 rounded-full border border-slate-200 bg-slate-50/80 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  {seg}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="pf-col-grid bg-[#f8fafc] py-20 sm:py-28">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Toda semana, três pontos cegos do PDF comum custam contratos.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Enviar um anexo estático no WhatsApp deixa você sem contexto, sem timing e sem
                comprovação formal.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              {[
                {
                  Icone: FileWarning,
                  titulo: "Mandou e ficou no escuro",
                  texto:
                    "Você envia o arquivo e perde totalmente a visibilidade: não sabe se o cliente abriu, se encaminhou ao sócio ou se ignorou.",
                },
                {
                  Icone: Clock,
                  titulo: "Follow-up na hora errada",
                  texto:
                    "Cobrar antes da leitura parece insistência; cobrar dias depois significa chegar quando o concorrente já fechou.",
                },
                {
                  Icone: AlertCircle,
                  titulo: "Horas formatando e aceite solto",
                  texto:
                    "Copiar textos antigos, recalcular valores na mão e depender de um simples 'ok' perdido na conversa sem lastro do escopo aprovado.",
                },
              ].map(({ Icone, titulo, texto }) => (
                <article
                  key={titulo}
                  className="rounded-2xl border border-rose-200/70 bg-white p-7 shadow-[0_12px_32px_-16px_rgba(225,29,72,0.12)]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                    <Icone size={20} />
                  </span>
                  <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-950">{titulo}</h3>
                  <div className="mt-2.5 h-0.5 w-7 bg-rose-500" aria-hidden="true" />
                  <p className="mt-3.5 text-base leading-relaxed text-slate-600">{texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="rastreamento" className="pf-dot-grid scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto grid max-w-[1280px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
            <div className="lg:col-span-5">
              <h2 className="text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Saiba o instante exato em que o cliente abriu.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Cada proposta compartilhada vira um link exclusivo com a identidade da sua empresa e
                histórico completo de aberturas para você abordar na hora certa.
              </p>

              <ul className="mt-8 space-y-5">
                {[
                  [Eye, "Contagem real de visualizações e horário da última leitura"],
                  [Bell, "Alertas visuais de propostas próximas do vencimento"],
                  [MessageCircle, "Envio direto no WhatsApp já com resumo e link online"],
                  [ShieldCheck, "Botão de aprovação imediata sem exigir cadastro do cliente"],
                ].map(([Icone, texto]: any) => (
                  <li key={texto} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563eb]">
                      <Icone size={16} />
                    </span>
                    <div className="border-b border-slate-200/80 pb-3.5 flex-1">
                      <p className="text-base font-medium text-slate-900">{texto}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#2563eb] px-6 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-90"
                >
                  <span>Rastrear minha primeira proposta</span>
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <RastreamentoMockup />
            </div>
          </div>
        </section>

        <section id="pipeline" className="pf-col-grid scroll-mt-20 bg-[#f8fafc] py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Crie, gerencie e feche sem trocar de ferramenta.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Alterne entre lista e Kanban a qualquer momento, arraste negociações e acompanhe
                ticket médio e taxa de aprovação ao vivo.
              </p>
            </div>

            <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [
                  "1. Monte em minutos",
                  "Puxe cliente e itens do catálogo com cálculo automático de descontos e recorrência.",
                ],
                [
                  "2. Compartilhe o link",
                  "Envie no WhatsApp ou e-mail com a identidade visual exata da empresa emissora.",
                ],
                [
                  "3. Acompanhe leituras",
                  "Veja quantas vezes foi aberta e identifique propostas que vencem nos próximos dias.",
                ],
                [
                  "4. Feche com aceite",
                  "Quando o cliente aprova online, o card avança sozinho para Aceita com hash SHA-256.",
                ],
              ].map(([titulo, desc]) => (
                <li
                  key={titulo}
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
                >
                  <p className="text-base font-bold text-slate-950">{titulo}</p>
                  <div className="mt-2 h-0.5 w-6 bg-[#2563eb]" aria-hidden="true" />
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{desc}</p>
                </li>
              ))}
            </ol>

            <div className="mt-10">
              <KanbanPipelineMockup />
            </div>
          </div>
        </section>

        <section id="personalizacao" className="pf-dot-grid scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <h2 className="text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Proposta com cara de grande empresa antes do café esfriar.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Clique nos recursos abaixo e experimente como o sistema se adapta a cada operação.
              </p>
            </div>

            <ConstrutorInterativoMockup />
          </div>
        </section>

        <section id="seguranca" className="pf-col-grid scroll-mt-20 bg-[#f8fafc] py-20 sm:py-28">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <h2 className="text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Aceite eletrônico com prova jurídica e custódia no Brasil.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Hash criptográfico, data e hora oficiais e histórico auditável gravados em cada
                aprovação para dar segurança às duas pontas.
              </p>
            </div>

            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div className="space-y-6">
                {[
                  {
                    Icone: ShieldCheck,
                    titulo: "Assinatura eletrônica com Hash SHA-256",
                    texto:
                      "No momento do aceite, o banco calcula uma impressão digital única sobre os itens, valores e dados do signatário, em conformidade com a MP 2.200-2/2001 (§2º) e Lei 14.063/2020.",
                  },
                  {
                    Icone: Lock,
                    titulo: "Isolamento multi-empresa e LGPD",
                    texto:
                      "Políticas de Row Level Security no PostgreSQL garantem que os clientes, valores e documentos de cada conta permaneçam estritamente privados.",
                  },
                  {
                    Icone: Database,
                    titulo: "Trilha de auditoria incorruptível",
                    texto:
                      "Visualize o registro cronológico de aberturas e aprovações diretamente no painel e imprima o comprovante junto ao PDF da proposta.",
                  },
                  {
                    Icone: Server,
                    titulo: "Infraestrutura 100% em São Paulo",
                    texto:
                      "Banco de dados e armazenamento de logotipos operam na região brasileira (sa-east-1) para baixa latência e aderência regulatória.",
                  },
                ].map(({ Icone, titulo, texto }) => (
                  <div key={titulo} className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200/80 bg-blue-50 text-[#2563eb]">
                      <Icone size={18} />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-950">{titulo}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{texto}</p>
                    </div>
                  </div>
                ))}
              </div>

              <CertificadoComplianceMockup />
            </div>
          </div>
        </section>

        <section id="planos" className="pf-dot-grid scroll-mt-20 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Grátis para começar. Profissional para escalar.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Escolha o plano ideal para o momento da sua operação. Sem fidelidade forçada.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <div
                  role="group"
                  aria-label="Ciclo de pagamento"
                  className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1 text-sm"
                >
                  <button
                    type="button"
                    aria-pressed={ciclo === "mensal"}
                    onClick={() => setCiclo("mensal")}
                    className={`h-9 rounded-full px-4 transition-colors duration-150 ${
                      ciclo === "mensal"
                        ? "bg-white font-semibold text-slate-950 shadow-sm"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Mensal
                  </button>
                  <button
                    type="button"
                    aria-pressed={ciclo === "anual"}
                    onClick={() => setCiclo("anual")}
                    className={`h-9 rounded-full px-4 transition-colors duration-150 ${
                      ciclo === "anual"
                        ? "bg-[#2563eb] font-semibold text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Anual (20% off)
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="Comparar recursos ou limites"
                  className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1 text-sm"
                >
                  <button
                    type="button"
                    aria-pressed={visaoPlano === "recursos"}
                    onClick={() => setVisaoPlano("recursos")}
                    className={`h-9 rounded-full px-4 transition-colors duration-150 ${
                      visaoPlano === "recursos"
                        ? "bg-white font-semibold text-slate-950 shadow-sm"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Recursos
                  </button>
                  <button
                    type="button"
                    aria-pressed={visaoPlano === "limites"}
                    onClick={() => setVisaoPlano("limites")}
                    className={`h-9 rounded-full px-4 transition-colors duration-150 ${
                      visaoPlano === "limites"
                        ? "bg-white font-semibold text-slate-950 shadow-sm"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    Limites
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {PLANOS.map((plano) => {
                const preco = ciclo === "anual" ? plano.anual : plano.mensal;
                const lista = visaoPlano === "recursos" ? plano.recursos : plano.limites;
                return (
                  <div
                    key={plano.nome}
                    className={`flex flex-col justify-between rounded-2xl border bg-white p-6 transition-shadow duration-150 ${
                      plano.destaque
                        ? "border-[#2563eb] ring-2 ring-[#2563eb]/20 shadow-[0_20px_48px_-16px_rgba(37,99,235,0.22)]"
                        : "border-slate-200/90 shadow-sm"
                    }`}
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-lg font-bold text-slate-950">{plano.nome}</h3>
                        {plano.destaque && (
                          <span className="text-sm font-semibold text-[#2563eb]">
                            Mais escolhido
                          </span>
                        )}
                      </div>
                      <p className="mt-2 min-h-[42px] text-sm leading-relaxed text-slate-600">
                        {plano.subtitulo}
                      </p>

                      <div className="mt-6 tabular-nums">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-extrabold tracking-tight text-slate-950">
                            {preco}
                          </span>
                          {preco !== "Grátis" && (
                            <span className="text-sm text-slate-500">/mês</span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {ciclo === "anual" ? plano.detalheAnual : "Cobrança mensal"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onIrParaApp("criar")}
                        className={`mt-6 h-11 w-full rounded-xl text-sm font-semibold transition-opacity duration-150 hover:opacity-90 ${
                          plano.estiloBotao === "primary"
                            ? "bg-[#2563eb] text-white"
                            : plano.estiloBotao === "dark"
                              ? "bg-slate-950 text-white"
                              : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
                        }`}
                      >
                        {plano.cta}
                      </button>

                      <ul className="mt-6 space-y-3 border-t border-slate-200/80 pt-6 text-sm text-slate-700">
                        {lista.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <Check size={16} className="mt-0.5 shrink-0 text-[#2563eb]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-8 text-center text-sm text-slate-500">
              Meios de pagamento aceitos nos planos pagos: PIX, Cartão de Crédito e Boleto Bancário.
            </p>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 border-t border-slate-200/80 bg-[#f8fafc] py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-slate-950 sm:text-5xl">
                Para cada dúvida, uma resposta direta.
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Tudo o que você precisa saber antes de migrar suas propostas para o PropostaFlow.
              </p>
            </div>

            <div className="mt-12 space-y-3">
              {FAQ_ITENS.map((item, idx) => {
                const aberta = faqAberta === idx;
                return (
                  <div
                    key={item.p}
                    className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
                  >
                    <button
                      type="button"
                      aria-expanded={aberta}
                      onClick={() => setFaqAberta(aberta ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold text-slate-950"
                    >
                      <span>{item.p}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-slate-500 transition-transform duration-150 ${
                          aberta ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {aberta && (
                      <p className="border-t border-slate-100 px-6 pb-5 pt-4 text-base leading-relaxed text-slate-600">
                        {item.r}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="pf-hero-grid relative overflow-hidden border-t border-slate-200/80 bg-white pt-20 sm:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-10 h-80 w-[640px] -translate-x-1/2 rounded-full opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(37, 99, 235, 0.2) 0%, rgba(14, 165, 233, 0.08) 55%, transparent 75%)",
          }}
        />

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-[clamp(2.4rem,6vw,4.75rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-slate-950">
            Pronto para fechar mais contratos?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
            Configure a identidade da sua empresa agora e envie sua primeira proposta rastreada em
            poucos minutos.
          </p>
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#2563eb] px-8 text-base font-semibold text-white shadow-[0_14px_30px_-8px_rgba(37,99,235,0.45)] transition-opacity duration-150 hover:opacity-90"
            >
              <span>{logado ? "Abrir meu painel" : "Criar conta gratuita"}</span>
              <ArrowUpRight size={18} />
            </button>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-6 border-t border-slate-200/80 pt-8 text-sm text-slate-600">
            <a href="#rastreamento" className="hover:text-slate-950">
              Rastreamento
            </a>
            <a href="#pipeline" className="hover:text-slate-950">
              Pipeline
            </a>
            <a href="#personalizacao" className="hover:text-slate-950">
              Multi-empresa
            </a>
            <a href="#seguranca" className="hover:text-slate-950">
              Compliance
            </a>
            <a href="#planos" className="hover:text-slate-950">
              Planos
            </a>
            <button
              type="button"
              onClick={() => onIrParaApp("entrar")}
              className="font-semibold text-slate-950 hover:underline"
            >
              Entrar na conta
            </button>
          </div>

          <p className="mt-6 text-sm text-slate-500">
            © {new Date().getFullYear()} PropostaFlow · Feito e hospedado no Brasil (São Paulo)
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none mt-10 select-none overflow-hidden text-center"
        >
          <p className="-mb-[0.22em] text-[clamp(3.6rem,13.2vw,11.5rem)] font-extrabold leading-none tracking-[-0.05em] text-slate-900/[0.045]">
            PROPOSTAFLOW
          </p>
        </div>
      </footer>
    </div>
  );
}
