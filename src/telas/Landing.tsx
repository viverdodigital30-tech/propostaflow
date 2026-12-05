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
  "no momento exato.",
  "quem releu o preço.",
  "assim que reabrirem.",
  "antes do concorrente.",
  "com contexto real.",
];

const PLANOS = [
  {
    nome: "Grátis",
    subtitulo: "Para profissionais liberais e autônomos enviarem propostas padronizadas sem custo.",
    mensal: "Grátis",
    anual: "Grátis",
    detalheCiclo: "",
    destaqueLaranja: false,
    cta: "Começar agora",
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
      "Resumo formatado para WhatsApp",
      "Link público com aceite eletrônico",
      "Redator comercial com IA",
    ],
  },
  {
    nome: "Starter",
    subtitulo: "Para equipes comerciais que buscam rastreamento completo, funil ativo e alçada interna.",
    mensal: "R$ 97",
    anual: "R$ 77",
    detalheCiclo: "R$ 924 cobrado anualmente",
    destaqueLaranja: true,
    cta: "Testar por 14 dias",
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
      "Tudo do plano Grátis",
      "Alertas e contagem de leituras ao vivo",
      "Pipeline Kanban de 6 etapas",
      "Certificado digital com Hash SHA-256",
      "Fluxo de aprovação interna de descontos",
      "Importação e exportação via planilha CSV",
    ],
  },
  {
    nome: "Pro",
    subtitulo: "Para operações em escala com múltiplas marcas, insights com IA e auditoria avançada.",
    mensal: "R$ 249",
    anual: "R$ 199",
    detalheCiclo: "R$ 2.388 cobrado anualmente",
    destaqueLaranja: false,
    cta: "Testar plano Pro",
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
      "Diagnóstico comercial assistido por IA",
      "Remoção do selo da plataforma nas propostas",
      "Extração automática das cores do logotipo",
      "Logs administrativos e portabilidade LGPD",
      "Gestão multi-CNPJ com bases isoladas",
    ],
  },
  {
    nome: "Enterprise",
    subtitulo: "Para grupos empresariais que demandam volumes sob medida, SLA dedicado e domínio próprio.",
    mensal: "R$ 649",
    anual: "R$ 549",
    detalheCiclo: "Cobrança anual corporativa",
    destaqueLaranja: false,
    cta: "Falar com consultor",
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
      "White Label com domínio próprio (CNAME)",
      "Envio transacional com SMTP corporativo",
      "Prévia personalizada de links no WhatsApp",
      "Exportação dedicada de auditoria para DPO",
      "Implantação assistida e suporte prioritário",
    ],
  },
];

