import { useState } from "react";
import { FilePlus2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { Cliente, Empresa, NovoCliente, Proposta } from "../lib/tipos";
import { brl, totalFinal } from "../lib/util";

type Props = {
  empresa: Empresa;
  clientes: Cliente[];
  propostas: Proposta[];
  onCriar: (dados: NovoCliente) => Promise<void>;
  onAtualizar: (id: string, dados: Partial<Cliente>) => Promise<void>;
  onRemover: (id: string) => void;
  onNovaPropostaParaCliente: (cliente: Cliente) => void;
};

export function Clientes({
  empresa,
  clientes,
  propostas,
  onCriar,
  onAtualizar,
  onRemover,
  onNovaPropostaParaCliente,
}: Props) {
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);

  const [nome, setNome] = useState("");
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [documento, setDocumento] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const abrirNovo = () => {
    setEditando(null);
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
      setErro("Informe o nome do contato.");
      return;
    }
    try {
      setSalvando(true);
      setErro("");
      const dados = {
        empresaId: empresa.id,
        nome: nome.trim(),
        empresa: nomeEmpresa.trim(),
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

  const filtrados = busca.trim()
    ? clientes.filter((c) => {
        const termo = busca.trim().toLowerCase();
        return (
          c.nome.toLowerCase().includes(termo) ||
          c.empresa.toLowerCase().includes(termo) ||
          c.email.toLowerCase().includes(termo) ||
          c.telefone.toLowerCase().includes(termo)
        );
      })
    : clientes;

  const propostasDoCliente = (c: Cliente) =>
    propostas.filter(
      (p) =>
        p.clienteNome.trim().toLowerCase() === c.nome.trim().toLowerCase() ||
        (c.empresa.trim() && p.clienteEmpresa.trim().toLowerCase() === c.empresa.trim().toLowerCase()),
    );

  const confirmarRemocao = (c: Cliente) => {
    if (window.confirm(`Remover "${c.nome}" da base de clientes?`)) onRemover(c.id);
  };

  return (
    <div className="flex flex-col">
      <div className="sticky top-14 z-10 flex h-14 items-center justify-between gap-4 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 sm:px-6 lg:top-0 lg:px-8">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h1 className="truncate text-base font-semibold tracking-tight text-[var(--ink)]">
            Clientes
          </h1>
          <span className="hidden text-xs text-[var(--ink-dim)] sm:inline tabular-nums">
            {clientes.length} {clientes.length === 1 ? "contato" : "contatos"}
          </span>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
        >
          <Plus size={16} /> Novo cliente
        </button>
      </div>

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
            placeholder="Buscar por nome, empresa ou contato"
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
            Salve seus clientes uma vez para gerar novas propostas sem preencher os contatos novamente.
          </p>
          {clientes.length === 0 && (
            <button
              type="button"
              onClick={abrirNovo}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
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
            return (
              <div
                key={c.id}
                className="flex flex-col gap-3 px-4 py-4 transition-colors duration-150 hover:bg-[var(--paper-2)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className="text-sm font-semibold text-[var(--ink)]">{c.nome}</p>
                    {c.empresa && <span className="text-xs text-[var(--ink-dim)]">· {c.empresa}</span>}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                    {[c.email, c.telefone, c.documento].filter(Boolean).join(" · ") || "Sem contato cadastrado"}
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
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
            className="w-full max-w-md overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
              <h2 className="text-base font-semibold">
                {editando ? "Editar cliente" : "Novo cliente"}
              </h2>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                aria-label="Fechar"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={salvar} className="space-y-3.5 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Nome do contato</span>
                  <input
                    type="text"
                    autoFocus
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex.: Fernanda Alencar"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Empresa</span>
                  <input
                    type="text"
                    value={nomeEmpresa}
                    onChange={(e) => setNomeEmpresa(e.target.value)}
                    placeholder="Ex.: Grupo Alvorada"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">WhatsApp (com DDD)</span>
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
                <span className="text-xs font-medium text-[var(--ink-dim)]">CNPJ ou CPF (opcional)</span>
                <input
                  type="text"
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                  placeholder="CNPJ 00.000.000/0001-00"
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Observações internas</span>
                <textarea
                  rows={2}
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Preferências, contexto comercial ou decisor"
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
                  className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
                >
                  {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Salvar cliente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
