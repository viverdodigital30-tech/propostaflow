import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  Clock,
  Eye,
  FileDown,
  Link2,
  Loader2,
  MessageCircle,
  Pencil,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { db } from "../nucleo";
import type {
  Cliente,
  Empresa,
  NovoCliente,
  NovoModeloEmpresa,
  Proposta,
  ServicoCatalogo,
  StatusProposta,
} from "../lib/tipos";
import { infoStatus, STATUS_PROPOSTA } from "../lib/empresas";
import { varsDoTema } from "../lib/temas";
import { formatarResumoValor, linkWhatsApp } from "../lib/util";
import { AvatarEmpresa } from "../components/AvatarEmpresa";
import { CompartilharModal } from "../components/CompartilharModal";
import { Formulario, type SecaoEditor } from "../components/Formulario";
import { Preview } from "../components/Preview";
import { EstilosImpressao } from "../components/EstilosImpressao";

const col = db.colecao<Proposta>("propostas");

const SECOES: { id: SecaoEditor; rotulo: string }[] = [
  { id: "conteudo", rotulo: "Conteúdo" },
  { id: "cliente", rotulo: "Cliente" },
  { id: "valores", rotulo: "Valores" },
  { id: "condicoes", rotulo: "Condições" },
  { id: "aparencia", rotulo: "Visual" },
];

type Props = {
  inicial: Proposta;
  empresa: Empresa;
  clientes: Cliente[];
  servicos: ServicoCatalogo[];
  onVoltar: () => void;
  onIrParaMarca: () => void;
  onSalvarClienteNaBase: (dados: NovoCliente) => Promise<void>;
  onSalvarComoModelo: (dados: NovoModeloEmpresa) => Promise<void>;
};