const FAQ_ITENS = [
  {
    p: "Preciso cadastrar cartão de crédito para começar o teste gratuito?",
    r: "Não. Você cria sua conta sem informar dados bancários e já pode configurar sua empresa, enviar seu logotipo e compartilhar propostas reais imediatamente.",
  },
  {
    p: "O que acontece quando o período de avaliação de 14 dias termina?",
    r: "Suas propostas, clientes e itens do catálogo permanecem salvos com total segurança. Você pode assinar o plano ideal para o seu volume ou continuar na modalidade gratuita sem perder seu histórico.",
  },
  {
    p: "O meu cliente precisa criar conta ou instalar algum aplicativo para abrir a proposta?",
    r: "Não. O destinatário acessa o link exclusivo direto no navegador do celular ou computador, lê o documento com a identidade da sua marca, baixa a versão em PDF se desejar e confirma o aceite em segundos.",
  },
  {
    p: "Como funciona o rastreamento de abertura após o envio?",
    r: "Cada proposta compartilhada recebe um endereço único protegido. Sempre que o decisor abre ou revisita o material, o painel contabiliza o acesso, registra o horário e destaca as negociações mais aquecidas.",
  },
  {
    p: "O destinatário percebe que a leitura está sendo monitorada?",
    r: "Não. Para quem recebe, a experiência é a de uma apresentação executiva limpa, veloz e adaptada a qualquer tela, assinada exclusivamente pela sua empresa.",
  },
  {
    p: "O aceite eletrônico possui validade jurídica no Brasil?",
    r: "Sim. No ato da confirmação, o sistema gera uma assinatura criptográfica imutável (Hash SHA-256) vinculando escopo, valores, carimbo de tempo e identificação do aprovador, nos termos da legislação brasileira aplicável a assinaturas eletrônicas.",
  },
  {
    p: "Como o PropostaFlow protege o sigilo comercial e a conformidade com a LGPD?",
    r: "Aplicamos isolamento rigoroso por conta no banco de dados (FORCE RLS), criptografia irreversível Bcrypt nas credenciais e ferramenta nativa para exportação integral dos registros em formato JSON.",
  },
  {
    p: "Consigo importar clientes e serviços que hoje estão em planilhas?",
    r: "Sim. Tanto em Clientes quanto em Produtos & Serviços você importa arquivos CSV em lote, com leitura automática de valores monetários e verificação contra registros duplicados.",
  },
  {
    p: "Quantos vendedores e empresas diferentes posso gerenciar na mesma conta?",
    r: "No plano Starter você opera até 3 áreas de trabalho e 15 membros; no Pro, até 10 áreas e 50 integrantes; e no Enterprise dimensionamos conforme a estrutura do seu grupo.",
  },
  {
    p: "Como revogo o acesso caso um colaborador deixe a equipe comercial?",
    r: "Em Configurações > Equipe & Convites você suspende ou exclui a permissão em um clique, preservando intactos todos os clientes e propostas atendidos anteriormente.",
  },
  {
    p: "Em quais tarefas a Inteligência Artificial auxilia no dia a dia?",
    r: "A IA atua em três etapas práticas: redação sob medida da apresentação e solução dentro do editor, captura automática das cores predominantes da sua logo e leitura analítica de conversão na aba de Insights.",
  },
  {
    p: "Como funciona o envio integrado pelo WhatsApp?",
    r: "Ao concluir o orçamento, o sistema monta automaticamente uma mensagem cordial contendo o resumo financeiro, prazo de validade e link interativo, pronta para disparo direto na conversa com o cliente.",
  },
  {
    p: "Qual é a economia ao optar pelo ciclo anual?",
    r: "Na modalidade anual você garante 20% de desconto em relação ao valor mensal avulso em qualquer plano profissional.",
  },
  {
    p: "Posso alterar de categoria ou cancelar a assinatura quando desejar?",
    r: "Sim. Não há multa rescisória nem fidelidade nos planos mensais, e você mantém livre acesso à portabilidade completa das suas informações.",
  },
];

