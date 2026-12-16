import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Columns3,
  Eye,
  FileStack,
  FileText,
  Flame,
  HelpCircle,
  Laptop,
  LayoutGrid,
  Layers,
  Lock,
  MapPin,
  MessageCircle,
  Palette,
  Pause,
  Pencil,
  Phone,
  Play,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from "lucide-react";
import { LogoPropostaFlow } from "../LogoPropostaFlow";

/* ============================================================================
   1. HERO SHOWCASE STAGE: Dashboard Browser + 5 Floating 3D Perspective Cards
   ============================================================================ */
export function HeroDashboardStage({ onCta }: { onCta: () => void }) {
  return (
    <div className="relative mx-auto max-w-[1160px] pt-2 xl:px-10">
      {/* FLOATING CARD 1: Top-Right Live Notification (+2deg) */}
      <div className="mb-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.16)] sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
              RM
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Ricardo Mendes</p>
              <p className="text-[11px] text-slate-500">Diretor · Grupo Alvorada</p>
            </div>
          </div>
          <span className="text-[11px] font-medium text-emerald-600">há 19s</span>
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-emerald-700">
          <span className="inline-flex items-center gap-1">
            <Bell size={12} /> ABRIU A PROPOSTA AGORA
          </span>
          <span className="tabular-nums">São Paulo · iPhone</span>
        </div>
      </div>

      {/* CENTRAL BROWSER FRAME */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_30px_90px_-20px_rgba(15,23,42,0.16)]">
        {/* Browser Chrome */}
        <div className="flex h-10 items-center justify-between border-b border-slate-100 bg-slate-50/90 px-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          </div>
          <div className="flex h-6 items-center gap-1.5 rounded-md border border-slate-200/80 bg-white px-3 text-[11px] text-slate-500">
            <Lock size={10} className="text-emerald-600" />
            <span>https://propostasflow.com.br/app/dashboard</span>
          </div>
          <div className="w-10" />
        </div>

        {/* App Workspace Grid */}
        <div className="grid lg:grid-cols-12">
          {/* Left Sidebar */}
          <div className="hidden border-r border-slate-100 bg-[#fbfcfd] p-3.5 lg:col-span-3 lg:block">
            <div className="px-1.5 py-1">
              <LogoPropostaFlow variante="horizontal" fundo="claro" className="h-6 w-auto" />
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-sky-200/80 bg-sky-50/60 px-2.5 py-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0284c7] text-[11px] font-bold text-white">
                  CB
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-slate-900">Comercial Brasil</p>
                  <p className="text-[10px] text-slate-500">Administrador</p>
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-0.5 text-xs">
              {[
                [LayoutGrid, "Dashboard", true],
                [FileText, "Propostas", false],
                [FileStack, "Modelos", false],
                [Layers, "Produtos & Serviços", false],
                [Users, "Clientes", false],
                [ShieldCheck, "Aprovações", false],
                [Columns3, "Pipeline de Vendas", false],
                [BarChart3, "Insights e Estatísticas", false],
                [Activity, "Logs de Acesso", false],
                [Settings, "Configurações", false],
                [HelpCircle, "Central de Ajuda", false],
              ].map(([Icone, rotulo, ativo]: any) => (
                <div
                  key={rotulo}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 ${
                    ativo
                      ? "bg-sky-50 font-semibold text-[#0284c7]"
                      : "text-slate-500"
                  }`}
                >
                  <Icone size={13} />
                  <span className="truncate">{rotulo}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Dashboard Content */}
          <div className="p-4 sm:p-6 lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex h-8 w-64 items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 text-xs text-slate-400">
                <Search size={12} />
                <span>Buscar propostas, clientes...</span>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                Plano Pro · 14 dias liberados
              </span>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <p className="text-base font-bold text-slate-900">Dashboard Comercial</p>
                <p className="text-[11px] text-slate-500">Comercial Brasil · Últimos 90 dias</p>
              </div>
            </div>

            {/* 5 Sparkline KPIs */}
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {[
                { val: "48", rot: "ATIVAS", cor: "#0ea5e9", path: "M0,18 Q18,16 32,12 T68,9 T100,4" },
                { val: "16", rot: "AGUARDANDO", cor: "#f59e0b", path: "M0,15 Q24,9 48,13 T80,10 T100,14" },
                { val: "41%", rot: "CONVERSÃO", cor: "#10b981", path: "M0,19 Q25,15 50,12 T78,8 T100,3" },
                { val: "R$ 114k", rot: "RECEITA", cor: "#059669", path: "M0,20 Q30,17 55,11 T82,7 T100,2" },
                { val: "1.8h", rot: "RESPOSTA", cor: "#8b5cf6", path: "M0,8 Q28,11 54,13 T82,15 T100,17" },
              ].map((k) => (
                <div
                  key={k.rot}
                  className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm tabular-nums"
                >
                  <p className="text-base font-extrabold text-slate-900">{k.val}</p>
                  <p className="text-[10px] font-semibold tracking-wide text-slate-400">{k.rot}</p>
                  <svg viewBox="0 0 100 22" className="mt-2 h-4 w-full overflow-visible">
                    <path
                      d={k.path}
                      fill="none"
                      stroke={k.cor}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              ))}
            </div>

            {/* Funnel + Activity Row */}
            <div className="mt-4 grid gap-3.5 md:grid-cols-12">
              <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 md:col-span-7">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">Funil de Vendas</span>
                  <span className="text-[11px] text-slate-500 tabular-nums">86 enviadas</span>
                </div>

                {/* Colorful Trapezoid Funnel */}
                <div className="mt-3 flex flex-col items-center space-y-1.5 text-[11px] font-bold text-white tabular-nums">
                  <div
                    className="flex h-7 w-full items-center justify-center rounded-sm bg-gradient-to-r from-amber-500 to-orange-500 shadow-sm"
                    style={{ clipPath: "polygon(0 0, 100% 0, 93% 100%, 7% 100%)" }}
                  >
                    Enviadas 86 · 100%
                  </div>
                  <div
                    className="flex h-7 w-[86%] items-center justify-center rounded-sm bg-gradient-to-r from-violet-500 to-purple-500 shadow-sm"
                    style={{ clipPath: "polygon(0 0, 100% 0, 91% 100%, 9% 100%)" }}
                  >
                    Visualizadas 68 · 79%
                  </div>
                  <div
                    className="flex h-7 w-[70%] items-center justify-center rounded-sm bg-gradient-to-r from-pink-500 to-rose-500 shadow-sm"
                    style={{ clipPath: "polygon(0 0, 100% 0, 89% 100%, 11% 100%)" }}
                  >
                    Em Negociação 31 · 36%
                  </div>
                  <div
                    className="flex h-7 w-[54%] items-center justify-center rounded-sm bg-gradient-to-r from-emerald-500 to-teal-500 shadow-sm"
                    style={{ clipPath: "polygon(0 0, 100% 0, 88% 100%, 12% 100%)" }}
                  >
                    Aprovadas 22 · 26%
                  </div>
                  <div
                    className="flex h-6 w-[38%] items-center justify-center rounded-sm bg-rose-500/90 text-[10px]"
                    style={{ clipPath: "polygon(0 0, 100% 0, 86% 100%, 14% 100%)" }}
                  >
                    Recusadas 5
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-[11px] tabular-nums">
                  <span className="text-slate-500">Valor ativo no pipeline</span>
                  <strong className="font-bold text-slate-900">R$ 512.400,00</strong>
                </div>
              </div>

              <div className="space-y-3 md:col-span-5">
                <div className="rounded-xl border border-slate-100 bg-white p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">Atividade Recente</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> ao vivo
                    </span>
                  </div>
                  <div className="mt-2.5 space-y-2.5 text-[11px]">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                        <Eye size={11} />
                      </span>
                      <div>
                        <p className="text-slate-800">
                          <strong>Ricardo Mendes</strong> abriu <strong>Grupo Alvorada</strong>
                        </p>
                        <p className="text-[10px] text-emerald-600">há 19s · lendo Investimento</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                        <CheckCircle2 size={11} />
                      </span>
                      <div>
                        <p className="text-slate-800">
                          <strong>Clínica Vida</strong> assinou proposta com SHA-256
                        </p>
                        <p className="text-[10px] text-slate-400">há 14 min · R$ 18.900</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                        <Send size={11} />
                      </span>
                      <div>
                        <p className="text-slate-800">
                          <strong>Mariana Costa</strong> enviou para <strong>Atlas Contábil</strong>
                        </p>
                        <p className="text-[10px] text-slate-400">há 28 min</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 text-[11px]">
                  <p className="flex items-center gap-1.5 font-bold text-amber-800">
                    <AlertTriangle size={12} /> Precisam de atenção (4)
                  </p>
                  <p className="mt-0.5 text-amber-700">
                    2 propostas quentes vencem nas próximas 48 horas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DESKTOP FLOATING 3D CARDS OVERLAPPING EDGES */}
      {/* 1. Top-Right: Live Open Notification */}
      <div className="hidden xl:block xl:absolute xl:-right-4 xl:-top-8 xl:z-20 xl:w-[295px] xl:rotate-[2deg]">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_24px_60px_-12px_rgba(15,23,42,0.2)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                RM
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Ricardo Mendes</p>
                <p className="text-[11px] text-slate-500">Diretor · Grupo Alvorada</p>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 tabular-nums">há 19s</span>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-emerald-600">
            <Bell size={12} /> ABRIU A PROPOSTA
          </p>

          <svg viewBox="0 0 220 32" className="mt-1.5 h-7 w-full">
            <defs>
              <linearGradient id="pf-live-open" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,24 Q45,22 85,18 T155,13 T220,7 L220,32 L0,32 Z"
              fill="url(#pf-live-open)"
            />
            <path
              d="M0,24 Q45,22 85,18 T155,13 T220,7"
              fill="none"
              stroke="#10b981"
              strokeWidth="2"
            />
          </svg>

          <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <MapPin size={11} /> São Paulo
            </span>
            <span className="inline-flex items-center gap-1">
              <Smartphone size={11} /> Celular
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock size={11} /> 3m 48s
            </span>
          </div>

          <button
            type="button"
            onClick={onCta}
            className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 text-xs font-bold text-white transition-opacity duration-150 hover:opacity-90"
          >
            <Phone size={12} /> Ligar agora
          </button>
        </div>
      </div>

      {/* 2. Mid-Left: Hot Pipeline Mini Card */}
      <div className="hidden xl:block xl:absolute xl:-left-6 xl:top-[210px] xl:z-20 xl:w-[235px] xl:-rotate-[1.5deg]">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_22px_50px_-12px_rgba(15,23,42,0.18)]">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold tracking-wide text-slate-500">PIPELINE</span>
            <span className="font-semibold text-slate-700 tabular-nums">5 quentes</span>
          </div>
          <div className="mt-3 space-y-2.5 text-xs tabular-nums">
            {[
              { nome: "Grupo Alvorada", val: "R$ 54.800", score: "91", quente: true },
              { nome: "Vianna Indústria", val: "R$ 32.400", score: "74", quente: false },
              { nome: "Rede Solare", val: "R$ 19.600", score: "58", quente: false },
            ].map((item) => (
              <div key={item.nome} className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold text-slate-900">{item.nome}</p>
                  <p className="text-[11px] text-slate-500">{item.val}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                    item.quente
                      ? "bg-orange-50 text-orange-600"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {item.quente && <Flame size={11} />}
                  {item.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Lower-Right: Daily Hot Score */}
      <div className="hidden xl:block xl:absolute xl:-right-6 xl:-bottom-6 xl:z-20 xl:w-[225px] xl:rotate-[1.5deg]">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_22px_50px_-12px_rgba(15,23,42,0.18)]">
          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-slate-400">
            <span>SCORE · HOJE</span>
            <CheckCircle2 size={13} className="text-emerald-500" />
          </div>
          <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
            <strong className="text-xl font-extrabold text-slate-950">+14</strong> propostas quentes
          </p>
          <div className="mt-2.5 grid grid-cols-6 gap-1">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <span
                key={n}
                className={`h-1.5 rounded-full ${n <= 5 ? "bg-emerald-500" : "bg-emerald-200"}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 4. Bottom-Left: AI Action Suggestion */}
      <div className="hidden xl:block xl:absolute xl:left-4 xl:-bottom-8 xl:z-20 xl:w-[265px] xl:-rotate-[2deg]">
        <div className="rounded-2xl border border-sky-200/90 bg-white p-4 shadow-[0_24px_55px_-14px_rgba(2,132,199,0.2)]">
          <div className="flex items-center justify-between text-[10px]">
            <span className="inline-flex items-center gap-1 font-bold text-[#0284c7]">
              <Sparkles size={11} /> SUGESTÃO DA IA
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700 tabular-nums">
              ● 92% confiança
            </span>
          </div>
          <p className="mt-2 text-xs font-bold text-slate-900">
            Aborde Ricardo agora: releu Investimento 3x em 1m 52s.
          </p>
          <button
            type="button"
            onClick={onCta}
            className="mt-2.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-[#0284c7] text-[11px] font-bold text-white transition-opacity duration-150 hover:opacity-90"
          >
            <MessageCircle size={12} /> Chamar no WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. POST-SEND INTELLIGENCE & INTERACTIVE SESSION REPLAY (#tracking)
   ============================================================================ */
export function InsightsSessaoMockup() {
  const [modoReplay, setModoReplay] = useState<"replay" | "cliques" | "mapa">("replay");
  const [tocando, setTocando] = useState(true);
  const [velocidade, setVelocidade] = useState<"1x" | "2x" | "4x">("1x");
  const [segundo, setSegundo] = useState(14);

  useEffect(() => {
    if (!tocando) return;
    const ms = velocidade === "4x" ? 280 : velocidade === "2x" ? 500 : 950;
    const t = setInterval(() => {
      setSegundo((s) => (s >= 38 ? 4 : s + 1));
    }, ms);
    return () => clearInterval(t);
  }, [tocando, velocidade]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_28px_80px_-20px_rgba(15,23,42,0.14)]">
      {/* Browser Bar */}
      <div className="flex h-9 items-center justify-between border-b border-slate-100 bg-slate-50 px-3.5 text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        </div>
        <span className="flex items-center gap-1 rounded border border-slate-200/80 bg-white px-2.5 py-0.5 text-[10px]">
          <Lock size={9} className="text-emerald-600" />
          https://propostasflow.com.br/proposta/2847/insights
        </span>
        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-[#0284c7]">
          Plano: Pro
        </span>
      </div>

      <div className="p-4 sm:p-5">
        {/* Proposal Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-950">Proposta de Consultoria Executiva</h3>
              <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-[#0284c7]">
                Visualizada
              </span>
            </div>
            <p className="text-[11px] text-slate-500 tabular-nums">
              Vianna Indústria S/A · R$ 59.300,00
            </p>
          </div>
          <span className="text-[11px] font-medium text-emerald-600">● Leitura ativa</span>
        </div>

        {/* 4 Top KPIs */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            ["VISUALIZAÇÕES", "3", "2 decisores únicos"],
            ["TEMPO MÉDIO", "42s", "Total: 2m 06s"],
            ["CONTEÚDO LIDO", "89%", "Apareceu na tela"],
            ["INTERAÇÕES", "4", "Cliques nos itens"],
          ].map(([rot, val, sub]) => (
            <div
              key={rot}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 tabular-nums"
            >
              <p className="text-[10px] font-semibold tracking-wider text-slate-400">{rot}</p>
              <p className="mt-1 text-lg font-extrabold text-slate-950">{val}</p>
              <p className="text-[10px] text-slate-500">{sub}</p>
            </div>
          ))}
        </div>

        {/* Middle 3-Card Row */}
        <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
          {/* Score & Dispositivos */}
          <div className="rounded-xl border border-slate-100 p-3 text-[11px] tabular-nums">
            <p className="font-bold text-slate-900">Score & Dispositivos</p>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-slate-950">84</span>
              <span className="font-semibold text-emerald-600">↗ Alta intenção</span>
            </div>
            <div className="mt-3 space-y-2">
              {[
                [Laptop, "Computador", 62],
                [Smartphone, "Celular", 28],
                [Tablet, "Tablet", 10],
              ].map(([Icone, nome, pct]: any) => (
                <div key={nome}>
                  <div className="flex items-center justify-between text-[10px] text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Icone size={10} /> {nome}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Engajamento por Seção */}
          <div className="rounded-xl border border-slate-100 p-3 text-[11px] tabular-nums">
            <p className="font-bold text-slate-900">Engajamento por Seção</p>
            <div className="mt-2.5 space-y-1.5">
              {[
                ["Investimento", "18.4s", 96],
                ["Aprovar Proposta", "12.5s", 74],
                ["Cronograma", "9.1s", 56],
                ["Condições Comerciais", "6.8s", 44],
                ["Garantias e SLA", "5.2s", 34],
              ].map(([sec, tempo, pct]: any) => (
                <div key={sec}>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-slate-700">{sec}</span>
                    <strong className="text-slate-900">{tempo}</strong>
                  </div>
                  <div className="mt-0.5 h-1.5 rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0284c7]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Linha do Tempo */}
          <div className="rounded-xl border border-slate-100 p-3 text-[11px] tabular-nums">
            <p className="font-bold text-slate-900">Linha do Tempo</p>
            <ul className="mt-2.5 space-y-2.5">
              {[
                ["Criação", "Hoje às 09:15", "bg-slate-200 text-slate-700"],
                ["1º Envio", "Hoje às 09:22", "bg-sky-100 text-[#0284c7]"],
                ["1ª Leitura", "Hoje às 11:08", "bg-emerald-100 text-emerald-700"],
                ["Reabertura Sócio", "Há 6 minutos", "bg-orange-100 text-orange-700"],
              ].map(([tit, sub, cor]) => (
                <li key={tit} className="flex items-start gap-2">
                  <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${cor.split(" ")[0]}`} />
                  <div className="leading-tight">
                    <p className="font-semibold text-slate-900">{tit}</p>
                    <p className="text-[10px] text-slate-500">{sub}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Row: Acessos + Interactive Session Replay */}
        <div className="mt-3.5 grid gap-3 lg:grid-cols-12">
          <div className="space-y-2 rounded-xl border border-slate-100 p-3 text-[10px] tabular-nums lg:col-span-5">
            <p className="text-[11px] font-bold text-slate-900">Acessos & Dispositivos</p>
            {[
              {
                quando: "Hoje às 14:20",
                pct: "100%",
                dur: "54s",
                dev: "Computador · Chrome · Windows",
                detalhe: "Foco principal: Investimento",
              },
              {
                quando: "Hoje às 11:08",
                pct: "92%",
                dur: "48s",
                dev: "Celular · Safari · iOS",
                detalhe: "Foco principal: Solução proposta",
              },
            ].map((a) => (
              <div
                key={a.quando}
                className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5"
              >
                <div className="flex items-center justify-between font-semibold text-slate-900">
                  <span>{a.quando}</span>
                  <span className="text-emerald-600">
                    {a.pct} · {a.dur}
                  </span>
                </div>
                <p className="mt-1 text-slate-500">{a.dev}</p>
                <p className="mt-0.5 text-slate-400">{a.detalhe}</p>
              </div>
            ))}
          </div>

          {/* Interactive Reading Telemetry Panel */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-bold text-slate-900">Telemetria de leitura ao vivo</p>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[10px]">
                {(
                  [
                    ["replay", "Blocos"],
                    ["cliques", "Valores"],
                    ["mapa", "Foco"],
                  ] as const
                ).map(([id, rot]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setModoReplay(id)}
                    className={`rounded-md px-2 py-0.5 font-semibold transition-colors duration-150 ${
                      modoReplay === id
                        ? "bg-[#0284c7] text-white"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {rot}
                  </button>
                ))}
              </div>
            </div>

            {/* Simulated Proposal Viewport inside Telemetry Panel */}
            <div className="relative mt-2.5 overflow-hidden rounded-lg border border-slate-200 bg-white p-3 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0284c7]">
                  Investimento
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> MONITORADO
                </span>
              </div>
              <p className="mt-1 font-bold text-slate-900">Implementação Comercial Completa</p>

              <div className="mt-2 space-y-1.5 text-[10px] tabular-nums">
                <div
                  className={`flex items-center justify-between rounded-md border p-2 transition-colors duration-200 ${
                    modoReplay === "mapa"
                      ? "border-amber-300 bg-amber-50/80"
                      : "border-slate-100 bg-slate-50/70"
                  }`}
                >
                  <span className="font-semibold text-slate-800">Setup + Arquitetura de Funil</span>
                  <strong className="text-slate-950">R$ 12.500,00</strong>
                </div>
                <div
                  className={`flex items-center justify-between rounded-md border p-2 transition-colors duration-200 ${
                    modoReplay === "cliques"
                      ? "border-sky-300 bg-sky-50/80 ring-2 ring-sky-400/30"
                      : "border-slate-100 bg-slate-50/70"
                  }`}
                >
                  <span className="font-semibold text-slate-800">Acompanhamento Mensal</span>
                  <strong className="text-[#0284c7]">R$ 2.800,00/mês</strong>
                </div>
              </div>
            </div>

            {/* Scrubber & Speed Controls */}
            <div className="mt-2.5 space-y-2 tabular-nums">
              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <span>00:{String(segundo).padStart(2, "0")}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-[width] duration-200"
                    style={{ width: `${Math.round((segundo / 38) * 100)}%` }}
                  />
                </div>
                <span>00:38</span>
              </div>

              <div className="flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTocando((v) => !v)}
                    aria-label={tocando ? "Pausar replay" : "Reproduzir replay"}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:text-slate-950"
                  >
                    {tocando ? <Pause size={10} /> : <Play size={10} />}
                  </button>
                  {(["1x", "2x", "4x"] as const).map((vel) => (
                    <button
                      key={vel}
                      type="button"
                      onClick={() => setVelocidade(vel)}
                      className={`rounded px-1.5 py-0.5 font-bold ${
                        velocidade === vel
                          ? "bg-emerald-500 text-white"
                          : "text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {vel}
                    </button>
                  ))}
                </div>
                <span className="text-slate-500">● Pular trechos parados</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. FULL 6-COLUMN KANBAN PIPELINE MOCKUP (#pipeline)
   ============================================================================ */
const COLUNAS_KANBAN = [
  {
    nome: "Rascunho",
    cor: "bg-slate-100 text-slate-700",
    dot: "bg-slate-400",
    total: "R$ 14.200",
    cards: [
      {
        cod: "PROP-049",
        titulo: "Implantação CRM B2B",
        cliente: "Atlas Contábil",
        valor: "R$ 14.200",
        quente: false,
        expirando: false,
        score: 0,
      },
    ],
  },
  {
    nome: "Enviada",
    cor: "bg-amber-50 text-amber-700",
    dot: "bg-amber-500",
    total: "R$ 41.500",
    cards: [
      {
        cod: "PROP-046",
        titulo: "Reestruturação Comercial",
        cliente: "Rede Solare",
        valor: "R$ 22.900",
        quente: false,
        expirando: true,
        score: 48,
      },
      {
        cod: "PROP-047",
        titulo: "Treinamento Executivo",
        cliente: "Pires & Associados",
        valor: "R$ 18.600",
        quente: false,
        expirando: false,
        score: 35,
      },
    ],
  },
  {
    nome: "Visualizada",
    cor: "bg-sky-50 text-[#0284c7]",
    dot: "bg-[#0ea5e9]",
    total: "R$ 87.200",
    cards: [
      {
        cod: "PROP-044",
        titulo: "Plataforma Digital + SEO",
        cliente: "Grupo Alvorada",
        valor: "R$ 54.800",
        quente: true,
        expirando: false,
        score: 91,
      },
      {
        cod: "PROP-045",
        titulo: "Consultoria de Governança",
        cliente: "Vianna Indústria",
        valor: "R$ 32.400",
        quente: true,
        expirando: true,
        score: 78,
      },
    ],
  },
  {
    nome: "Em Negociação",
    cor: "bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
    total: "R$ 64.900",
    cards: [
      {
        cod: "PROP-041",
        titulo: "Portal do Cliente + ERP",
        cliente: "Construtora Aurora",
        valor: "R$ 64.900",
        quente: true,
        expirando: false,
        score: 86,
      },
    ],
  },
  {
    nome: "Aprovada",
    cor: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    total: "R$ 89.400",
    cards: [
      {
        cod: "PROP-039",
        titulo: "Plano Anual Growth",
        cliente: "Clínica Vida Plena",
        valor: "R$ 51.000",
        quente: false,
        expirando: false,
        score: 100,
      },
      {
        cod: "PROP-038",
        titulo: "Diagnóstico Financeiro",
        cliente: "Beta Tech S/A",
        valor: "R$ 38.400",
        quente: false,
        expirando: false,
        score: 100,
      },
    ],
  },
  {
    nome: "Recusada",
    cor: "bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
    total: "R$ 9.800",
    cards: [
      {
        cod: "PROP-035",
        titulo: "Landing Page Express",
        cliente: "Oficina Norte",
        valor: "R$ 9.800",
        quente: false,
        expirando: false,
        score: 18,
      },
    ],
  },
];

export function KanbanPipelineMockup() {
  const [filtro, setFiltro] = useState<"todas" | "quentes" | "expirando">("todas");

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_26px_70px_-20px_rgba(15,23,42,0.14)]">
      {/* Top Browser Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/90 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="ml-2 text-xs font-semibold text-slate-700">Pipeline de Vendas</span>
        </div>

        {/* Interactive Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setFiltro("todas")}
            className={`rounded-full px-3 py-1 font-semibold transition-colors duration-150 ${
              filtro === "todas"
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:text-slate-950"
            }`}
          >
            Todas as etapas
          </button>
          <button
            type="button"
            onClick={() => setFiltro("quentes")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition-colors duration-150 ${
              filtro === "quentes"
                ? "bg-orange-500 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:text-slate-950"
            }`}
          >
            <Flame size={12} /> Quentes
          </button>
          <button
            type="button"
            onClick={() => setFiltro("expirando")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition-colors duration-150 ${
              filtro === "expirando"
                ? "bg-amber-500 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:text-slate-950"
            }`}
          >
            <Clock size={12} /> Expirando
          </button>
        </div>
      </div>

      {/* 5 Top Pipeline KPIs */}
      <div className="grid grid-cols-2 gap-3 border-b border-slate-100 p-4 sm:grid-cols-5 sm:px-5 tabular-nums">
        {[
          ["TOTAL NO FUNIL", "R$ 207.800,00", "text-slate-950"],
          ["TICKET MÉDIO", "R$ 34.133,00", "text-slate-950"],
          ["PROPOSTAS", "9 negociações", "text-slate-950"],
          ["TAXA DE CONVERSÃO", "38%", "text-[#0284c7]"],
          ["RECEITA GANHA", "R$ 89.400,00", "text-emerald-600"],
        ].map(([rot, val, cor]) => (
          <div key={rot} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3">
            <p className="text-[10px] font-semibold tracking-wider text-slate-400">{rot}</p>
            <p className={`mt-1 text-sm font-extrabold sm:text-base ${cor}`}>{val}</p>
          </div>
        ))}
      </div>

      {/* 6 Columns Grid */}
      <div className="grid gap-3 overflow-x-auto p-4 sm:p-5 md:grid-cols-3 xl:grid-cols-6">
        {COLUNAS_KANBAN.map((col) => {
          const cardsVisiveis = col.cards.filter((c) => {
            if (filtro === "quentes") return c.quente;
            if (filtro === "expirando") return c.expirando;
            return true;
          });
          return (
            <div
              key={col.nome}
              className="flex min-w-[175px] flex-col rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
            >
              <div className="flex items-center justify-between gap-1 pb-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-bold ${col.cor}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${col.dot}`} />
                  {col.nome}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
                  {cardsVisiveis.length}
                </span>
              </div>
              <p className="mb-2.5 px-1 text-[11px] font-bold text-slate-700 tabular-nums">
                {col.total}
              </p>

              <div className="space-y-2">
                {cardsVisiveis.map((c) => (
                  <div
                    key={c.cod}
                    className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm tabular-nums"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-slate-400">{c.cod}</span>
                      {c.quente && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-orange-50 px-1.5 py-0.5 font-bold text-orange-600">
                          <Flame size={10} /> {c.score}
                        </span>
                      )}
                      {c.score === 100 && (
                        <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-600">
                          SHA-256
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-bold leading-snug text-slate-900">{c.titulo}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{c.cliente}</p>
                    <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px]">
                      <strong className="font-extrabold text-slate-900">{c.valor}</strong>
                      {c.expirando && (
                        <span className="text-[10px] font-semibold text-amber-600">Vence 2d</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   4. INTERACTIVE 4-TAB CREATION & BRANDING STAGE (#criacao)
   ============================================================================ */
type AbaCriacao = "branding" | "construtor" | "modelos" | "catalogo";

export function QuatroAbasCriacaoMockup() {
  const [aba, setAba] = useState<AbaCriacao>("branding");
  const [corDemo, setCorDemo] = useState("#0284c7");

  const ABAS: { id: AbaCriacao; titulo: string; desc: string; Icone: typeof Palette }[] = [
    {
      id: "branding",
      titulo: "Branding Global com IA",
      desc: "Envie seu logotipo e o sistema extrai automaticamente a paleta da marca, ajustando capa, tipografia e cartões em um clique.",
      Icone: Palette,
    },
    {
      id: "construtor",
      titulo: "Construtor + Redator IA",
      desc: "Seções estruturadas, documento A4 interativo ao vivo e assistente de IA para redigir diagnóstico e escopo sem travar na folha em branco.",
      Icone: Pencil,
    },
    {
      id: "modelos",
      titulo: "Modelos Prontos da Equipe",
      desc: "Salve suas propostas campeãs como modelos compartilhados. O vendedor escolhe o template e ajusta apenas o que muda por cliente.",
      Icone: FileStack,
    },
    {
      id: "catalogo",
      titulo: "Catálogo & Planilha CSV",
      desc: "Produtos, serviços e assinaturas com cobrança única ou recorrente mensal, fotos e importação em lote direto da sua planilha.",
      Icone: Layers,
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left 4-Tab Selector Rail */}
      <div className="space-y-2.5 lg:col-span-4" role="tablist" aria-label="Recursos de criação">
        {ABAS.map(({ id, titulo, desc, Icone }) => {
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
                  ? "border-sky-200 bg-white shadow-[0_16px_40px_-16px_rgba(2,132,199,0.2)]"
                  : "border-transparent bg-transparent hover:bg-slate-50"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-150 ${
                    ativa
                      ? "bg-[#0284c7] text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  <Icone size={18} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-950">{titulo}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Dynamic Mockup Stage */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_26px_70px_-20px_rgba(15,23,42,0.15)] lg:col-span-8">
        {aba === "branding" && (
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <p className="text-sm font-bold text-slate-950">Branding & Identidade Visual</p>
                <p className="text-xs text-slate-500">
                  Personalize logo, cores automáticas e acabamento dos blocos da proposta.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-[#0284c7]">
                  <Sparkles size={12} /> Cores extraídas da logo
                </span>
                <span className="rounded-lg bg-[#0284c7] px-3 py-1.5 text-xs font-bold text-white">
                  Salvar Branding
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                <p className="text-xs font-bold text-slate-800">Paleta da Marca (clique para testar)</p>
                <div className="flex items-center gap-2.5">
                  {["#0284c7", "#0f766e", "#4f46e5", "#0a1124", "#ea580c"].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCorDemo(hex)}
                      aria-label={`Cor ${hex}`}
                      className={`h-8 w-8 rounded-full border-2 transition-transform duration-150 ${
                        corDemo === hex ? "scale-110 border-slate-950" : "border-white shadow"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <p className="font-semibold text-slate-900">Moderna (Inter)</p>
                    <p className="text-slate-500">Corporativa e direta</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                    <p className="font-editorial font-semibold text-slate-900">Editorial (Newsreader)</p>
                    <p className="text-slate-500">Executiva clássica</p>
                  </div>
                </div>
              </div>

              {/* Live Cover Banner Preview */}
              <div className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                <p className="text-xs font-bold text-slate-800">Prévia ao vivo do cabeçalho</p>
                <div
                  className="mt-2 rounded-xl p-4 text-white shadow-md transition-colors duration-200"
                  style={{ backgroundColor: corDemo }}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-85 tabular-nums">
                    <span>PROP-2026-084</span>
                    <span>Válida por 15 dias</span>
                  </div>
                  <p className="mt-2 text-base font-extrabold">Arquitetura Comercial & Performance</p>
                  <p className="mt-0.5 text-xs opacity-90">Preparada para Horizonte Engenharia S/A</p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-600">
                  <span>Ocultar selo da plataforma</span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Ativado
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {aba === "construtor" && (
          <div className="grid divide-y divide-slate-100 sm:grid-cols-12 sm:divide-x sm:divide-y-0">
            {/* Blocks Sidebar */}
            <div className="space-y-1.5 bg-slate-50/60 p-4 text-xs sm:col-span-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Seções da Proposta
              </p>
              {[
                "1. Capa & Identificação",
                "2. Diagnóstico do Cenário",
                "3. Escopo & Entregáveis",
                "4. Tabela de Investimento",
                "5. Prazo & Pagamento",
                "6. Aceite Eletrônico SHA-256",
              ].map((b, idx) => (
                <div
                  key={b}
                  className={`rounded-lg px-2.5 py-2 font-medium ${
                    idx === 2
                      ? "border border-sky-200 bg-white font-semibold text-[#0284c7] shadow-sm"
                      : "text-slate-600"
                  }`}
                >
                  {b}
                </div>
              ))}
              <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/80 p-3">
                <p className="flex items-center gap-1 font-bold text-[#0284c7]">
                  <Sparkles size={13} /> Assistente de Redação IA
                </p>
                <p className="mt-1 text-[11px] text-slate-600">
                  Gera apresentação, problema e solução sob medida em 3 segundos.
                </p>
              </div>
            </div>

            {/* Live Document Canvas */}
            <div className="p-5 sm:col-span-8">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
                  <Check size={13} /> Auto-salvar ativo
                </span>
                <span className="rounded-md bg-[#0A1124] px-2.5 py-1 text-[11px] font-semibold text-white">
                  Compartilhar Link + PDF
                </span>
              </div>
              <div className="mt-4 rounded-xl border border-slate-200 p-4 shadow-sm">
                <div className="rounded-lg bg-[#0A1124] p-3.5 text-white">
                  <p className="text-[10px] text-sky-400">PROPOSTA EXECUTIVA · PROP-2026-084</p>
                  <p className="mt-1 text-sm font-bold">Implantação de Engenharia Comercial</p>
                </div>
                <div className="mt-3.5 space-y-2 text-xs text-slate-700">
                  <p className="font-bold text-slate-900">Solução proposta</p>
                  <p className="leading-relaxed text-slate-600">
                    Estruturação completa do funil consultivo com catálogo padronizado, alçada de
                    descontos e rastreamento automático de aberturas por decisor.
                  </p>
                  <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 p-3 tabular-nums">
                    <span className="font-semibold text-slate-700">Investimento aprovado</span>
                    <strong className="text-sm font-extrabold text-[#0284c7]">
                      R$ 8.900,00 + R$ 1.450/mês
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {aba === "modelos" && (
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-slate-950">Biblioteca de Modelos</p>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                  12 / 50 ativos
                </span>
              </div>
              <span className="text-xs font-semibold text-[#0284c7]">+ Salvar da proposta</span>
            </div>

            <div className="mt-3.5 divide-y divide-slate-100 text-xs">
              {[
                ["Diagnóstico & Consultoria Empresarial", "Consultoria", "6 seções · R$ 18.500", true],
                ["Desenvolvimento de Software & SaaS", "Tecnologia", "7 seções · Setup + Mensal", true],
                ["Gestão de Performance & Tráfego Pago", "Marketing", "5 seções · Recorrente", false],
                ["Projeto Executivo de Arquitetura", "Engenharia", "6 seções · Etapas", false],
                ["Assessoria Jurídica & Compliance LGPD", "Jurídico", "5 seções · Honorários", true],
              ].map(([nome, cat, meta, fav]: any) => (
                <div key={nome} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Star
                      size={14}
                      className={fav ? "shrink-0 fill-amber-400 text-amber-400" : "shrink-0 text-slate-300"}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">{nome}</p>
                      <p className="text-[11px] text-slate-500">{meta}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0284c7] sm:inline">
                      {cat}
                    </span>
                    <span className="rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white">
                      ▶ Usar
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {aba === "catalogo" && (
          <div className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
              <div>
                <p className="text-sm font-bold text-slate-950">Catálogo de Produtos & Serviços</p>
                <p className="text-xs text-slate-500 tabular-nums">
                  28 itens cadastrados · Importação e exportação via planilha CSV
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                <Upload size={12} /> Importar CSV
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Implantação de Plataforma Web", "R$ 18.400,00", "Serviço · Único"],
                ["Licença Corporativa Mensal", "R$ 890,00 /mês", "Assinatura · Recorrente"],
                ["Auditoria e Adequação LGPD", "R$ 9.600,00", "Consultoria · Único"],
                ["Suporte Dedicado & SLA 24x7", "R$ 1.490,00 /mês", "Serviço · Recorrente"],
              ].map(([nome, preco, tipo]) => (
                <div
                  key={nome}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 text-xs tabular-nums"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      ● Ativo
                    </span>
                    <span className="text-[10px] font-medium text-slate-500">{tipo}</span>
                  </div>
                  <p className="mt-2 font-bold text-slate-900">{nome}</p>
                  <p className="mt-1 text-sm font-extrabold text-[#0284c7]">{preco}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   5. LAYERED TILTED CRYPTOGRAPHIC CERTIFICATE (#compliance)
   ============================================================================ */
export function CertificadoComplianceMockup() {
  return (
    <div className="relative mx-auto max-w-lg py-2">
      {/* Rear peeking Audit Trail Card */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 -top-2 bottom-2 hidden rotate-[3deg] rounded-2xl border border-sky-200/70 bg-sky-50/70 p-5 sm:block"
      >
        <p className="text-[10px] font-bold tracking-wider text-[#0284c7]">TRILHA DE AUDITORIA</p>
      </div>

      {/* Front Certificate Card */}
      <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_26px_70px_-18px_rgba(15,23,42,0.16)] sm:-rotate-[1deg]">
        <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
              <ShieldCheck size={20} />
            </span>
            <div>
              <p className="text-xs font-extrabold tracking-wide text-emerald-800">
                ACEITE ELETRÔNICO REGISTRADO
              </p>
              <p className="text-xs text-emerald-700">
                Proposta aprovada e assinada · Beta Tech Sistemas S/A
              </p>
            </div>
          </div>
        </div>

        <dl className="mt-5 divide-y divide-slate-100 text-xs tabular-nums">
          {[
            ["SIGNATÁRIO", "Fernanda Alencar · CPF ***.418.920-**"],
            ["DATA E HORA OFICIAL", "03/12/2026 às 14:32:18 (BRT / UTC-3)"],
            ["CONEXÃO & SEGURANÇA", "Link exclusivo · Criptografia TLS 1.3 verificada"],
            ["DISPOSITIVO", "Chrome 131 · macOS Sequoia · Consentimento explícito"],
          ].map(([rot, val]) => (
            <div key={rot} className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row">
              <dt className="text-[11px] font-semibold text-slate-400">{rot}</dt>
              <dd className="font-semibold text-slate-900">{val}</dd>
            </div>
          ))}
        </dl>

        {/* Dark SHA-256 Terminal Block */}
        <div className="mt-4 rounded-xl bg-[#0A1124] p-4 text-white">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span className="font-semibold tracking-wider text-sky-400">
              HASH CRIPTOGRÁFICO SHA-256 DO CONTEÚDO
            </span>
            <span className="text-emerald-400">● Íntegro</span>
          </div>
          <p className="mt-2 break-all font-mono text-[11px] leading-relaxed text-emerald-400">
            0x7c4a8d09ca3762af61e59520943dc26494f8941b8f2d0c19b43a7e1589c6f402
          </p>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-500">
          Documento assinado eletronicamente com integridade verificável e registro imutável de
          auditoria.
        </p>
      </div>
    </div>
  );
}
