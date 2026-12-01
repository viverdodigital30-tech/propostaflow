import { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Layers,
  Link2,
  Lock,
  Monitor,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";

const EMPRESAS_HERO = [
  {
    id: "horizonte",
    sigla: "SH",
    nome: "Studio Horizonte",
    segmento: "Consultoria empresarial",
    cor: "#0f766e",
    emNegociacao: "R$ 48.600",
    aprovado: "R$ 94.200",
    ticket: "R$ 11.900",
    conversao: "68%",
    propostas: [
      {
        titulo: "Reestruturação Comercial Q2",
        codigo: "PROP-2026-014",
        cliente: "Fernanda Alencar · Grupo Alvorada",
        status: "Aceita",
        corStatus: "#15803d",
        leituras: "4 leituras · SHA-256",
        valor: "R$ 5.600 + R$ 1.850/mês",
      },
      {
        titulo: "Diagnóstico e Governança de Vendas",
        codigo: "PROP-2026-015",
        cliente: "Marcos Vianna · Vianna Indústria",
        status: "Enviada",
        corStatus: "#2563eb",
        leituras: "3 leituras · há 18 min",
        valor: "R$ 18.400,00",
      },
      {
        titulo: "Treinamento Executivo de Fechamento",
        codigo: "PROP-2026-016",
        cliente: "Patrícia Lemos · Rede Solare",
        status: "Enviada",
        corStatus: "#2563eb",
        leituras: "1 leitura · vence em 2d",
        valor: "R$ 9.800,00",
      },
    ],
  },
  {
    id: "vertice",
    sigla: "VD",
    nome: "Vértice Digital",
    segmento: "Tecnologia e sites",
    cor: "#2563eb",
    emNegociacao: "R$ 64.200",
    aprovado: "R$ 128.500",
    ticket: "R$ 8.750",
    conversao: "71%",
    propostas: [
      {
        titulo: "Plataforma Institucional + SEO Técnico",
        codigo: "PROP-2026-041",
        cliente: "Carlos Mendes · Clínica Vida Plena",
        status: "Aceita",
        corStatus: "#15803d",
        leituras: "5 leituras · SHA-256",
        valor: "R$ 6.800 + R$ 590/mês",
      },
      {
        titulo: "Portal do Cliente e Integração ERP",
        codigo: "PROP-2026-042",
        cliente: "Juliana Pires · Pires & Associados",
        status: "Enviada",
        corStatus: "#2563eb",
        leituras: "2 leituras · há 9 min",
        valor: "R$ 24.900,00",
      },
      {
        titulo: "Landing Page de Captação B2B",
        codigo: "PROP-2026-043",
        cliente: "André Costa · Atlas Contábil",
        status: "Rascunho",
        corStatus: "#71717a",
        leituras: "Pronta para envio",
        valor: "R$ 3.900,00",
      },
    ],
  },
  {
    id: "kora",
    sigla: "KA",
    nome: "Kora Arquitetura",
    segmento: "Projetos e obras",
    cor: "#b45309",
    emNegociacao: "R$ 112.000",
    aprovado: "R$ 214.000",
    ticket: "R$ 27.100",
    conversao: "62%",
    propostas: [
      {
        titulo: "Projeto Executivo Sede Corporativa",
        codigo: "PROP-2026-008",
        cliente: "Ricardo Nogueira · Nogueira Logística",
        status: "Aceita",
        corStatus: "#15803d",
        leituras: "6 leituras · SHA-256",
        valor: "R$ 34.500,00",
      },
      {
        titulo: "Reforma e Luminotécnica Showroom",
        codigo: "PROP-2026-009",
        cliente: "Helena Duarte · Casa Norte",
        status: "Enviada",
        corStatus: "#2563eb",
        leituras: "2 leituras · hoje",
        valor: "R$ 42.000,00",
      },
      {
        titulo: "Estudo Preliminar Unidade Jardins",
        codigo: "PROP-2026-010",
        cliente: "Bruno Tavares · Café Estação",
        status: "Enviada",
        corStatus: "#2563eb",
        leituras: "1 leitura · até 18/12",
        valor: "R$ 16.800,00",
      },
    ],
  },
] as const;

export function HeroConsoleMockup() {
  const [idx, setIdx] = useState(1);
  const emp = EMPRESAS_HERO[idx];

  return (
    <div className="relative mx-auto max-w-6xl">
      <div className="pointer-events-none absolute -left-5 top-12 z-20 hidden w-64 -rotate-2 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_18px_38px_-10px_rgba(15,23,42,0.16)] xl:block">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563eb]">
            <Eye size={15} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">Cliente lendo agora</p>
            <p className="truncate text-sm text-slate-500">Vianna Indústria · 3ª leitura</p>
            <p className="mt-1 text-sm font-medium text-[#2563eb] tabular-nums">Há 18 segundos</p>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute -right-5 top-16 z-20 hidden w-64 rotate-2 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_18px_38px_-10px_rgba(15,23,42,0.16)] xl:block">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <ShieldCheck size={15} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">Aceite SHA-256 gravado</p>
            <p className="truncate text-sm text-slate-500">Clínica Vida Plena</p>
            <p className="mt-1 text-sm font-semibold text-emerald-700 tabular-nums">
              R$ 6.800 + R$ 590/mês
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_28px_70px_-20px_rgba(15,23,42,0.18)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          </div>

          <div className="flex items-center gap-1.5 rounded-md border border-slate-200/90 bg-white px-3 py-1 text-sm text-slate-500">
            <Lock size={12} className="text-emerald-600" />
            <span className="tabular-nums">https://app.propostaflow.com.br/propostas</span>
          </div>

          <div className="flex items-center gap-1.5 text-sm">
            <span className="hidden text-slate-500 sm:inline">Alternar empresa:</span>
            {EMPRESAS_HERO.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIdx(i)}
                aria-pressed={idx === i}
                className={`h-7 rounded-md px-2.5 text-sm font-medium transition-colors duration-150 ${
                  idx === i
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.sigla}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[216px_minmax(0,1fr)]">
          <div className="hidden flex-col justify-between border-r border-slate-200/80 bg-slate-50/60 p-3.5 lg:flex">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-white p-2.5">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sm font-bold text-white"
                  style={{ backgroundColor: emp.cor }}
                >
                  {emp.sigla}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{emp.nome}</p>
                  <p className="truncate text-sm text-slate-500">{emp.segmento}</p>
                </div>
              </div>

              <div className="space-y-1 text-sm">
                {[
                  [FileText, "Propostas", true],
                  [Users, "Clientes", false],
                  [Layers, "Catálogo", false],
                  [Palette, "Identidade visual", false],
                  [Building2, "Empresas", false],
                ].map(([Icone, rotulo, ativo]: any) => (
                  <div
                    key={rotulo}
                    className={`flex h-9 items-center gap-2.5 rounded-md px-2.5 ${
                      ativo
                        ? "bg-white font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200/80"
                        : "text-slate-600"
                    }`}
                  >
                    <Icone size={15} style={ativo ? { color: emp.cor } : undefined} />
                    <span>{rotulo}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200/80 pt-3 text-sm text-slate-500">
              <p className="font-medium text-slate-800">São Paulo · sa-east-1</p>
              <p>RLS multi-empresa ativo</p>
            </div>
          </div>

          <div className="min-w-0 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-5 py-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900">Propostas de {emp.nome}</p>
                <p className="text-sm text-slate-500">
                  Identidade visual, catálogo e pipeline sincronizados
                </p>
              </div>
              <span
                className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-white"
                style={{ backgroundColor: emp.cor }}
              >
                + Nova proposta
              </span>
            </div>

            <div className="grid grid-cols-2 border-b border-slate-200/80 sm:grid-cols-4 tabular-nums">
              <div className="border-b border-r border-slate-200/80 p-4 sm:border-b-0">
                <p className="text-sm text-slate-500">Em negociação</p>
                <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  {emp.emNegociacao}
                </p>
              </div>
              <div className="border-b border-slate-200/80 p-4 sm:border-b-0 sm:border-r">
                <p className="text-sm text-slate-500">Aprovado no mês</p>
                <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">
                  {emp.aprovado}
                </p>
              </div>
              <div className="border-r border-slate-200/80 p-4">
                <p className="text-sm text-slate-500">Ticket médio</p>
                <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">{emp.ticket}</p>
              </div>
              <div className="p-4">
                <p className="text-sm text-slate-500">Taxa de aprovação</p>
                <p className="mt-1 text-xl font-bold tracking-tight" style={{ color: emp.cor }}>
                  {emp.conversao}
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-200/80">
              {emp.propostas.map((p) => (
                <div
                  key={p.codigo}
                  className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{p.titulo}</p>
                    <p className="truncate text-sm text-slate-500">
                      {p.codigo} · {p.cliente}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end tabular-nums">
                    <span className="text-sm text-slate-500">{p.leituras}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-sm font-medium text-slate-800">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: p.corStatus }}
                      />
                      {p.status}
                    </span>
                    <span className="min-w-[150px] text-right text-sm font-semibold text-slate-900">
                      {p.valor}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RastreamentoMockup() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-18px_rgba(15,23,42,0.14)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/80 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563eb] text-white">
            <Link2 size={15} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Proposta de Consultoria Estratégica
            </p>
            <p className="text-sm text-slate-500 tabular-nums">
              PROP-2026-014 · Grupo Alvorada · R$ 5.600 + R$ 1.850/mês
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-sm font-medium text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Link público ativo
        </span>
      </div>

      <div className="grid grid-cols-2 border-b border-slate-200/80 sm:grid-cols-4 tabular-nums">
        <div className="border-b border-r border-slate-200/80 p-4 sm:border-b-0">
          <p className="text-sm text-slate-500">Aberturas</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">4</p>
          <p className="text-sm text-slate-500">Decisor + financeiro</p>
        </div>
        <div className="border-b border-slate-200/80 p-4 sm:border-b-0 sm:border-r">
          <p className="text-sm text-slate-500">Última leitura</p>
          <p className="mt-1 text-2xl font-bold text-[#2563eb]">Há 6 min</p>
          <p className="text-sm text-slate-500">Reabriu hoje</p>
        </div>
        <div className="border-r border-slate-200/80 p-4">
          <p className="text-sm text-slate-500">Validade</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">12 dias</p>
          <p className="text-sm text-slate-500">Dentro do prazo</p>
        </div>
        <div className="p-4">
          <p className="text-sm text-slate-500">Aceite online</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">Ativo</p>
          <p className="text-sm text-slate-500">Hash SHA-256</p>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:grid-cols-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">Trilha de eventos em tempo real</p>
          <ul className="mt-3 space-y-3 border-l-2 border-slate-200 pl-4 text-sm tabular-nums">
            <li>
              <p className="font-medium text-slate-900">4ª visualização pelo link público</p>
              <p className="text-slate-500">Hoje às 14:36 · Desktop · São Paulo, SP</p>
            </li>
            <li>
              <p className="font-medium text-slate-900">PDF baixado pelo destinatário</p>
              <p className="text-slate-500">Hoje às 11:20 · Desktop · São Paulo, SP</p>
            </li>
            <li>
              <p className="font-medium text-slate-900">1ª abertura via WhatsApp</p>
              <p className="text-slate-500">Ontem às 16:05 · Smartphone</p>
            </li>
            <li>
              <p className="font-medium text-slate-900">Link exclusivo gerado e enviado</p>
              <p className="text-slate-500">Ontem às 15:58 · Studio Horizonte</p>
            </li>
          </ul>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">Dispositivos que abriram</p>
            <div className="mt-4 space-y-3 text-sm tabular-nums">
              <div>
                <div className="flex items-center justify-between text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Monitor size={14} className="text-[#2563eb]" /> Computador
                  </span>
                  <span className="font-semibold">75%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-3/4 rounded-full bg-[#2563eb]" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Smartphone size={14} className="text-slate-500" /> Celular (WhatsApp)
                  </span>
                  <span className="font-semibold">25%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full w-1/4 rounded-full bg-slate-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-sm text-slate-800">
            <p className="font-semibold text-[#1d4ed8]">Momento ideal para follow-up</p>
            <p className="mt-0.5 text-slate-600">
              O cliente reabriu a proposta duas vezes hoje. Chame no WhatsApp com o resumo pronto.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function KanbanPipelineMockup() {
  const colunas = [
    {
      nome: "Rascunho",
      cor: "#71717a",
      soma: "R$ 14.200",
      itens: [
        {
          titulo: "Implantação Financeira BPO",
          cliente: "Atlas Contábil",
          valor: "R$ 2.400/mês",
          rodape: "Criada hoje",
        },
      ],
    },
    {
      nome: "Enviada",
      cor: "#2563eb",
      soma: "R$ 43.100",
      itens: [
        {
          titulo: "Portal do Cliente + ERP",
          cliente: "Pires & Associados",
          valor: "R$ 24.900,00",
          rodape: "3 visualizações",
        },
        {
          titulo: "Diagnóstico Comercial",
          cliente: "Vianna Indústria",
          valor: "R$ 18.200,00",
          rodape: "Vence em 2 dias",
        },
      ],
    },
    {
      nome: "Aceita",
      cor: "#15803d",
      soma: "R$ 94.200",
      itens: [
        {
          titulo: "Reestruturação Comercial Q2",
          cliente: "Grupo Alvorada",
          valor: "R$ 5.600 + R$ 1.850/mês",
          rodape: "Aceite SHA-256",
        },
        {
          titulo: "Projeto Sede Corporativa",
          cliente: "Nogueira Logística",
          valor: "R$ 34.500,00",
          rodape: "Aceite SHA-256",
        },
      ],
    },
    {
      nome: "Recusada",
      cor: "#dc2626",
      soma: "R$ 8.900",
      itens: [
        {
          titulo: "Campanha Pontual Q1",
          cliente: "Bela Vista Eventos",
          valor: "R$ 8.900,00",
          rodape: "Adiada pelo cliente",
        },
      ],
    },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-18px_rgba(15,23,42,0.14)]">
      <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-5 py-3 text-sm text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        </div>
        <span className="font-medium text-slate-700">Visão Pipeline Kanban · Tempo real</span>
        <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
          <Clock size={13} /> Atualizado agora
        </span>
      </div>

      <div className="grid gap-3.5 bg-slate-50/50 p-4 sm:grid-cols-2 lg:grid-cols-4">
        {colunas.map((c) => (
          <div
            key={c.nome}
            className="flex flex-col rounded-xl border border-slate-200/80 bg-slate-100/70 p-2.5"
          >
            <div className="flex items-center justify-between px-2 py-1.5 text-sm tabular-nums">
              <span className="inline-flex items-center gap-2 font-semibold text-slate-900">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c.cor }} />
                {c.nome}
              </span>
              <span className="font-medium text-slate-500">{c.soma}</span>
            </div>

            <div className="mt-2 space-y-2.5">
              {c.itens.map((item) => (
                <div
                  key={item.titulo}
                  className="rounded-lg border border-slate-200/90 bg-white p-3.5 shadow-sm"
                >
                  <p className="text-sm font-semibold text-slate-900">{item.titulo}</p>
                  <p className="mt-0.5 text-sm text-slate-500">{item.cliente}</p>
                  <p className="mt-2.5 text-sm font-bold text-slate-900 tabular-nums">
                    {item.valor}
                  </p>
                  <div className="mt-2 border-t border-slate-100 pt-2 text-sm text-slate-500">
                    {item.rodape}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ConstrutorInterativoMockup() {
  const [aba, setAba] = useState<"marca" | "catalogo" | "modelos" | "ia">("marca");
  const [corDemo, setCorDemo] = useState("#2563eb");
  const [editorial, setEditorial] = useState(false);

  const abas = [
    {
      id: "marca" as const,
      Icone: Palette,
      titulo: "Identidade por empresa",
      desc: "Logotipo, paleta com contraste automático, tema claro ou escuro e tipografia própria.",
    },
    {
      id: "catalogo" as const,
      Icone: Layers,
      titulo: "Catálogo com recorrência",
      desc: "Serviços salvos com preço padrão e separação automática entre setup único e mensalidade.",
    },
    {
      id: "modelos" as const,
      Icone: FileText,
      titulo: "Modelos próprios da operação",
      desc: "Transforme qualquer proposta vencedora em modelo reutilizável para toda a empresa.",
    },
    {
      id: "ia" as const,
      Icone: Sparkles,
      titulo: "Redação comercial assistida",
      desc: "Estruture apresentação, diagnóstico e solução a partir de um briefing rápido do cliente.",
    },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[420px_minmax(0,1fr)] lg:items-center">
      <div className="space-y-2.5" role="tablist" aria-label="Recursos de criação">
        {abas.map(({ id, Icone, titulo, desc }) => {
          const ativa = aba === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={ativa}
              onClick={() => setAba(id)}
              className={`w-full rounded-2xl border p-4 text-left transition-colors duration-150 ${
                ativa
                  ? "border-[#2563eb] bg-white shadow-[0_12px_32px_-12px_rgba(37,99,235,0.2)]"
                  : "border-slate-200/80 bg-white/60 hover:bg-white"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    ativa ? "bg-[#2563eb] text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Icone size={17} />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{titulo}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_24px_60px_-18px_rgba(15,23,42,0.14)] sm:p-8">
        {aba === "marca" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-600">Cor da marca:</span>
                {["#2563eb", "#0f766e", "#b45309", "#7c3aed", "#09090b"].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Cor ${hex}`}
                    onClick={() => setCorDemo(hex)}
                    className={`h-7 w-7 rounded-full transition-transform duration-150 ${
                      corDemo === hex ? "scale-110 ring-2 ring-slate-900 ring-offset-2" : ""
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-sm">
                <button
                  type="button"
                  onClick={() => setEditorial(false)}
                  className={`rounded-md px-3 py-1 ${
                    !editorial ? "bg-white font-semibold text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  Moderna
                </button>
                <button
                  type="button"
                  onClick={() => setEditorial(true)}
                  className={`rounded-md px-3 py-1 ${
                    editorial ? "bg-white font-semibold text-slate-900 shadow-sm" : "text-slate-600"
                  }`}
                >
                  Editorial
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <div className="h-2 w-full" style={{ backgroundColor: corDemo }} />
              <div className="p-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-900">Sua Empresa Consultoria</span>
                  <span className="text-slate-500 tabular-nums">PROP-2026-019</span>
                </div>
                <h4
                  className={`mt-5 text-2xl text-slate-900 sm:text-3xl ${
                    editorial ? "font-editorial font-medium" : "font-bold tracking-tight"
                  }`}
                >
                  Proposta de Expansão Comercial
                </h4>
                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-200 pt-4 text-sm tabular-nums">
                  <span className="text-slate-500">Investimento total previsto</span>
                  <span className="text-lg font-bold" style={{ color: corDemo }}>
                    R$ 14.800,00
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {aba === "catalogo" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <p className="text-base font-semibold text-slate-900">
                Separação automática Setup + Mensalidade
              </p>
              <span className="text-sm font-medium text-[#2563eb]">1 clique para inserir</span>
            </div>
            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 text-sm tabular-nums">
              <div className="flex items-center justify-between p-3.5">
                <div>
                  <p className="font-semibold text-slate-900">Diagnóstico e implantação inicial</p>
                  <p className="text-slate-500">Cobrança única · projeto fechado</p>
                </div>
                <span className="font-semibold text-slate-900">R$ 4.800,00</span>
              </div>
              <div className="flex items-center justify-between p-3.5">
                <div>
                  <p className="font-semibold text-slate-900">Acompanhamento e otimização contínua</p>
                  <p className="text-slate-500">Recorrente mensal · contrato 6 meses</p>
                </div>
                <span className="font-semibold text-[#2563eb]">R$ 1.950,00/mês</span>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900 p-4 text-sm text-white tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-300">Investimento único (setup)</span>
                <span className="font-semibold">R$ 4.800,00</span>
              </div>
              <div className="mt-1.5 flex justify-between">
                <span className="text-slate-300">Mensalidade recorrente</span>
                <span className="font-semibold text-blue-400">R$ 1.950,00/mês</span>
              </div>
            </div>
          </div>
        )}

        {aba === "modelos" && (
          <div className="space-y-3.5">
            <p className="text-base font-semibold text-slate-900">
              Biblioteca exclusiva de cada empresa
            </p>
            {[
              ["Consultoria Trimestral Executiva", "3 entregáveis · R$ 5.600 + R$ 1.850/mês"],
              ["Desenvolvimento Institucional Completo", "4 entregáveis · R$ 6.800,00"],
              ["Gestão de Tráfego e Conteúdo B2B", "3 entregáveis · R$ 1.200 + R$ 2.900/mês"],
            ].map(([nome, meta]) => (
              <div
                key={nome}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{nome}</p>
                  <p className="mt-0.5 text-slate-500 tabular-nums">{meta}</p>
                </div>
                <span className="font-medium text-[#2563eb]">Usar modelo →</span>
              </div>
            ))}
          </div>
        )}

        {aba === "ia" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold text-slate-900">Briefing informado (2 linhas)</p>
              <p className="mt-1 text-slate-600">
                "Rede de clínicas odontológicas buscando padronizar o atendimento comercial e dobrar
                avaliações particulares em 90 dias."
              </p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 text-sm">
              <p className="font-semibold text-[#1d4ed8]">Solução redigida sob medida</p>
              <p className="mt-1.5 leading-relaxed text-slate-700">
                Estruturamos o processo comercial da recepção ao fechamento, com roteiros de
                abordagem, cadência de retorno no WhatsApp e acompanhamento quinzenal de metas por
                unidade para elevar a conversão de orçamentos particulares.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function CertificadoComplianceMockup() {
  return (
    <div className="relative mx-auto max-w-lg pt-4">
      <div className="absolute -right-2 top-0 hidden w-72 rotate-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500 shadow-md sm:block">
        <p className="font-semibold text-slate-800">Trilha de Auditoria · #014</p>
        <p className="mt-1 tabular-nums">4 aberturas registradas · São Paulo, SP</p>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-16px_rgba(15,23,42,0.18)] sm:-rotate-1">
        <div className="h-1.5 w-full bg-[#2563eb]" />
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-emerald-700">Aceite digital registrado</p>
              <h3 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900">
                Proposta aprovada e formalizada
              </h3>
              <p className="mt-0.5 text-sm text-slate-500">
                Grupo Alvorada Ltda · CNPJ 33.120.440/0001-88
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={22} />
            </span>
          </div>

          <dl className="mt-6 divide-y divide-slate-200/80 text-sm tabular-nums">
            {[
              ["Signatário", "Fernanda Alencar · Diretora"],
              ["Data e horário", "29/11/2026 · 14:42:18 BRT"],
              ["Documento", "PROP-2026-014"],
              ["Custódia dos dados", "São Paulo, Brasil (sa-east-1)"],
            ].map(([rotulo, valor]) => (
              <div key={rotulo} className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-500">{rotulo}</dt>
                <dd className="text-right font-semibold text-slate-900">{valor}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 rounded-xl bg-[#09090b] p-4 text-white">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Hash criptográfico SHA-256 do documento</span>
              <span className="text-emerald-400">Íntegro</span>
            </div>
            <p className="mt-1.5 break-all text-xs font-medium leading-relaxed text-blue-300 tabular-nums">
              8f4e2a9c1b7d6043e5f812a7c90d4b31a6c8e2194f0b7d3a5c1e9f82b4d6a10c
            </p>
          </div>

          <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck size={14} className="shrink-0 text-[#2563eb]" />
            Validade jurídica conforme MP 2.200-2/2001 (§2º) e Lei 14.063/2020.
          </p>
        </div>
      </div>
    </div>
  );
}