const MARQUEE_FRASES = [
  "RASTREAMENTO DE LEITURA AO VIVO",
  "FUNIL KANBAN DE 6 ETAPAS",
  "ACEITE ELETRÔNICO SHA-256",
  "MULTI-EMPRESA INDEPENDENTE",
  "REDAÇÃO COMERCIAL COM IA",
  "ALÇADA DE APROVAÇÃO INTERNA",
  "CONFORMIDADE LGPD NATIVA",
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
              ["tracking", "Rastreamento"],
              ["pipeline", "Pipeline"],
              ["criacao", "Criação"],
              ["compliance", "Segurança"],
              ["precos", "Planos"],
              ["faq", "Dúvidas"],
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
                ["#tracking", "Rastreamento"],
                ["#pipeline", "Pipeline"],
                ["#criacao", "Criação & IA"],
                ["#compliance", "Segurança & LGPD"],
                ["#precos", "Planos"],
                ["#faq", "Dúvidas Frequentes"],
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
                <span>Previsibilidade comercial de ponta a ponta</span>
              </div>

              <h1 className="mt-6 text-[clamp(2.35rem,5.5vw,4.45rem)] font-extrabold leading-[1.07] tracking-[-0.035em] text-slate-950">
                <span className="block">
                  Saiba tudo <span className="text-[#0284c7]">após o envio.</span>
                </span>
                <span className="mt-1 block min-h-[1.15em]">
                  Aborde{" "}
                  <span className="text-[#0ea5e9]">
                    {subTexto}
                    <span className="pf-cursor" aria-hidden="true" />
                  </span>
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Crie propostas com a identidade de cada empresa, descubra exatamente o que o
                decisor leu e formalize o fechamento com assinatura eletrônica auditável.
              </p>

              {/* CTA Pair */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0284c7] px-7 text-base font-semibold text-white shadow-[0_14px_32px_-8px_rgba(2,132,199,0.5)] transition-opacity duration-150 hover:opacity-90"
                >
                  <span>{logado ? "Abrir meu painel" : "Começar teste grátis"}</span>
                  <ArrowUpRight size={18} />
                </button>

                <button
                  type="button"
                  onClick={irParaPlanos}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-200 bg-white px-7 text-base font-semibold text-slate-900 shadow-sm transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50"
                >
                  <span>Ver planos e limites</span>
                  <Crown size={17} className="text-amber-500" />
                </button>
              </div>

              {/* 3 Reassurance Micro-Pills */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs font-medium text-slate-600">
                {[
                  [ShieldCheck, "Sem cartão de crédito"],
                  [Clock, "14 dias de avaliação completa"],
                  [Sparkles, "Multi-empresa nativo"],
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
                Pare de enviar anexos estáticos no WhatsApp e esperar resposta às cegas. Acompanhe
                quanto tempo o decisor dedicou à tabela de investimento, identifique o dispositivo
                utilizado e faça contato no auge do interesse.
              </p>

              <ul className="mt-8 space-y-4">
                {[
                  [Play, "Simulação fiel da jornada de leitura"],
                  [TrendingUp, "Tempo de permanência em cada bloco"],
                  [MapPin, "Origem, horário e aparelho de cada visita"],
                  [Bell, "Notificação instantânea a cada reabertura"],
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
                  <span>Rastrear minha primeira proposta</span>
                  <ArrowUpRight size={16} />
                </button>
                <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <CreditCard size={13} /> Ativação imediata · cancele quando desejar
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
                  titulo: "Elabore em minutos com padrão executivo",
                  texto:
                    "Modelos reutilizáveis, catálogo com cálculo automático de descontos e mensalidades recorrentes, paleta extraída da logo por IA e visualização A4 instantânea.",
                },
                {
                  Icone: Columns3,
                  titulo: "Coordene negociações sem perder o timing",
                  texto:
                    "Quadro Kanban de 6 colunas, alçada interna para validar descontos especiais antes do envio e separação limpa por unidade de negócio ou representante.",
                },
                {
                  Icone: ShieldCheck,
                  titulo: "Formalize o aceite digital sem burocracia",
                  texto:
                    "O cliente aprova pelo link exclusivo sem precisar criar senha, gerando comprovante criptográfico SHA-256 e registro auditável do acordo comercial.",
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
                Proposta com presença de grande marca. Pronta antes do café esfriar.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Identidade visual em todas as páginas, biblioteca de modelos, catálogo via planilha
                e redator com IA. Sua equipe deixa de perder horas formatando arquivos e concentra
                energia no fechamento.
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
                Validade jurídica real em cada aprovação eletrônica.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Substitua o informal "de acordo" solto em conversas por uma evidência criptográfica
                imutável do escopo, valores e condições aprovadas.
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
                Comece sem custo. Escale conforme fechar mais.
              </h2>
              <p className="mt-4 text-base text-slate-600">
                A estrutura ideal para cada estágio da sua operação comercial, com upgrade livre e
                sem letras miúdas.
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
                Para cada dúvida, uma resposta clara e direta.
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
            Pronto para fechar mais contratos?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
            Reúna padronização visual, leitura rastreada e aceite eletrônico em uma única operação
            comercial. Crie sua conta gratuita em menos de um minuto.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#0284c7] px-8 text-base font-semibold text-white shadow-[0_14px_30px_-8px_rgba(2,132,199,0.5)] transition-opacity duration-150 hover:opacity-90"
            >
              <span>{logado ? "Abrir meu painel" : "Criar conta gratuita"}</span>
              <ArrowUpRight size={18} />
            </button>
            <button
              type="button"
              onClick={irParaPlanos}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-slate-200 bg-white px-7 text-base font-semibold text-slate-900 shadow-sm transition-colors duration-150 hover:bg-slate-50"
            >
              <span>Comparar planos</span>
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
              © {new Date().getFullYear()} PropostaFlow · Todos os direitos reservados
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
                Experimente todos os recursos profissionais por <strong>14 dias</strong> ou acesse
                sua área de trabalho.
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
