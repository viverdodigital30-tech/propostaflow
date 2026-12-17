import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  Columns3,
  Crown,
  Eye,
  FileStack,
  FileText,
  HelpCircle,
  LayoutGrid,
  Layers,
  LogOut,
  Palette,
  PanelLeft,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { format } from "date-fns";
import type {
  AssinaturaConta,
  Cliente,
  Empresa,
  PerfilConta,
  Proposta,
  ServicoCatalogo,
} from "../lib/tipos";
import { rotuloPlanoTopbar } from "../lib/assinatura";
import { varsDoTema } from "../lib/temas";
import { LogoPropostaFlow } from "./LogoPropostaFlow";
import { SeletorEmpresa } from "./SeletorEmpresa";

export type AbaWorkspace =
  | "dashboard"
  | "propostas"
  | "modelos"
  | "catalogo"
  | "clientes"
  | "aprovacoes"
  | "pipeline"
  | "insights"
  | "logs"
  | "marca"
  | "empresas"
  | "configuracoes"
  | "ajuda"
  | "fundador";

type Props = {
  empresas: Empresa[];
  ativa: Empresa;
  aba: AbaWorkspace;
  propostas: Proposta[];
  clientes: Cliente[];
  servicos: ServicoCatalogo[];
  assinatura?: AssinaturaConta;
  perfil?: PerfilConta;
  ehFundador?: boolean;
  onMudarAba: (aba: AbaWorkspace) => void;
  onAbrirProposta: (id: string) => void;
  onSelecionarEmpresa: (id: string) => void;
  onNovaEmpresa: () => void;
  onAbrirOnboarding: () => void;
  usuarioEmail?: string | null;
  modoNuvem?: boolean;
  onSair?: () => void;
  erro?: string;
  children: React.ReactNode;
};

const NAV: { id: AbaWorkspace; rotulo: string; rotuloCurto: string; Icone: typeof FileText }[] = [
  { id: "dashboard", rotulo: "Dashboard", rotuloCurto: "Início", Icone: LayoutGrid },
  { id: "propostas", rotulo: "Propostas", rotuloCurto: "Propostas", Icone: FileText },
  { id: "modelos", rotulo: "Modelos", rotuloCurto: "Modelos", Icone: FileStack },
  { id: "catalogo", rotulo: "Produtos & Serviços", rotuloCurto: "Catálogo", Icone: Layers },
  { id: "clientes", rotulo: "Clientes", rotuloCurto: "Clientes", Icone: Users },
  { id: "aprovacoes", rotulo: "Aprovações", rotuloCurto: "Aprovar", Icone: ShieldCheck },
  { id: "pipeline", rotulo: "Pipeline de Vendas", rotuloCurto: "Funil", Icone: Columns3 },
  { id: "insights", rotulo: "Insights e Estatísticas", rotuloCurto: "Insights", Icone: BarChart3 },
  { id: "logs", rotulo: "Logs de Acesso", rotuloCurto: "Logs", Icone: Activity },
  { id: "marca", rotulo: "Identidade Visual", rotuloCurto: "Marca", Icone: Palette },
  { id: "empresas", rotulo: "Áreas de Trabalho", rotuloCurto: "Empresas", Icone: Building2 },
  { id: "configuracoes", rotulo: "Configurações", rotuloCurto: "Config", Icone: Settings },
  { id: "ajuda", rotulo: "Central de Ajuda", rotuloCurto: "Ajuda", Icone: HelpCircle },
];

