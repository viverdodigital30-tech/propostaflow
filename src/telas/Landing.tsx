import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type Props = {
  logado: boolean;
  onIrParaApp: (modo?: "entrar" | "criar") => void;
};

type DemoTab = "marca" | "pipeline" | "aceite";

const MARCAS_DEMO = [
  {
    id: "consultoria",
    nome: "Studio Horizonte",
    segmento: "Consultoria empresarial",
    titulo: "Proposta de Reestruturação Comercial",
    cliente: "Fernanda Alencar · Grupo Alvorada",
    valor: "R$ 5.600,00 + R$ 1.850,00/mês",
    fundo: "#ffffff",
    superficie: "#f4f4f2",
    tinta: "#18181b",
    dim: "#615e57",
    cor: "#0f766e",
    editorial: true,
  },
  {
    id: "tech",
    nome: "Vértice Digital",
    segmento: "Tecnologia e sites",
    titulo: "Plataforma Web Institucional e SEO",
    cliente: "Carlos Mendes · Clínica Vida Plena",
    valor: "R$ 5.450,00 + R$ 490,00/mês",
    fundo: "#101420",
    superficie: "#171d2e",
    tinta: "#f1f5f9",
    dim: "#94a3b8",
    cor: "#6366f1",
    editorial: false,
  },
  {
    id: "arquitetura",
    nome: "Kora Arquitetura",
    segmento: "Projetos e obras",
    titulo: "Projeto Executivo e Reforma de Sede",
    cliente: "Ricardo Nogueira · Nogueira Logística",
    valor: "R$ 18.750,00",
    fundo: "#ffffff",
    superficie: "#f8f5f0",
    tinta: "#1c1917",
    dim: "#6b655e",
    cor: "#b45309",
    editorial: true,
  },
] as const;

const FAQ_ITENS = [
  {
    p: "O cliente precisa criar conta ou instalar algo para abrir e aceitar a proposta?",
    r: "Não. Cada proposta pode gerar um link público exclusivo que abre no navegador do celular ou computador. O cliente lê com a identidade da sua empresa, baixa em PDF e registra o aceite em segundos.",
  },
  {
    p: "O aceite digital tem validade jurídica no Brasil?",
    r: "Sim. O aceite eletrônico registra nome completo, CPF ou CNPJ, e-mail, data e horário exatos, trilha de eventos e um hash criptográfico SHA-256 do conteúdo aprovado, em conformidade com a MP 2.200-2/2001 (§2º) e a Lei 14.063/2020.",
  },
  {
    p: "Posso gerenciar várias empresas ou marcas na mesma conta?",
    r: "Sim. O PropostaFlow é multi-empresa nativo: cada ambiente tem seu próprio logotipo, cor principal, tema claro ou escuro, tipografia, catálogo de serviços, clientes e propostas totalmente isolados.",
  },
  {
    p: "Funciona para serviços com entrada única e mensalidade recorrente?",
    r: "Sim. Cada item da proposta pode ser marcado como pagamento único ou recorrente mensal. O PDF, o link público e o resumo de WhatsApp separam automaticamente o investimento inicial e o valor mensal.",
  },
  {
    p: "Onde os dados da minha empresa e dos meus clientes ficam hospedados?",
    r: "Nossa infraestrutura roda em servidores em São Paulo (região sa-east-1) com isolamento por conta no banco de dados (Row Level Security), pensado para conformidade com a LGPD.",
  },
  {
    p: "Posso reaproveitar serviços, clientes e modelos prontos?",
    r: "Sim. Você cadastra seu catálogo de serviços e sua base de clientes uma única vez, salva qualquer proposta como modelo oficial da empresa e monta novas propostas em menos de dois minutos.",
  },
];

