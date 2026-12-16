import { useState } from "react";
import {
  Building2,
  Download,
  FilePlus2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import type { Cliente, Empresa, NovoCliente, Proposta, TipoPessoa } from "../lib/tipos";
import {
  baixarModeloClientesCsv,
  exportarClientesCsv,
  parsearClientesCsv,
} from "../lib/planilha";
import { brl, totalFinal } from "../lib/util";

type Props = {
  empresa: Empresa;
  clientes: Cliente[];
  propostas: Proposta[];
  totalConta?: number;
  limitePlano?: number;
  onCriar: (dados: NovoCliente) => Promise<void>;
  onImportarLote: (itens: NovoCliente[]) => Promise<number>;
  onAtualizar: (id: string, dados: Partial<Cliente>) => Promise<void>;
  onRemover: (id: string) => void;
  onNovaPropostaParaCliente: (cliente: Cliente) => void;
};

export function Clientes({
  empresa,
  clientes,
  propostas,
  totalConta,
  limitePlano = 500,
  onCriar,
  onImportarLote,
  onAtualizar,
  onRemover,
  onNovaPropostaParaCliente,
}: Props) {
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [modalImportar, setModalImportar] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);

  const [tipoPessoa, setTipoPessoa] = useState<TipoPessoa>("pj");
  const [nome, setNome] = useState("");
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [documento, setDocumento] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const [previaCsv, setPreviaCsv] = useState<{ novos: NovoCliente[]; duplicados: number } | null>(
    null,
  );
  const [importando, setImportando] = useState(false);
  const [msgImport, setMsgImport] = useState("");

  const abrirNovo = () => {
    setEditando(null);
    setTipoPessoa("pj");
    setNome("");
    setNomeEmpresa("");
    setEmail("");
    setTelefone("");
    setDocumento("");
    setObservacoes("");
    setErro("");
    setModalAberto(true);
  };

  const abrirEdicao = (c: Cliente) => {
    setEditando(c);
    setTipoPessoa(c.tipoPessoa ?? "pj");
    setNome(c.nome);
    setNomeEmpresa(c.empresa);
    setEmail(c.email);
    setTelefone(c.telefone);
    setDocumento(c.documento);
    setObservacoes(c.observacoes);
    setErro("");
    setModalAberto(true);
  };

  const salvar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!nome.trim()) {
      setErro("O nome do cliente é obrigatório.");
      return;
    }
    try {
      setSalvando(true);
      setErro("");
      const dados: NovoCliente = {
        empresaId: empresa.id,
        tipoPessoa,
        nome: nome.trim(),
        empresa: tipoPessoa === "pj" ? nomeEmpresa.trim() : "",
        email: email.trim(),
        telefone: telefone.trim(),
        documento: documento.trim(),
        observacoes: observacoes.trim(),
      };
      if (editando) await onAtualizar(editando.id, dados);
      else await onCriar(dados);
      setModalAberto(false);
    } catch {
      setErro("Não foi possível salvar o cliente agora.");
    } finally {
      setSalvando(false);
    }
  };

  const lerPlanilha = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    setMsgImport("");
    const texto = await file.text();
    const res = parsearClientesCsv(texto, empresa.id, clientes);
    setPreviaCsv(res);
    if (res.novos.length === 0) {
      setMsgImport(
        res.duplicados > 0
          ? `Todos os ${res.duplicados} registros já existiam na base.`
          : "Nenhum cliente válido encontrado no arquivo.",
      );
    }
    ev.target.value = "";
  };

  const confirmarImportacao = async () => {
    if (!previaCsv || previaCsv.novos.length === 0) return;
    try {
      setImportando(true);
      const qtd = await onImportarLote(previaCsv.novos);
      setPreviaCsv(null);
      setModalImportar(false);
      setMsgImport(`${qtd} clientes importados com sucesso.`);
      setTimeout(() => setMsgImport(""), 4000);
    } finally {
      setImportando(false);
    }
  };

  const filtrados = busca.trim()
    ? clientes.filter((c) => {
        const termo = busca.trim().toLowerCase();
        return (
          c.nome.toLowerCase().includes(termo) ||
          c.empresa.toLowerCase().includes(termo) ||
          c.email.toLowerCase().includes(termo) ||
          c.telefone.toLowerCase().includes(termo) ||
          c.documento.toLowerCase().includes(termo)
        );
      })
    : clientes;

  const propostasDoCliente = (c: Cliente) =>
    propostas.filter(
      (p) =>
        p.clienteNome.trim().toLowerCase() === c.nome.trim().toLowerCase() ||
        (c.empresa.trim() &&
          p.clienteEmpresa.trim().toLowerCase() === c.empresa.trim().toLowerCase()),
    );

  const confirmarRemocao = (c: Cliente) => {
    if (window.confirm(`Remover "${c.nome}" da base de clientes?`)) onRemover(c.id);
  };

  return (
    <div className="flex flex-col">
      <div className="sticky top-14 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h1 className="truncate text-base font-semibold tracking-tight text-[var(--ink)]">
            Clientes
          </h1>
          <span className="hidden rounded border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2 py-0.5 text-xs text-[var(--ink-dim)] sm:inline tabular-nums">
            Clientes {totalConta ?? clientes.length}/{limitePlano}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {clientes.length > 0 && (
            <button
              type="button"
              onClick={() => exportarClientesCsv(clientes, empresa.nome)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
            >
              <Download size={14} /> Exportar
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPreviaCsv(null);
              setMsgImport("");
              setModalImportar(true);
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
          >
            <Upload size={14} /> Importar
          </button>
          <button
            type="button"
            onClick={abrirNovo}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
          >
            <Plus size={15} /> Novo cliente
          </button>
        </div>
      </div>

      {msgImport && !modalImportar && (
        <div
          className="border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-6 py-2 text-xs font-medium"
          style={{ color: "var(--accent-text)" }}
        >
          {msgImport}
        </div>
      )}

      <div className="flex items-center justify-end border-b border-[var(--border-soft)] px-4 py-3 sm:px-6 lg:px-8">
        <label className="relative w-full sm:w-72">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, empresa, CPF/CNPJ..."
            className="h-8 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      </div>

      {filtrados.length === 0 ? (
        <div className="px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[var(--ink)]">
            {clientes.length === 0
              ? `Nenhum cliente cadastrado em ${empresa.nome}`
              : "Nenhum cliente encontrado para essa busca"}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">
            Cadastre pessoas físicas ou jurídicas ou importe sua planilha CSV.
          </p>
          {clientes.length === 0 && (
            <button
              type="button"
              onClick={abrirNovo}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90"
            >
              <Plus size={15} /> Cadastrar primeiro cliente
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-soft)]">
          {filtrados.map((c) => {
            const lista = propostasDoCliente(c);
            const volume = lista.reduce((s, p) => s + totalFinal(p), 0);
            const pf = c.tipoPessoa === "pf";
            return (
              <div
                key={c.id}
                className="flex flex-col gap-3 px-4 py-4 transition-colors duration-150 hover:bg-[var(--paper-2)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--ink)]">{c.nome}</p>
                    <span className="rounded bg-[var(--paper-2)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-dim)]">
                      {pf ? "PF" : "PJ"}
                    </span>
                    {c.empresa && <span className="text-xs text-[var(--ink-dim)]">· {c.empresa}</span>}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                    {[c.email, c.telefone, c.documento].filter(Boolean).join(" · ") ||
                      "Sem contato adicional"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                  <div className="text-left text-xs text-[var(--ink-dim)] sm:text-right tabular-nums">
                    <p className="font-medium text-[var(--ink)]">
                      {lista.length} {lista.length === 1 ? "proposta" : "propostas"}
                    </p>
                    {volume > 0 && <p>{brl(volume)}</p>}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onNovaPropostaParaCliente(c)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <FilePlus2 size={13} /> Nova proposta
                    </button>
                    <button
                      type="button"
                      aria-label={`Editar ${c.nome}`}
                      onClick={() => abrirEdicao(c)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remover ${c.nome}`}
                      onClick={() => confirmarRemocao(c)}
                      className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper)] hover:text-red-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalAberto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalAberto(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">
                  {editando ? "Editar cliente" : "Novo cliente"}
                </h2>
                <p className="text-xs text-[var(--ink-dim)]">
                  Escolha o tipo de cliente. Apenas o nome é obrigatório.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                aria-label="Fechar"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={salvar} className="space-y-4 p-5">
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[var(--ink-dim)]">
                  Tipo de cliente *
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      ["pf", "Pessoa Física", "CPF", User],
                      ["pj", "Pessoa Jurídica", "CNPJ", Building2],
                    ] as const
                  ).map(([id, titulo, sub, Icone]) => {
                    const ativo = tipoPessoa === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={ativo}
                        onClick={() => setTipoPessoa(id)}
                        className={`flex items-center gap-2.5 rounded-lg border p-3 text-left transition-colors duration-150 ${
                          ativo
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]"
                            : "border-[var(--border-soft)] bg-[var(--sidebar-bg)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
                        }`}
                      >
                        <Icone
                          size={18}
                          style={ativo ? { color: "var(--accent-text)" } : undefined}
                        />
                        <div>
                          <p className="text-xs font-semibold text-[var(--ink)]">{titulo}</p>
                          <p className="text-[11px] text-[var(--ink-dim)]">{sub}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className={`block space-y-1.5 ${tipoPessoa === "pf" ? "sm:col-span-2" : ""}`}>
                  <span className="text-xs font-medium text-[var(--ink-dim)]">
                    {tipoPessoa === "pf" ? "Nome completo *" : "Nome do contato *"}
                  </span>
                  <input
                    type="text"
                    autoFocus
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex.: Fernanda Alencar"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                {tipoPessoa === "pj" && (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ink-dim)]">
                      Empresa / Razão social
                    </span>
                    <input
                      type="text"
                      value={nomeEmpresa}
                      onChange={(e) => setNomeEmpresa(e.target.value)}
                      placeholder="Ex.: Grupo Alvorada"
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">WhatsApp</span>
                  <input
                    type="tel"
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="11999990000"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">E-mail</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contato@cliente.com.br"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">
                  {tipoPessoa === "pf" ? "CPF (opcional)" : "CNPJ (opcional)"}
                </span>
                <input
                  type="text"
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                  placeholder={tipoPessoa === "pf" ? "000.000.000-00" : "00.000.000/0001-00"}
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Observações</span>
                <textarea
                  rows={2}
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Contexto comercial ou decisor"
                  className="w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              {erro && <p className="text-xs font-medium text-red-500">{erro}</p>}

              <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="h-9 rounded-md px-3.5 text-xs font-medium text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90 disabled:opacity-60"
                >
                  {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Criar cliente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalImportar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalImportar(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">Importar Clientes</h2>
                <p className="text-xs text-[var(--ink-dim)]">
                  Importe contatos PF e PJ a partir de planilha CSV (duplicados são ignorados).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalImportar(false)}
                aria-label="Fechar"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 p-5 text-xs">
              <div className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4">
                <div>
                  <p className="font-semibold text-[var(--ink)]">1. Baixe o modelo</p>
                  <p className="mt-0.5 text-[var(--ink-dim)]">
                    Inclui exemplos de Pessoa Jurídica e Pessoa Física.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={baixarModeloClientesCsv}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 font-medium text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <Download size={14} /> Baixar modelo (.csv)
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4">
                <div>
                  <p className="font-semibold text-[var(--ink)]">2. Envie sua planilha</p>
                  <p className="mt-0.5 text-[var(--ink-dim)]">
                    Apenas Nome ou Empresa é obrigatório; até 2.000 clientes por vez.
                  </p>
                </div>
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 font-semibold text-[var(--on-accent)] hover:opacity-90">
                  <Upload size={14} /> Selecionar arquivo
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="sr-only"
                    onChange={lerPlanilha}
                  />
                </label>
              </div>

              {previaCsv && previaCsv.novos.length > 0 && (
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-[var(--ink)]">
                  <p className="font-semibold">
                    {previaCsv.novos.length} novos clientes prontos para importar.
                  </p>
                  {previaCsv.duplicados > 0 && (
                    <p className="mt-0.5 text-[var(--ink-dim)]">
                      {previaCsv.duplicados} duplicado(s) detectado(s) e ignorado(s).
                    </p>
                  )}
                </div>
              )}

              {msgImport && <p className="font-medium text-amber-600">{msgImport}</p>}

              <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
                <button
                  type="button"
                  onClick={() => setModalImportar(false)}
                  className="h-9 rounded-md px-3.5 font-medium text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                >
                  Fechar
                </button>
                {previaCsv && previaCsv.novos.length > 0 && (
                  <button
                    type="button"
                    disabled={importando}
                    onClick={() => void confirmarImportacao()}
                    className="h-9 rounded-md bg-[var(--accent)] px-4 font-semibold text-[var(--on-accent)] hover:opacity-90 disabled:opacity-60"
                  >
                    {importando
                      ? "Importando..."
                      : `Importar ${previaCsv.novos.length} clientes`}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