export function Editor({
  inicial,
  empresa,
  clientes,
  servicos,
  onVoltar,
  onIrParaMarca,
  onSalvarClienteNaBase,
  onSalvarComoModelo,
}: Props) {
  const [p, setP] = useState<Proposta>(inicial);
  const [secao, setSecao] = useState<SecaoEditor>("conteudo");
  const [abaMobile, setAbaMobile] = useState<"editar" | "ver">("editar");
  const [estado, setEstado] = useState<"salvo" | "salvando" | "erro">("salvo");
  const [modalCompartilhar, setModalCompartilhar] = useState(false);
  const [modalModelo, setModalModelo] = useState(false);
  const [nomeModelo, setNomeModelo] = useState("");
  const [descModelo, setDescModelo] = useState("");
  const [salvandoModelo, setSalvandoModelo] = useState(false);
  const [avisoModelo, setAvisoModelo] = useState("");

  const atual = useRef(inicial);
  const revisao = useRef(0);
  const salva = useRef(0);
  const filaDeGravacao = useRef<Promise<boolean>>(Promise.resolve(true));
  const [saindo, setSaindo] = useState(false);

  const set = (c: Partial<Proposta>) => {
    revisao.current++;
    atual.current = { ...atual.current, ...c, exemplo: false };
    setEstado("salvando");
    setP(atual.current);
  };

  const salvar = (proposta: Proposta, numero: number): Promise<boolean> => {
    const tarefa = filaDeGravacao.current.then(async () => {
      if (salva.current >= numero) return true;
      try {
        const { id, criado_em, atualizado_em, ...resto } = proposta;
        await col.atualizar(id, resto);
        salva.current = numero;
        if (revisao.current === numero) setEstado("salvo");
        return true;
      } catch {
        if (revisao.current === numero) setEstado("erro");
        return false;
      }
    });
    filaDeGravacao.current = tarefa;
    return tarefa;
  };

  useEffect(() => {
    if (revisao.current === salva.current) return;
    const numero = revisao.current;
    const t = setTimeout(() => {
      void salvar(p, numero);
    }, 550);
    return () => clearTimeout(t);
  }, [p]);

  useEffect(() => {
    const antesDeSair = (evento: BeforeUnloadEvent) => {
      if (revisao.current === salva.current) return;
      evento.preventDefault();
      evento.returnValue = "";
    };
    window.addEventListener("beforeunload", antesDeSair);
    return () => window.removeEventListener("beforeunload", antesDeSair);
  }, []);

  const sairPara = async (destino: () => void) => {
    if (saindo) return;
    setSaindo(true);
    if (await salvar(atual.current, revisao.current)) destino();
    else setSaindo(false);
  };

  const exportar = () => {
    setAbaMobile("ver");
    setTimeout(() => window.print(), 350);
  };

  const atualizarCompartilhamento = async (patch: Partial<Proposta>) => {
    revisao.current++;
    atual.current = { ...atual.current, ...patch, exemplo: false };
    setEstado("salvando");
    setP(atual.current);
    await salvar(atual.current, revisao.current);
  };

  const abrirSalvarModelo = () => {
    setNomeModelo(p.titulo || "Meu modelo");
    setDescModelo("");
    setModalModelo(true);
  };

  const confirmarSalvarModelo = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!nomeModelo.trim()) return;
    try {
      setSalvandoModelo(true);
      await onSalvarComoModelo({
        empresaId: empresa.id,
        nome: nomeModelo.trim(),
        descricao: descModelo.trim() || `Modelo salvo a partir de "${p.titulo}"`,
        titulo: p.titulo,
        apresentacao: p.apresentacao,
        problema: p.problema,
        solucao: p.solucao,
        itens: p.itens,
        desconto: p.desconto,
        prazo: p.prazo,
        pagamento: p.pagamento,
        validade: p.validade,
        condicoes: p.condicoes,
      });
      setModalModelo(false);
      setAvisoModelo(`Modelo "${nomeModelo.trim()}" salvo em ${empresa.nome}.`);
      setTimeout(() => setAvisoModelo(""), 3500);
    } finally {
      setSalvandoModelo(false);
    }
  };

  const pontosRevisao = [
    Boolean(p.clienteNome.trim()),
    Boolean(p.empresaNome.trim() && p.empresaContato.trim()),
    Boolean(p.solucao.trim()),
    p.itens.length > 0 && p.itens.every((i) => i.descricao.trim() && i.qtd > 0 && i.preco > 0),
    Boolean(p.prazo.trim() && p.pagamento.trim()),
  ];
  const prontos = pontosRevisao.filter(Boolean).length;
  const corAtiva = p.corMarca ?? empresa.corMarca;
  const st = infoStatus(p.status);
  const bloqueadoPorAprovacao =
    p.aprovacaoInterna === "pendente" || p.aprovacaoInterna === "rejeitada";
  const [avisoBloqueio, setAvisoBloqueio] = useState("");

  const mudarStatusEditor = (novo: StatusProposta) => {
    if (bloqueadoPorAprovacao && novo !== "rascunho" && novo !== "recusada") {
      setAvisoBloqueio(
        "Aprovação interna pendente: a proposta só pode ser enviada depois de aprovada na aba Aprovações.",
      );
      setTimeout(() => setAvisoBloqueio(""), 4500);
      return;
    }
    set({ status: novo });
  };

  return (
    <div
      style={varsDoTema(empresa.temaPadrao, corAtiva)}
      className="flex min-h-screen flex-col bg-[var(--app-bg)] text-[var(--ink)] lg:h-screen lg:overflow-hidden print:block print:h-auto print:overflow-visible"
    >
      <EstilosImpressao />

      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--paper)] px-3 sm:px-5 print:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => void sairPara(onVoltar)}
            disabled={saindo}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Propostas</span>
          </button>

          <span className="hidden h-4 w-px bg-[var(--border-soft)] sm:block" aria-hidden="true" />

          <div className="hidden sm:block">
            <AvatarEmpresa
              empresa={{ nome: empresa.nome, logoUrl: empresa.logoUrl, corMarca: corAtiva }}
              tamanho="sm"
            />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight text-[var(--ink)]">
              {p.titulo || "Proposta sem título"}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-[var(--ink-dim)]">
              {estado === "salvando" && (
                <>
                  <Loader2 size={11} className="animate-spin text-[var(--accent)]" /> Salvando
                </>
              )}
              {estado === "salvo" && (
                <>
                  <Check size={11} style={{ color: "var(--accent-text)" }} /> Salvo
                </>
              )}
              {estado === "erro" && (
                <button
                  type="button"
                  onClick={() => void salvar(atual.current, revisao.current)}
                  className="text-red-500 underline"
                >
                  Erro ao salvar. Tentar de novo
                </button>
              )}
              {p.codigo && <span className="hidden sm:inline">· {p.codigo}</span>}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <label className="hidden h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2.5 text-xs text-[var(--ink)] md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: st.cor }} />
            <select
              aria-label="Situação da proposta"
              value={p.status ?? "rascunho"}
              onChange={(e) => mudarStatusEditor(e.target.value as StatusProposta)}
              className="cursor-pointer bg-transparent text-xs font-medium text-[var(--ink)] focus:outline-none"
            >
              {STATUS_PROPOSTA.map((item) => (
                <option key={item.id} value={item.id} className="bg-[var(--paper)] text-[var(--ink)]">
                  {item.nome}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              const atualAp = p.aprovacaoInterna ?? "dispensada";
              if (atualAp === "pendente") {
                set({ aprovacaoInterna: "dispensada" });
              } else {
                set({
                  aprovacaoInterna: "pendente",
                  aprovacaoNota:
                    p.aprovacaoNota ||
                    (p.desconto >= 15
                      ? `Solicitação de validação para desconto de ${p.desconto}%.`
                      : "Solicitação de revisão interna antes do envio."),
                });
              }
            }}
            title="Fluxo de aprovação interna antes do envio"
            className={`hidden h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors lg:inline-flex ${
              p.aprovacaoInterna === "pendente"
                ? "border-amber-500/40 bg-amber-500/10 text-amber-600"
                : p.aprovacaoInterna === "aprovada"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600"
                  : p.aprovacaoInterna === "rejeitada"
                    ? "border-rose-500/40 bg-rose-500/10 text-rose-600"
                    : "border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
            }`}
          >
            {p.aprovacaoInterna === "pendente" ? (
              <>
                <Clock size={14} />
                <span>Em aprovação</span>
              </>
            ) : p.aprovacaoInterna === "aprovada" ? (
              <>
                <ShieldCheck size={14} />
                <span>Aprovada</span>
              </>
            ) : p.aprovacaoInterna === "rejeitada" ? (
              <>
                <ShieldAlert size={14} />
                <span>Ver ajuste</span>
              </>
            ) : (
              <>
                <ShieldCheck size={14} />
                <span>Pedir aprovação</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setModalCompartilhar(true)}
            title="Link público e aceite digital"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)]"
          >
            <Link2 size={14} style={p.publicoAtivo ? { color: "var(--accent-text)" } : undefined} />
            <span className="hidden sm:inline">Compartilhar</span>
            {p.publicoAtivo && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-label="Link ativo" />
            )}
          </button>

          <button
            type="button"
            onClick={abrirSalvarModelo}
            title="Salvar esta proposta como modelo da empresa"
            aria-label="Salvar como modelo"
            className="hidden h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] px-2.5 text-xs font-medium text-[var(--ink-dim)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--ink)] sm:inline-flex"
          >
            <BookmarkPlus size={15} />
            <span className="hidden xl:inline">Salvar modelo</span>
          </button>

          <a
            href={bloqueadoPorAprovacao ? undefined : linkWhatsApp(p)}
            target="_blank"
            rel="noreferrer"
            aria-disabled={bloqueadoPorAprovacao}
            onClick={(e) => {
              if (bloqueadoPorAprovacao) {
                e.preventDefault();
                setAvisoBloqueio(
                  "Aprovação interna pendente: envio por WhatsApp liberado somente após aprovação.",
                );
                setTimeout(() => setAvisoBloqueio(""), 4500);
              }
            }}
            title={
              bloqueadoPorAprovacao
                ? "Envio bloqueado até a aprovação interna"
                : "Enviar resumo no WhatsApp"
            }
            aria-label="Enviar resumo no WhatsApp"
            className={`flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-soft)] text-[var(--ink-dim)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--ink)] ${
              bloqueadoPorAprovacao ? "cursor-not-allowed opacity-50" : ""
            }`}
          >
            <MessageCircle size={16} />
          </a>

          <button
            type="button"
            onClick={exportar}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
          >
            <FileDown size={15} />
            <span>Exportar PDF</span>
          </button>
        </div>
      </header>

      {avisoBloqueio && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-5 py-2 text-xs font-medium text-amber-700 print:hidden">
          {avisoBloqueio}
        </div>
      )}

      {avisoModelo && (
        <div
          className="border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-5 py-2 text-xs font-medium print:hidden"
          style={{ color: "var(--accent-text)" }}
        >
          {avisoModelo}
        </div>
      )}

      {p.aprovacaoInterna === "rejeitada" && p.aprovacaoNota && (
        <div className="flex items-center justify-between gap-3 border-b border-rose-500/25 bg-rose-500/10 px-5 py-2 text-xs text-rose-600 print:hidden">
          <span>
            <strong>Ajuste solicitado na aprovação interna:</strong> {p.aprovacaoNota}
          </span>
          <button
            type="button"
            onClick={() => set({ aprovacaoInterna: "pendente" })}
            className="shrink-0 rounded bg-rose-600 px-2.5 py-1 font-semibold text-white hover:opacity-90"
          >
            Reenviar p/ revisão
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-0 print:block print:pb-0">
        <aside
          className={`${
            abaMobile === "editar" ? "flex" : "hidden lg:flex"
          } w-full shrink-0 flex-col border-r border-[var(--border-soft)] bg-[var(--paper)] lg:w-[440px] print:hidden`}
        >
          <div
            role="tablist"
            aria-label="Seções da proposta"
            className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 py-2"
          >
            {SECOES.map((item) => {
              const ativa = secao === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={ativa}
                  onClick={() => setSecao(item.id)}
                  className={`h-8 shrink-0 rounded-md px-2.5 text-xs transition-colors duration-150 ${
                    ativa
                      ? "bg-[var(--paper)] font-semibold text-[var(--ink)] shadow-sm ring-1 ring-[var(--border-soft)]"
                      : "text-[var(--ink-dim)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item.rotulo}
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {!p.empresaLogo && secao === "aparencia" && (
              <div className="mb-4 flex items-center justify-between gap-2 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 py-2.5 text-xs">
                <span className="text-[var(--ink-dim)]">Sem logo cadastrada em {empresa.nome}.</span>
                <button
                  type="button"
                  onClick={() => void sairPara(onIrParaMarca)}
                  className="shrink-0 font-medium hover:underline"
                  style={{ color: "var(--accent-text)" }}
                >
                  Enviar logo
                </button>
              </div>
            )}
            <Formulario
              p={p}
              empresa={empresa}
              clientes={clientes}
              servicos={servicos}
              secao={secao}
              set={set}
              onSalvarClienteNaBase={onSalvarClienteNaBase}
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-5 py-3 text-xs tabular-nums">
            <div>
              <p className="text-[var(--ink-dim)]">Revisão comercial</p>
              <p className="font-medium text-[var(--ink)]">
                {prontos === pontosRevisao.length
                  ? "Pronta para envio"
                  : `${prontos} de ${pontosRevisao.length} itens preenchidos`}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[var(--ink-dim)]">Investimento</p>
              <p className="text-sm font-semibold" style={{ color: "var(--accent-text)" }}>
                {formatarResumoValor(p)}
              </p>
            </div>
          </div>
        </aside>

        <section
          className={`${
            abaMobile === "ver" ? "block" : "hidden lg:block"
          } studio-canvas min-w-0 flex-1 overflow-y-auto p-4 sm:p-8 lg:p-10 print:block print:overflow-visible print:bg-white print:p-0`}
        >
          <Preview p={p} empresa={empresa} />
        </section>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 border-t border-[var(--border-soft)] bg-[var(--paper)] pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
        <button
          type="button"
          aria-pressed={abaMobile === "editar"}
          onClick={() => setAbaMobile("editar")}
          className={`flex h-14 items-center justify-center gap-2 text-xs ${
            abaMobile === "editar" ? "font-semibold" : "text-[var(--ink-dim)]"
          }`}
          style={abaMobile === "editar" ? { color: "var(--accent-text)" } : undefined}
        >
          <Pencil size={16} /> Editar
        </button>
        <button
          type="button"
          aria-pressed={abaMobile === "ver"}
          onClick={() => setAbaMobile("ver")}
          className={`flex h-14 items-center justify-center gap-2 text-xs ${
            abaMobile === "ver" ? "font-semibold" : "text-[var(--ink-dim)]"
          }`}
          style={abaMobile === "ver" ? { color: "var(--accent-text)" } : undefined}
        >
          <Eye size={16} /> Documento A4
        </button>
      </nav>

      <CompartilharModal
        aberto={modalCompartilhar}
        proposta={p}
        onFechar={() => setModalCompartilhar(false)}
        onAtualizarCompartilhamento={atualizarCompartilhamento}
      />

      {modalModelo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px] print:hidden"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalModelo(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
              <h2 className="text-base font-semibold">Salvar como modelo de {empresa.nome}</h2>
              <button
                type="button"
                onClick={() => setModalModelo(false)}
                aria-label="Fechar"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={confirmarSalvarModelo} className="space-y-4 p-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Nome do modelo</span>
                <input
                  type="text"
                  autoFocus
                  required
                  value={nomeModelo}
                  onChange={(e) => setNomeModelo(e.target.value)}
                  placeholder="Ex.: Pacote Consultoria Trimestral"
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Descrição curta (opcional)</span>
                <input
                  type="text"
                  value={descModelo}
                  onChange={(e) => setDescModelo(e.target.value)}
                  placeholder="Quando usar este modelo"
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
                <button
                  type="button"
                  onClick={() => setModalModelo(false)}
                  className="h-9 rounded-md px-3.5 text-xs font-medium text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvandoModelo}
                  className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
                >
                  {salvandoModelo ? "Salvando..." : "Salvar modelo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
