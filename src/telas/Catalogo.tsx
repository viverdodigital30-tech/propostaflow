import { useState } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { Empresa, NovoServico, ServicoCatalogo, TipoCobranca } from "../lib/tipos";
import { brl } from "../lib/util";

type Props = {
  empresa: Empresa;
  servicos: ServicoCatalogo[];
  onCriar: (dados: NovoServico) => Promise<void>;
  onAtualizar: (id: string, dados: Partial<ServicoCatalogo>) => Promise<void>;
  onRemover: (id: string) => void;
};

type FiltroCobranca = "todos" | TipoCobranca;

export function Catalogo({ empresa, servicos, onCriar, onAtualizar, onRemover }: Props) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroCobranca>("todos");
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<ServicoCatalogo | null>(null);

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [cobranca, setCobranca] = useState<TipoCobranca>("unico");
  const [unidade, setUnidade] = useState("projeto");
  const [categoria, setCategoria] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const abrirNovo = () => {
    setEditando(null);
    setNome("");
    setDescricao("");
    setPreco("");
    setCobranca("unico");
    setUnidade("projeto");
    setCategoria("");
    setErro("");
    setModalAberto(true);
  };

  const abrirEdicao = (s: ServicoCatalogo) => {
    setEditando(s);
    setNome(s.nome);
    setDescricao(s.descricao);
    setPreco(s.preco ? String(s.preco).replace(".", ",") : "");
    setCobranca(s.cobranca ?? "unico");
    setUnidade(s.unidade || "un");
    setCategoria(s.categoria || "");
    setErro("");
    setModalAberto(true);
  };

  const salvar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!nome.trim()) {
      setErro("Informe o nome do serviço ou produto.");
      return;
    }
    const limpo = preco.trim().replace(/R\$|\s/g, "");
    const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
    const valorNum = normalizado ? Number(normalizado) : 0;
    if (Number.isNaN(valorNum) || valorNum < 0) {
      setErro("Informe um preço válido.");
      return;
    }

    try {
      setSalvando(true);
      setErro("");
      const dados = {
        empresaId: empresa.id,
        nome: nome.trim(),
        descricao: descricao.trim(),
        preco: valorNum,
        cobranca,
        unidade: unidade.trim() || "un",
        categoria: categoria.trim(),
      };
      if (editando) await onAtualizar(editando.id, dados);
      else await onCriar(dados);
      setModalAberto(false);
    } catch {
      setErro("Não foi possível salvar este item agora.");
    } finally {
      setSalvando(false);
    }
  };

  const filtrados = servicos.filter((s) => {
    if (filtro !== "todos" && (s.cobranca ?? "unico") !== filtro) return false;
    if (!busca.trim()) return true;
    const termo = busca.trim().toLowerCase();
    return (
      s.nome.toLowerCase().includes(termo) ||
      s.descricao.toLowerCase().includes(termo) ||
      s.categoria.toLowerCase().includes(termo)
    );
  });

  const confirmarRemocao = (s: ServicoCatalogo) => {
    if (window.confirm(`Remover "${s.nome}" do catálogo? Propostas já criadas não serão afetadas.`)) {
      onRemover(s.id);
    }
  };

  return (
    <div className="flex flex-col">
      <div className="sticky top-14 z-10 flex h-14 items-center justify-between gap-4 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 sm:px-6 lg:top-0 lg:px-8">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h1 className="truncate text-base font-semibold tracking-tight text-[var(--ink)]">
            Catálogo
          </h1>
          <span className="hidden text-xs text-[var(--ink-dim)] sm:inline tabular-nums">
            {servicos.length} {servicos.length === 1 ? "serviço" : "serviços"}
          </span>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
        >
          <Plus size={16} /> Novo item
        </button>
      </div>

      <div className="flex flex-col gap-3 border-b border-[var(--border-soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto" role="tablist">
          {(
            [
              ["todos", "Todos"],
              ["unico", "Pagamento único"],
              ["mensal", "Recorrente mensal"],
            ] as const
          ).map(([id, rotulo]) => {
            const ativo = filtro === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={ativo}
                onClick={() => setFiltro(id)}
                className={`h-8 shrink-0 rounded-md px-2.5 text-xs transition-colors duration-150 ${
                  ativo
                    ? "bg-[var(--paper-2)] font-semibold text-[var(--ink)]"
                    : "text-[var(--ink-dim)] hover:text-[var(--ink)]"
                }`}
              >
                {rotulo}
              </button>
            );
          })}
        </div>

        <label className="relative sm:w-64">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar serviço ou categoria"
            className="h-8 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      </div>

      {filtrados.length === 0 ? (
        <div className="px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[var(--ink)]">
            {servicos.length === 0
              ? `Nenhum serviço cadastrado em ${empresa.nome}`
              : "Nenhum item encontrado para este filtro"}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">
            Cadastre seus serviços e preços padrão para inseri-los em qualquer proposta com um clique.
          </p>
          {servicos.length === 0 && (
            <button
              type="button"
              onClick={abrirNovo}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
            >
              <Plus size={15} /> Cadastrar primeiro item
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-soft)]">
          {filtrados.map((s) => (
            <div
              key={s.id}
              className="group flex flex-col gap-3 px-4 py-4 transition-colors duration-150 hover:bg-[var(--paper-2)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <p className="text-sm font-semibold text-[var(--ink)]">{s.nome}</p>
                  {s.categoria && <span className="text-xs text-[var(--ink-dim)]">{s.categoria}</span>}
                </div>
                {s.descricao && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-dim)]">{s.descricao}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="text-left sm:text-right tabular-nums">
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    {brl(s.preco)}
                    {s.cobranca === "mensal" && (
                      <span className="text-xs font-normal text-[var(--ink-dim)]">/mês</span>
                    )}
                  </p>
                  <p className="text-xs text-[var(--ink-dim)]">
                    {s.cobranca === "mensal" ? "Recorrente mensal" : "Pagamento único"}
                    {s.unidade ? ` · ${s.unidade}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Editar ${s.nome}`}
                    onClick={() => abrirEdicao(s)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remover ${s.nome}`}
                    onClick={() => confirmarRemocao(s)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper)] hover:text-red-500"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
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
                {editando ? "Editar item do catálogo" : "Novo item do catálogo"}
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

            <form onSubmit={salvar} className="space-y-4 p-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Nome do serviço ou produto</span>
                <input
                  type="text"
                  autoFocus
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Gestão de tráfego pago"
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Descrição curta (opcional)</span>
                <textarea
                  rows={2}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Detalhamento exibido ou resumido ao inserir na proposta"
                  className="w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Preço padrão (R$)</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={preco}
                    onChange={(e) => setPreco(e.target.value)}
                    placeholder="0,00"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none tabular-nums"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Cobrança</span>
                  <select
                    value={cobranca}
                    onChange={(e) => {
                      const val = e.target.value as TipoCobranca;
                      setCobranca(val);
                      if (val === "mensal" && unidade === "projeto") setUnidade("mês");
                      if (val === "unico" && unidade === "mês") setUnidade("projeto");
                    }}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="unico" className="bg-[var(--paper)] text-[var(--ink)]">
                      Pagamento único
                    </option>
                    <option value="mensal" className="bg-[var(--paper)] text-[var(--ink)]">
                      Recorrente mensal
                    </option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Unidade</span>
                  <input
                    type="text"
                    value={unidade}
                    onChange={(e) => setUnidade(e.target.value)}
                    placeholder="projeto, hora, mês..."
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Categoria</span>
                  <input
                    type="text"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    placeholder="Ex.: Consultoria"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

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
                  {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Adicionar ao catálogo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