export function Landing({ logado, onIrParaApp }: Props) {
  const [rolou, setRolou] = useState(false);
  const [demoTab, setDemoTab] = useState<DemoTab>("marca");
  const [marcaIdx, setMarcaIdx] = useState(0);
  const [ciclo, setCiclo] = useState<"anual" | "mensal">("anual");
  const [faqAberta, setFaqAberta] = useState<number | null>(0);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 12);
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  const marcaDemo = MARCAS_DEMO[marcaIdx];

  return (
    <div className="min-h-screen bg-white text-[#09090b]">
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 ${
          rolou
            ? "border-b border-black/10 bg-white/95 backdrop-blur-sm"
            : "border-b border-transparent bg-white"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a href="#topo" className="flex items-center gap-2.5 text-[#09090b]">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="6" fill="#09090b" />
              <path d="M8 9h8.5a3.5 3.5 0 0 1 0 7H11v4H8V9Z" fill="#ffffff" />
              <rect x="15" y="17" width="6" height="3" rx="1" fill="#3b82f6" />
            </svg>
            <span className="text-lg font-semibold tracking-tight">PropostaFlow</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm text-[#52525b] md:flex" aria-label="Seções">
            <a href="#produto" className="transition-colors duration-150 hover:text-[#09090b]">
              Produto
            </a>
            <a href="#recursos" className="transition-colors duration-150 hover:text-[#09090b]">
              Recursos
            </a>
            <a href="#seguranca" className="transition-colors duration-150 hover:text-[#09090b]">
              Segurança
            </a>
            <a href="#planos" className="transition-colors duration-150 hover:text-[#09090b]">
              Planos
            </a>
            <a href="#faq" className="transition-colors duration-150 hover:text-[#09090b]">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {logado ? (
              <button
                type="button"
                onClick={() => onIrParaApp("entrar")}
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#1d4ed8] px-4 text-sm font-medium text-white transition-opacity duration-150 hover:opacity-90"
              >
                <span>Abrir painel</span>
                <ArrowRight size={15} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onIrParaApp("entrar")}
                  className="h-10 px-2.5 text-sm font-medium text-[#52525b] transition-colors duration-150 hover:text-[#09090b]"
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => onIrParaApp("criar")}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#1d4ed8] px-4 text-sm font-medium text-white transition-opacity duration-150 hover:opacity-90"
                >
                  <span>Começar grátis</span>
                  <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <section
        id="topo"
        className="relative overflow-hidden bg-gradient-to-b from-[#f8fafc] via-white to-white pb-16 pt-14 sm:pb-24 sm:pt-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="font-editorial text-[clamp(2.5rem,5.4vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.03em] text-[#09090b]">
              Propostas comerciais com a marca da sua empresa, rastreio e aceite digital.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#52525b]">
              Monte documentos executivos em minutos com catálogo e clientes salvos, acompanhe cada
              abertura no pipeline e formalize o aceite com hash SHA-256.
            </p>
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
                className="inline-flex h-12 items-center gap-2 rounded-md bg-[#1d4ed8] px-6 text-base font-medium text-white transition-opacity duration-150 hover:opacity-90"
              >
                <span>{logado ? "Acessar meu painel" : "Criar conta gratuita"}</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </div>

          <div id="produto" className="mt-14 scroll-mt-24">
            <div className="flex justify-center">
              <div
                role="tablist"
                aria-label="Explorar a plataforma"
                className="no-scrollbar inline-flex max-w-full overflow-x-auto rounded-lg border border-black/10 bg-[#f4f4f5] p-1"
              >
                {(
                  [
                    ["marca", "Identidade multi-empresa"],
                    ["pipeline", "Pipeline Kanban"],
                    ["aceite", "Aceite SHA-256"],
                  ] as const
                ).map(([id, rotulo]) => {
                  const ativo = demoTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={ativo}
                      onClick={() => setDemoTab(id)}
                      className={`h-9 shrink-0 whitespace-nowrap rounded-md px-3 text-sm transition-colors duration-150 sm:px-3.5 ${
                        ativo
                          ? "bg-white font-medium text-[#09090b] shadow-sm"
                          : "text-[#52525b] hover:text-[#09090b]"
                      }`}
                    >
                      {rotulo}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-black/10 bg-[#f8fafc] shadow-[0_24px_60px_-24px_rgba(9,9,11,0.16)]">
              <div className="flex items-center justify-between border-b border-black/10 bg-white px-4 py-3 text-sm text-[#52525b]">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/15" />
                </div>
                <span className="tabular-nums text-sm text-[#52525b]">app.propostaflow.com.br</span>
                <span className="w-12" aria-hidden="true" />
              </div>

              {demoTab === "marca" && (
                <div className="grid lg:grid-cols-[300px_minmax(0,1fr)]">
                  <div className="border-b border-black/10 bg-white p-5 lg:border-b-0 lg:border-r">
                    <p className="text-sm font-semibold text-[#09090b]">
                      Teste a adaptação por empresa
                    </p>
                    <p className="mt-1 text-sm text-[#52525b]">
                      Clique em uma marca abaixo para ver o documento se ajustar na hora.
                    </p>
                    <div className="mt-5 space-y-2">
                      {MARCAS_DEMO.map((m, idx) => {
                        const selecionada = idx === marcaIdx;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setMarcaIdx(idx)}
                            className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors duration-150 ${
                              selecionada
                                ? "border-[#1d4ed8] bg-[#eff6ff]"
                                : "border-black/10 bg-white hover:bg-[#f8fafc]"
                            }`}
                          >
                            <span
                              className="h-4 w-4 shrink-0 rounded-full"
                              style={{ backgroundColor: m.cor }}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#09090b]">{m.nome}</p>
                              <p className="truncate text-sm text-[#52525b]">{m.segmento}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-6 sm:p-10">
                    <div
                      className="mx-auto max-w-2xl overflow-hidden rounded-sm border border-black/10 shadow-lg transition-colors duration-200"
                      style={{ backgroundColor: marcaDemo.fundo, color: marcaDemo.tinta }}
                    >
                      <div className="h-1.5 w-full" style={{ backgroundColor: marcaDemo.cor }} />
                      <div className="p-6 sm:p-9">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold">{marcaDemo.nome}</p>
                            <p className="text-sm" style={{ color: marcaDemo.dim }}>
                              {marcaDemo.segmento}
                            </p>
                          </div>
                          <p className="text-sm tabular-nums" style={{ color: marcaDemo.dim }}>
                            PROP-2026-014
                          </p>
                        </div>

                        <h2
                          className={`mt-7 text-2xl leading-tight tracking-tight sm:text-3xl ${
                            marcaDemo.editorial ? "font-editorial font-medium" : "font-semibold"
                          }`}
                        >
                          {marcaDemo.titulo}
                        </h2>

                        <div
                          className="mt-6 grid gap-4 border-y py-4 sm:grid-cols-2"
                          style={{ borderColor: "rgba(128,128,128,0.22)" }}
                        >
                          <div>
                            <p className="text-sm" style={{ color: marcaDemo.dim }}>
                              Preparada para
                            </p>
                            <p className="mt-0.5 text-sm font-medium">{marcaDemo.cliente}</p>
                          </div>
                          <div>
                            <p className="text-sm" style={{ color: marcaDemo.dim }}>
                              Investimento previsto
                            </p>
                            <p
                              className="mt-0.5 text-sm font-semibold tabular-nums"
                              style={{ color: marcaDemo.cor }}
                            >
                              {marcaDemo.valor}
                            </p>
                          </div>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-[130px_minmax(0,1fr)]">
                          <p className="text-sm font-semibold" style={{ color: marcaDemo.cor }}>
                            Solução proposta
                          </p>
                          <p className="text-sm leading-relaxed" style={{ color: marcaDemo.dim }}>
                            Escopo estruturado com cronograma fechado, entregas objetivas e aceite
                            online com comprovante digital instantâneo.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {demoTab === "pipeline" && (
                <div className="p-6 sm:p-8">
                  <div className="grid grid-cols-2 gap-4 border-b border-black/10 pb-6 sm:grid-cols-4 tabular-nums">
                    <div>
                      <p className="text-sm text-[#52525b]">Em negociação</p>
                      <p className="mt-1 text-2xl font-semibold text-[#09090b]">R$ 42.800</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#52525b]">Aprovado no mês</p>
                      <p className="mt-1 text-2xl font-semibold text-[#09090b]">R$ 68.400</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#52525b]">Ticket médio</p>
                      <p className="mt-1 text-2xl font-semibold text-[#09090b]">R$ 9.260</p>
                    </div>
                    <div>
                      <p className="text-sm text-[#52525b]">Taxa de aprovação</p>
                      <p className="mt-1 text-2xl font-semibold text-[#1d4ed8]">64%</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-3">
                    {[
                      {
                        fase: "Enviadas",
                        cor: "#2563eb",
                        total: "R$ 24.300",
                        cards: [
                          {
                            titulo: "Consultoria Comercial Q2",
                            cliente: "Grupo Alvorada",
                            valor: "R$ 12.800,00",
                            info: "4 visualizações",
                          },
                          {
                            titulo: "Redesign Institucional",
                            cliente: "Clínica Vida Plena",
                            valor: "R$ 11.500,00",
                            info: "2 visualizações",
                          },
                        ],
                      },
                      {
                        fase: "Em revisão",
                        cor: "#d97706",
                        total: "R$ 18.500",
                        cards: [
                          {
                            titulo: "Gestão de Mídia e Conteúdo",
                            cliente: "Norte Logística",
                            valor: "R$ 3.700,00/mês",
                            info: "Vence em 2 dias",
                          },
                        ],
                      },
                      {
                        fase: "Aceitas",
                        cor: "#15803d",
                        total: "R$ 68.400",
                        cards: [
                          {
                            titulo: "Automação de Atendimento",
                            cliente: "Pires & Associados",
                            valor: "R$ 22.400,00",
                            info: "Aceite SHA-256",
                          },
                          {
                            titulo: "Reforma Comercial",
                            cliente: "Café Estação",
                            valor: "R$ 46.000,00",
                            info: "Aceite SHA-256",
                          },
                        ],
                      },
                    ].map((col) => (
                      <div
                        key={col.fase}
                        className="rounded-lg border border-black/10 bg-white p-4"
                      >
                        <div className="flex items-center justify-between border-b border-black/10 pb-3 tabular-nums">
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#09090b]">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: col.cor }}
                            />
                            {col.fase}
                          </span>
                          <span className="text-sm text-[#52525b]">{col.total}</span>
                        </div>
                        <div className="mt-3 space-y-3">
                          {col.cards.map((c) => (
                            <div
                              key={c.titulo}
                              className="rounded-md border border-black/10 bg-[#f8fafc] p-3.5"
                            >
                              <p className="text-sm font-semibold text-[#09090b]">{c.titulo}</p>
                              <p className="mt-0.5 text-sm text-[#52525b]">{c.cliente}</p>
                              <div className="mt-2.5 flex items-center justify-between text-sm tabular-nums">
                                <span className="font-semibold text-[#09090b]">{c.valor}</span>
                                <span className="text-[#52525b]">{c.info}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {demoTab === "aceite" && (
                <div className="grid gap-6 p-6 sm:p-10 lg:grid-cols-2">
                  <div className="rounded-lg border border-black/10 bg-white p-6">
                    <div className="flex items-center gap-2.5 text-[#15803d]">
                      <CheckCircle2 size={20} />
                      <h3 className="text-base font-semibold text-[#09090b]">
                        Certificado de aceite digital
                      </h3>
                    </div>
                    <div className="mt-5 grid gap-4 border-y border-black/10 py-4 text-sm sm:grid-cols-2 tabular-nums">
                      <div>
                        <p className="text-[#52525b]">Responsável</p>
                        <p className="mt-0.5 font-semibold text-[#09090b]">Fernanda Alencar</p>
                      </div>
                      <div>
                        <p className="text-[#52525b]">Data e horário</p>
                        <p className="mt-0.5 font-semibold text-[#09090b]">29/11/2026 às 14:42</p>
                      </div>
                      <div>
                        <p className="text-[#52525b]">Documento</p>
                        <p className="mt-0.5 font-medium text-[#09090b]">CNPJ 33.120.440/0001-88</p>
                      </div>
                      <div>
                        <p className="text-[#52525b]">Referência</p>
                        <p className="mt-0.5 font-medium text-[#09090b]">PROP-2026-014</p>
                      </div>
                    </div>
                    <div className="mt-4">
                      <p className="text-sm text-[#52525b]">Hash criptográfico SHA-256</p>
                      <p className="mt-1 break-all text-sm font-medium text-[#09090b]">
                        8f4e2a9c1b7d6043e5f812a7c90d4b31a6c8e2194f0b7d3a5c1e9f82b4d6a10c
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-black/10 bg-white p-6">
                    <h3 className="text-base font-semibold text-[#09090b]">Trilha de auditoria</h3>
                    <ul className="mt-4 divide-y divide-black/10 text-sm tabular-nums">
                      {[
                        ["Proposta aceita digitalmente por Fernanda Alencar", "29/11 14:42"],
                        ["Proposta reaberta pelo link público (3ª leitura)", "29/11 14:38"],
                        ["Proposta aberta pelo cliente pela primeira vez", "28/11 10:15"],
                        ["Link público ativado e enviado via WhatsApp", "28/11 09:50"],
                      ].map(([evento, hora]) => (
                        <li key={evento} className="flex items-center justify-between gap-4 py-3">
                          <span className="text-[#09090b]">{evento}</span>
                          <span className="shrink-0 text-[#52525b]">{hora}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-black/10 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-[#09090b] sm:text-3xl">
              Chega de mandar PDF solto e ficar sem resposta no escuro
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#52525b]">
              Quando você envia um arquivo comum, perde horas formatando e não sabe se o cliente
              sequer abriu o documento.
            </p>
          </div>

          <div className="mt-12 grid gap-10 border-t border-black/10 pt-10 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-[#52525b]">Envio tradicional em PDF</h3>
              <ul className="space-y-3 text-base text-[#52525b]">
                <li className="border-b border-black/10 pb-3">
                  Horas perdidas copiando texto, ajustando tabela e recalculando desconto na mão.
                </li>
                <li className="border-b border-black/10 pb-3">
                  Nenhuma visibilidade se o cliente abriu, quando leu ou se a proposta já venceu.
                </li>
                <li>
                  Aceite informal espalhado em mensagens soltas de WhatsApp sem comprovação.
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="text-base font-semibold text-[#1d4ed8]">Fluxo com o PropostaFlow</h3>
              <ul className="space-y-3 text-base text-[#09090b]">
                <li className="flex items-start gap-2.5 border-b border-black/10 pb-3">
                  <Check size={18} className="mt-1 shrink-0 text-[#1d4ed8]" />
                  <span>
                    Catálogo de serviços, clientes salvos e modelos próprios prontos para emitir em
                    dois minutos.
                  </span>
                </li>
                <li className="flex items-start gap-2.5 border-b border-black/10 pb-3">
                  <Check size={18} className="mt-1 shrink-0 text-[#1d4ed8]" />
                  <span>
                    Link exclusivo com contagem de aberturas, alertas de validade e visão Kanban.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check size={18} className="mt-1 shrink-0 text-[#1d4ed8]" />
                  <span>
                    Aceite digital com registro de data, hora, signatário e hash SHA-256 no PDF.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="recursos" className="scroll-mt-20 border-t border-black/10 bg-[#f8fafc] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-[#09090b] sm:text-3xl">
              Tudo o que uma operação comercial precisa para fechar mais contratos
            </h2>
            <p className="mt-3 text-base text-[#52525b]">
              Estruturado para consultorias, agências, prestadores de serviço e empresas com
              múltiplas marcas.
            </p>
          </div>

          <div className="mt-12 grid border-t border-black/10 sm:grid-cols-2">
            {[
              {
                Icone: Building2,
                titulo: "Multi-empresa com marca própria",
                texto:
                  "Crie quantos ambientes precisar. Cada empresa mantém seu logotipo, cor principal, tema claro ou escuro, tipografia editorial ou moderna e rodapé institucional.",
              },
              {
                Icone: Layers,
                titulo: "Catálogo, clientes e recorrência",
                texto:
                  "Cadastre serviços com cobrança única ou mensal recorrente e insira na proposta com um clique. O documento separa automaticamente investimento inicial e mensalidade.",
              },
              {
                Icone: Sparkles,
                titulo: "Modelos próprios e redação assistida",
                texto:
                  "Salve suas melhores propostas como modelos reutilizáveis e use o assistente comercial no editor para estruturar apresentação, diagnóstico e solução sob medida.",
              },
              {
                Icone: Eye,
                titulo: "Rastreamento, Kanban e WhatsApp",
                texto:
                  "Acompanhe o funil em lista ou Kanban com ticket médio e taxa de aprovação. Envie o link online pelo WhatsApp com o resumo financeiro já formatado.",
              },
            ].map(({ Icone, titulo, texto }, idx) => (
              <div
                key={titulo}
                className={`py-8 ${idx % 2 === 0 ? "sm:border-r sm:border-black/10 sm:pr-10" : "sm:pl-10"} ${
                  idx < 2 ? "border-b border-black/10" : ""
                }`}
              >
                <Icone size={20} className="text-[#1d4ed8]" />
                <h3 className="mt-4 text-base font-semibold text-[#09090b]">{titulo}</h3>
                <p className="mt-2 max-w-md text-base leading-relaxed text-[#52525b]">{texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="seguranca" className="scroll-mt-20 border-t border-black/10 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#09090b] sm:text-3xl">
              Aceite eletrônico com integridade e dados hospedados no Brasil
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#52525b]">
              Cada aprovação online gera um comprovante auditável vinculado ao conteúdo exato da
              proposta, eliminando dúvidas sobre escopo, valores ou prazos combinados.
            </p>
            <ul className="mt-8 space-y-4 text-base text-[#09090b]">
              <li className="flex items-start gap-3">
                <ShieldCheck size={18} className="mt-1 shrink-0 text-[#1d4ed8]" />
                <span>
                  Hash criptográfico SHA-256 gerado no banco de dados conforme MP 2.200-2/2001
                  (§2º) e Lei 14.063/2020.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck size={18} className="mt-1 shrink-0 text-[#1d4ed8]" />
                <span>
                  Isolamento rigoroso por conta (Row Level Security) e trilha de auditoria por
                  proposta.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck size={18} className="mt-1 shrink-0 text-[#1d4ed8]" />
                <span>
                  Banco de dados e armazenamento de logotipos hospedados em São Paulo (sa-east-1)
                  para conformidade LGPD.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-black/10 bg-[#f8fafc] p-6 sm:p-8">
            <p className="text-sm font-semibold text-[#09090b]">Resumo de conformidade técnica</p>
            <dl className="mt-5 divide-y divide-black/10 text-sm">
              {[
                ["Assinatura e aceite", "Hash SHA-256 + timestamp + identificação do signatário"],
                ["Acesso do cliente", "Token exclusivo de 96 bits sem expor propostas privadas"],
                ["Isolamento multi-empresa", "Row Level Security (PostgreSQL) por conta autenticada"],
                ["Região dos servidores", "São Paulo, Brasil (sa-east-1)"],
              ].map(([k, v]) => (
                <div key={k} className="grid gap-1 py-3.5 sm:grid-cols-[180px_minmax(0,1fr)]">
                  <dt className="font-medium text-[#52525b]">{k}</dt>
                  <dd className="font-medium text-[#09090b]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="planos" className="scroll-mt-20 border-t border-black/10 bg-[#f8fafc] py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#09090b] sm:text-3xl">
                Planos claros para crescer no seu ritmo
              </h2>
              <p className="mt-2 text-base text-[#52525b]">
                Comece grátis hoje e evolua conforme seu volume de empresas e propostas aumentar.
              </p>
            </div>

            <div
              role="group"
              aria-label="Ciclo de cobrança"
              className="inline-flex self-start rounded-lg border border-black/10 bg-white p-1"
            >
              <button
                type="button"
                onClick={() => setCiclo("anual")}
                aria-pressed={ciclo === "anual"}
                className={`h-9 rounded-md px-3.5 text-sm transition-colors duration-150 ${
                  ciclo === "anual"
                    ? "bg-[#09090b] font-medium text-white"
                    : "text-[#52525b] hover:text-[#09090b]"
                }`}
              >
                Anual (20% off)
              </button>
              <button
                type="button"
                onClick={() => setCiclo("mensal")}
                aria-pressed={ciclo === "mensal"}
                className={`h-9 rounded-md px-3.5 text-sm transition-colors duration-150 ${
                  ciclo === "mensal"
                    ? "bg-[#09090b] font-medium text-white"
                    : "text-[#52525b] hover:text-[#09090b]"
                }`}
              >
                Mensal
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {[
              {
                nome: "Grátis",
                desc: "Para começar a estruturar suas propostas com marca própria.",
                precoMensal: "R$ 0",
                precoAnual: "R$ 0",
                cta: "Começar grátis",
                destaque: false,
                itens: [
                  "1 empresa configurada",
                  "Até 10 propostas ativas",
                  "Catálogo de serviços e base de clientes",
                  "Exportação em PDF A4 editorial",
                  "Envio de resumo pelo WhatsApp",
                ],
              },
              {
                nome: "Profissional",
                desc: "Para quem vende toda semana e quer rastreio e aceite digital.",
                precoMensal: "R$ 89",
                precoAnual: "R$ 69",
                cta: "Começar no Profissional",
                destaque: true,
                itens: [
                  "Até 5 empresas com identidades próprias",
                  "Propostas, modelos e clientes ilimitados",
                  "Link público com rastreamento de abertura",
                  "Aceite digital com hash SHA-256 e auditoria",
                  "Pipeline Kanban e assistente de redação",
                ],
              },
              {
                nome: "Multi-empresa",
                desc: "Para grupos, consultorias e agências com várias operações.",
                precoMensal: "R$ 219",
                precoAnual: "R$ 179",
                cta: "Começar no Multi-empresa",
                destaque: false,
                itens: [
                  "Empresas e marcas ilimitadas na conta",
                  "Tudo do plano Profissional incluído",
                  "Recorrência Setup + Mensal avançada",
                  "Trilha completa de auditoria exportável",
                  "Suporte prioritário para implantação",
                ],
              },
            ].map((plano) => (
              <div
                key={plano.nome}
                className={`flex flex-col justify-between rounded-xl border bg-white p-7 ${
                  plano.destaque ? "border-[#1d4ed8] ring-1 ring-[#1d4ed8]" : "border-black/10"
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#09090b]">{plano.nome}</h3>
                    {plano.destaque && (
                      <span className="text-sm font-medium text-[#1d4ed8]">Recomendado</span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-[#52525b]">{plano.desc}</p>

                  <div className="mt-6 flex items-baseline gap-1 tabular-nums">
                    <span className="text-3xl font-semibold tracking-tight text-[#09090b]">
                      {ciclo === "anual" ? plano.precoAnual : plano.precoMensal}
                    </span>
                    <span className="text-sm text-[#52525b]">/mês</span>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-black/10 pt-6 text-sm text-[#09090b]">
                    {plano.itens.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check size={16} className="mt-0.5 shrink-0 text-[#1d4ed8]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onIrParaApp("criar")}
                  className={`mt-8 h-11 w-full rounded-md text-sm font-medium transition-opacity duration-150 hover:opacity-90 ${
                    plano.destaque
                      ? "bg-[#1d4ed8] text-white"
                      : "border border-black/15 bg-white text-[#09090b] hover:bg-[#f4f4f5]"
                  }`}
                >
                  {plano.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-20 border-t border-black/10 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-[#09090b] sm:text-3xl">
            Perguntas frequentes
          </h2>
          <div className="mt-8 divide-y divide-black/10 border-y border-black/10">
            {FAQ_ITENS.map((item, idx) => {
              const aberta = faqAberta === idx;
              return (
                <div key={item.p}>
                  <button
                    type="button"
                    aria-expanded={aberta}
                    onClick={() => setFaqAberta(aberta ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium text-[#09090b]"
                  >
                    <span>{item.p}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-[#52525b] transition-transform duration-150 ${
                        aberta ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {aberta && (
                    <p className="pb-5 text-base leading-relaxed text-[#52525b]">{item.r}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-[#09090b] text-white">
        <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <h2 className="font-editorial mx-auto max-w-2xl text-3xl font-medium leading-tight tracking-tight sm:text-5xl">
            Sua próxima proposta pode sair pronta e rastreada hoje.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-[#a1a1aa]">
            Configure a identidade da sua empresa em minutos e acompanhe cada proposta até o
            aceite.
          </p>
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => onIrParaApp(logado ? "entrar" : "criar")}
              className="inline-flex h-12 items-center gap-2 rounded-md bg-white px-6 text-base font-medium text-[#09090b] transition-opacity duration-150 hover:opacity-90"
            >
              <span>{logado ? "Abrir meu painel" : "Criar conta gratuita"}</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-[#a1a1aa] sm:flex-row sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} PropostaFlow · Infraestrutura em São Paulo, Brasil</p>
            <div className="flex items-center gap-6">
              <a href="#produto" className="hover:text-white">
                Produto
              </a>
              <a href="#planos" className="hover:text-white">
                Planos
              </a>
              <a href="#faq" className="hover:text-white">
                FAQ
              </a>
              <button
                type="button"
                onClick={() => onIrParaApp("entrar")}
                className="font-medium text-white hover:underline"
              >
                Entrar
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