export function LayoutWorkspace({
  empresas,
  ativa,
  aba,
  propostas,
  clientes,
  servicos,
  assinatura,
  perfil,
  ehFundador,
  onMudarAba,
  onAbrirProposta,
  onSelecionarEmpresa,
  onNovaEmpresa,
  onAbrirOnboarding,
  usuarioEmail,
  modoNuvem,
  onSair,
  erro,
  children,
}: Props) {
  const [recolhida, setRecolhida] = useState(false);
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [termoBusca, setTermoBusca] = useState("");
  const [notifAberta, setNotifAberta] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const atalho = (ev: KeyboardEvent) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        setBuscaAberta((v) => !v);
      }
      if (ev.key === "Escape") {
        setBuscaAberta(false);
        setNotifAberta(false);
      }
    };
    window.addEventListener("keydown", atalho);
    return () => window.removeEventListener("keydown", atalho);
  }, []);

  useEffect(() => {
    if (!notifAberta) return;
    const fora = (ev: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(ev.target as Node)) {
        setNotifAberta(false);
      }
    };
    document.addEventListener("mousedown", fora);
    return () => document.removeEventListener("mousedown", fora);
  }, [notifAberta]);

  const notificacoes = useMemo(() => {
    return propostas
      .filter((p) => p.aceitaEm || ((p.visualizacoes ?? 0) > 0 && p.ultimaVisualizacaoEm))
      .sort((a, b) => {
        const da = new Date(a.aceitaEm || a.ultimaVisualizacaoEm || a.atualizado_em).getTime();
        const db = new Date(b.aceitaEm || b.ultimaVisualizacaoEm || b.atualizado_em).getTime();
        return db - da;
      })
      .slice(0, 6);
  }, [propostas]);

  const resultadosBusca = useMemo(() => {
    const q = termoBusca.trim().toLowerCase();
    if (!q) {
      return {
        propostas: propostas.slice(0, 4),
        clientes: clientes.slice(0, 3),
        servicos: servicos.slice(0, 3),
        abas: NAV,
      };
    }
    return {
      propostas: propostas
        .filter(
          (p) =>
            (p.titulo || "").toLowerCase().includes(q) ||
            (p.codigo || "").toLowerCase().includes(q) ||
            (p.clienteNome || "").toLowerCase().includes(q),
        )
        .slice(0, 5),
      clientes: clientes
        .filter(
          (c) =>
            c.nome.toLowerCase().includes(q) ||
            c.empresa.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q),
        )
        .slice(0, 4),
      servicos: servicos
        .filter((s) => s.nome.toLowerCase().includes(q) || s.categoria.toLowerCase().includes(q))
        .slice(0, 4),
      abas: NAV.filter((n) => n.rotulo.toLowerCase().includes(q)),
    };
  }, [termoBusca, propostas, clientes, servicos]);

  const [erroAvatar, setErroAvatar] = useState(false);

  useEffect(() => {
    setErroAvatar(false);
  }, [perfil?.avatarUrl]);

  const iniciaisUsuario = useMemo(() => {
    const nome = perfil?.nomeExibicao?.trim();
    if (nome) {
      const partes = nome.split(/\s+/).filter(Boolean);
      if (partes.length >= 2) {
        return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
      }
      return nome.slice(0, 2).toUpperCase();
    }
    if (!usuarioEmail) return "PF";
    return usuarioEmail.slice(0, 2).toUpperCase();
  }, [perfil?.nomeExibicao, usuarioEmail]);

  const abaInfo =
    aba === "fundador"
      ? { id: "fundador" as const, rotulo: "Painel do Fundador", rotuloCurto: "Admin", Icone: Crown }
      : (NAV.find((n) => n.id === aba) ?? NAV[0]);

  return (
    <div
      style={varsDoTema(ativa.temaPadrao, ativa.corMarca)}
      className="min-h-screen bg-[var(--app-bg)] pb-[calc(4.25rem+env(safe-area-inset-bottom))] text-[var(--ink)] lg:pb-0"
    >
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-[var(--border-soft)] bg-[var(--sidebar-bg)] transition-[width] duration-200 lg:flex ${
          recolhida ? "w-16" : "w-60"
        }`}
      >
        <div className="flex h-14 items-center border-b border-[var(--border-soft)] px-2.5">
          {recolhida ? (
            <button
              type="button"
              onClick={() => setRecolhida(false)}
              title={ativa.nome}
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-md text-xs font-bold text-[var(--on-accent)]"
              style={{ backgroundColor: "var(--accent)" }}
            >
              {ativa.nome.slice(0, 2).toUpperCase()}
            </button>
          ) : (
            <div className="w-full">
              <SeletorEmpresa
                empresas={empresas}
                ativa={ativa}
                onSelecionar={onSelecionarEmpresa}
                onNovaEmpresa={onNovaEmpresa}
              />
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3" aria-label="Navegação principal">
          {NAV.map(({ id, rotulo, Icone }) => {
            const selecionada = aba === id;
            const pendentesAprovacao =
              id === "aprovacoes"
                ? propostas.filter((p) => p.aprovacaoInterna === "pendente").length
                : 0;
            return (
              <button
                key={id}
                type="button"
                title={recolhida ? rotulo : undefined}
                onClick={() => onMudarAba(id)}
                aria-current={selecionada ? "page" : undefined}
                className={`relative flex h-9 w-full items-center rounded-md text-sm transition-colors duration-150 ${
                  recolhida ? "justify-center px-0" : "gap-2.5 px-2.5"
                } ${
                  selecionada
                    ? "bg-[var(--paper-2)] font-medium text-[var(--ink)]"
                    : "text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                }`}
              >
                {selecionada && (
                  <span
                    className="absolute bottom-1.5 left-0 top-1.5 w-[2.5px] rounded-r-full"
                    style={{ backgroundColor: "var(--accent)" }}
                    aria-hidden="true"
                  />
                )}
                <Icone
                  size={16}
                  className="shrink-0"
                  style={selecionada ? { color: "var(--accent-text)" } : undefined}
                />
                {!recolhida && <span className="flex-1 truncate text-left">{rotulo}</span>}
                {!recolhida && pendentesAprovacao > 0 && (
                  <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600 tabular-nums">
                    {pendentesAprovacao}
                  </span>
                )}
              </button>
            );
          })}

          {ehFundador && (
            <div className="mt-3 border-t border-[var(--border-soft)] pt-3">
              <button
                type="button"
                title={recolhida ? "Painel do Fundador" : undefined}
                onClick={() => onMudarAba("fundador")}
                aria-current={aba === "fundador" ? "page" : undefined}
                className={`relative flex h-9 w-full items-center rounded-md text-sm transition-colors duration-150 ${
                  recolhida ? "justify-center px-0" : "gap-2.5 px-2.5"
                } ${
                  aba === "fundador"
                    ? "bg-amber-500/15 font-semibold text-amber-700"
                    : "text-amber-700/90 hover:bg-amber-500/10"
                }`}
              >
                <Crown size={16} className="shrink-0 text-amber-600" />
                {!recolhida && <span className="flex-1 truncate text-left">Painel do Fundador</span>}
              </button>
            </div>
          )}
        </nav>

        <div className="border-t border-[var(--border-soft)] p-3">
          {!recolhida && ativa.exemplo && (
            <button
              type="button"
              onClick={onAbrirOnboarding}
              className="mb-2.5 flex w-full items-center justify-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 py-2 text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <Sparkles size={13} style={{ color: "var(--accent-text)" }} />
              <span>Configurar minha empresa</span>
            </button>
          )}

          {modoNuvem && usuarioEmail ? (
            <div className="flex items-center justify-between gap-2">
              {recolhida ? (
                <LogoPropostaFlow
                  variante="icone"
                  fundo={ativa.temaPadrao.startsWith("dark-") ? "escuro" : "claro"}
                  className="mx-auto h-5 w-5"
                />
              ) : (
                <div className="min-w-0">
                  <LogoPropostaFlow
                    variante="horizontal"
                    fundo={ativa.temaPadrao.startsWith("dark-") ? "escuro" : "claro"}
                    className="h-5 w-auto"
                  />
                  <p className="mt-1 truncate text-xs text-[var(--ink-dim)]">{usuarioEmail}</p>
                </div>
              )}
              {onSair && !recolhida && (
                <button
                  type="button"
                  onClick={onSair}
                  title="Sair da conta"
                  aria-label="Sair da conta"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                >
                  <LogOut size={15} />
                </button>
              )}
            </div>
          ) : recolhida ? (
            <LogoPropostaFlow
              variante="icone"
              fundo={ativa.temaPadrao.startsWith("dark-") ? "escuro" : "claro"}
              className="mx-auto h-5 w-5"
            />
          ) : (
            <div>
              <LogoPropostaFlow
                variante="horizontal"
                fundo={ativa.temaPadrao.startsWith("dark-") ? "escuro" : "claro"}
                className="h-5 w-auto"
              />
              <p className="mt-1 truncate text-xs text-[var(--ink-dim)]">
                Modo local · /{ativa.slug}
              </p>
            </div>
          )}
        </div>
      </aside>

      <div className={recolhida ? "lg:pl-16" : "lg:pl-60"}>
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 lg:flex-none">
            <button
              type="button"
              onClick={() => setRecolhida((v) => !v)}
              aria-label={recolhida ? "Expandir menu lateral" : "Recolher menu lateral"}
              className="hidden h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)] lg:flex"
            >
              <PanelLeft size={16} />
            </button>

            <span className="hidden text-sm font-semibold text-[var(--ink)] lg:inline">
              {abaInfo.rotulo}
            </span>

            <div className="w-full max-w-[260px] lg:hidden">
              <SeletorEmpresa
                empresas={empresas}
                ativa={ativa}
                onSelecionar={onSelecionarEmpresa}
                onNovaEmpresa={onNovaEmpresa}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {assinatura && (
              <button
                type="button"
                onClick={() => onMudarAba("configuracoes")}
                title="Gerenciar plano e cobrança"
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors duration-150 xl:inline-flex ${
                  assinatura.status === "atrasada"
                    ? "border-rose-500/35 bg-rose-500/10 text-rose-600 hover:bg-rose-500/15"
                    : assinatura.status === "pendente"
                      ? "border-amber-500/35 bg-amber-500/10 text-amber-600 hover:bg-amber-500/15"
                      : assinatura.plano === "pro" || assinatura.plano === "enterprise"
                        ? "border-amber-500/30 bg-amber-500/10 text-amber-600 hover:bg-amber-500/15"
                        : assinatura.plano === "starter"
                          ? "border-sky-500/30 bg-sky-500/10 text-sky-600 hover:bg-sky-500/15"
                          : "border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
                }`}
              >
                <Crown size={12} /> {rotuloPlanoTopbar(assinatura)}
              </button>
            )}

            <button
              type="button"
              onClick={() => setBuscaAberta(true)}
              className="inline-flex h-8 items-center gap-2 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink-dim)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--ink)] sm:w-52 sm:justify-between"
            >
              <span className="inline-flex items-center gap-1.5">
                <Search size={13} />
                <span className="hidden sm:inline">Buscar...</span>
              </span>
              <kbd className="hidden rounded border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-1.5 py-0.5 text-[10px] font-medium sm:inline">
                Ctrl K
              </kbd>
            </button>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifAberta((v) => !v)}
                aria-label="Notificações"
                className="relative flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
              >
                <Bell size={15} />
                {notificacoes.length > 0 && (
                  <span
                    className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                )}
              </button>

              {notifAberta && (
                <div className="absolute right-0 top-[calc(100%+6px)] z-40 w-80 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] shadow-xl">
                  <div className="border-b border-[var(--border-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--ink)]">
                    Notificações de propostas
                  </div>
                  {notificacoes.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-[var(--ink-dim)]">
                      Nenhuma leitura ou aceite registrado ainda.
                    </p>
                  ) : (
                    <ul className="max-h-72 divide-y divide-[var(--border-soft)] overflow-y-auto text-xs">
                      {notificacoes.map((p) => (
                        <li key={p.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setNotifAberta(false);
                              onAbrirProposta(p.id);
                            }}
                            className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-[var(--paper-2)]"
                          >
                            {p.aceitaEm ? (
                              <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                            ) : (
                              <Eye size={14} className="mt-0.5 shrink-0 text-sky-500" />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium text-[var(--ink)]">
                                {p.aceitaEm
                                  ? `Aceite digital: ${p.titulo}`
                                  : `${p.visualizacoes}x aberta: ${p.titulo}`}
                              </p>
                              <p className="truncate text-[var(--ink-dim)]">
                                {p.clienteNome || "Cliente"} ·{" "}
                                {format(
                                  new Date(p.aceitaEm || p.ultimaVisualizacaoEm || p.atualizado_em),
                                  "dd/MM HH:mm",
                                )}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onMudarAba("configuracoes")}
              title={
                perfil?.nomeExibicao
                  ? `Configurações (${perfil.nomeExibicao}${usuarioEmail ? ` · ${usuarioEmail}` : ""})`
                  : usuarioEmail
                    ? `Configurações (${usuarioEmail})`
                    : "Configurações"
              }
              aria-label="Abrir configurações da conta"
              className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-soft)] bg-[var(--paper-2)] text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
            >
              {perfil?.avatarUrl && !erroAvatar ? (
                <img
                  src={perfil.avatarUrl}
                  alt={perfil.nomeExibicao || usuarioEmail || "Foto do perfil"}
                  onError={() => setErroAvatar(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                iniciaisUsuario
              )}
            </button>
          </div>
        </header>

        {assinatura &&
          assinatura.status !== "ativa" &&
          (assinatura.diasRestantesTrial ?? 0) > 0 &&
          (assinatura.diasRestantesTrial ?? 0) <= 5 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-800 sm:px-6">
              <span>
                <strong>
                  {assinatura.diasRestantesTrial === 1
                    ? "Último dia do seu teste grátis!"
                    : `Faltam ${assinatura.diasRestantesTrial} dias para o fim do seu teste grátis.`}
                </strong>{" "}
                Escolha um plano para manter o acesso ao painel sem interrupções.
              </span>
              <button
                type="button"
                onClick={() => onMudarAba("configuracoes")}
                className="rounded-md bg-amber-600 px-3 py-1 text-xs font-semibold text-white transition-opacity duration-150 hover:opacity-90"
              >
                Escolher plano
              </button>
            </div>
          )}

        {erro && (
          <div className="border-b border-red-500/25 bg-red-600/10 px-4 py-2 text-center text-sm font-medium text-red-600">
            {erro}
          </div>
        )}

        <main className="min-h-[calc(100vh-3.5rem)]">{children}</main>
      </div>

      <nav
        aria-label="Navegação mobile"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[var(--border-soft)] bg-[var(--sidebar-bg)] pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {[NAV[0], NAV[1], NAV[6], NAV[7], NAV[4]].map(({ id, rotuloCurto, Icone }) => {
          const selecionada = aba === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onMudarAba(id)}
              aria-current={selecionada ? "page" : undefined}
              className={`flex h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors duration-150 ${
                selecionada ? "font-medium text-[var(--ink)]" : "text-[var(--ink-dim)]"
              }`}
            >
              <Icone size={16} style={selecionada ? { color: "var(--accent-text)" } : undefined} />
              <span>{rotuloCurto}</span>
            </button>
          );
        })}
      </nav>

      {buscaAberta && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 pt-[12vh] backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setBuscaAberta(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--border-soft)] px-4 py-3">
              <Search size={16} className="shrink-0 text-[var(--ink-dim)]" />
              <input
                type="search"
                autoFocus
                value={termoBusca}
                onChange={(e) => setTermoBusca(e.target.value)}
                placeholder="Buscar propostas, clientes, produtos ou telas..."
                className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setBuscaAberta(false)}
                aria-label="Fechar busca"
                className="text-[var(--ink-dim)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-80 space-y-4 overflow-y-auto p-3 text-xs">
              {resultadosBusca.propostas.length > 0 && (
                <div>
                  <p className="px-2 pb-1 font-semibold text-[var(--ink-dim)]">Propostas</p>
                  {resultadosBusca.propostas.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setBuscaAberta(false);
                        setTermoBusca("");
                        onAbrirProposta(p.id);
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left hover:bg-[var(--paper-2)]"
                    >
                      <span className="truncate font-medium text-[var(--ink)]">{p.titulo}</span>
                      <span className="ml-2 shrink-0 text-[var(--ink-dim)]">
                        {p.clienteNome || p.codigo}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {resultadosBusca.clientes.length > 0 && (
                <div>
                  <p className="px-2 pb-1 font-semibold text-[var(--ink-dim)]">Clientes</p>
                  {resultadosBusca.clientes.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setBuscaAberta(false);
                        setTermoBusca("");
                        onMudarAba("clientes");
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left hover:bg-[var(--paper-2)]"
                    >
                      <span className="truncate font-medium text-[var(--ink)]">{c.nome}</span>
                      <span className="ml-2 shrink-0 text-[var(--ink-dim)]">
                        {c.empresa || c.email || "Cliente"}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {resultadosBusca.servicos.length > 0 && (
                <div>
                  <p className="px-2 pb-1 font-semibold text-[var(--ink-dim)]">Produtos & Serviços</p>
                  {resultadosBusca.servicos.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setBuscaAberta(false);
                        setTermoBusca("");
                        onMudarAba("catalogo");
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left hover:bg-[var(--paper-2)]"
                    >
                      <span className="truncate font-medium text-[var(--ink)]">{s.nome}</span>
                      <span className="ml-2 shrink-0 text-[var(--ink-dim)]">
                        {s.categoria || "Catálogo"}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {resultadosBusca.abas.length > 0 && (
                <div>
                  <p className="px-2 pb-1 font-semibold text-[var(--ink-dim)]">Ir para seção</p>
                  <div className="grid grid-cols-2 gap-1">
                    {resultadosBusca.abas.map(({ id, rotulo, Icone }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setBuscaAberta(false);
                          setTermoBusca("");
                          onMudarAba(id);
                        }}
                        className="flex items-center gap-2 rounded-md px-2 py-2 text-left hover:bg-[var(--paper-2)]"
                      >
                        <Icone size={14} className="text-[var(--ink-dim)]" />
                        <span>{rotulo}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {resultadosBusca.propostas.length === 0 &&
                resultadosBusca.clientes.length === 0 &&
                resultadosBusca.servicos.length === 0 &&
                resultadosBusca.abas.length === 0 && (
                  <p className="py-6 text-center text-[var(--ink-dim)]">
                    Nenhum resultado encontrado para "{termoBusca}".
                  </p>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
