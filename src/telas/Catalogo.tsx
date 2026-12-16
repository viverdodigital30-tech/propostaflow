import { useState } from "react";
import { Download, Image as ImageIcon, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { arquivos } from "../nucleo";
import type {
  Empresa,
  NovoServico,
  ServicoCatalogo,
  TipoCobranca,
  TipoItemCatalogo,
} from "../lib/tipos";
import {
  baixarModeloCatalogoCsv,
  exportarCatalogoCsv,
  parsearCatalogoCsv,
} from "../lib/planilha";
import { brl } from "../lib/util";

type Props = {
  empresa: Empresa;
  servicos: ServicoCatalogo[];
  totalConta?: number;
  limitePlano?: number;
  onCriar: (dados: NovoServico) => Promise<void>;
  onImportarLote: (itens: NovoServico[]) => Promise<number>;
  onAtualizar: (id: string, dados: Partial<ServicoCatalogo>) => Promise<void>;
  onRemover: (id: string) => void;
};

type FiltroCobranca = "todos" | TipoCobranca;

const ROTULO_TIPO: Record<TipoItemCatalogo, string> = {
  servico: "Serviço",
  produto: "Produto",
  assinatura: "Assinatura",
  licenca: "Licença",
};

export function Catalogo({
  empresa,
  servicos,
  totalConta,
  limitePlano = 500,
  onCriar,
  onImportarLote,
  onAtualizar,
  onRemover,
}: Props) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroCobranca>("todos");
  const [modalAberto, setModalAberto] = useState(false);
  const [modalImportar, setModalImportar] = useState(false);
  const [editando, setEditando] = useState<ServicoCatalogo | null>(null);

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [tipoItem, setTipoItem] = useState<TipoItemCatalogo>("servico");
  const [cobranca, setCobranca] = useState<TipoCobranca>("unico");
  const [unidade, setUnidade] = useState("Unidade");
  const [categoria, setCategoria] = useState("");
  const [imagemUrl, setImagemUrl] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const [itensPreviaCsv, setItensPreviaCsv] = useState<NovoServico[]>([]);
  const [importando, setImportando] = useState(false);
  const [msgImport, setMsgImport] = useState("");

  const abrirNovo = () => {
    setEditando(null);
    setNome("");
    setDescricao("");
    setPreco("");
    setTipoItem("servico");
    setCobranca("unico");
    setUnidade("Unidade");
    setCategoria("");
    setImagemUrl("");
    setErro("");
    setModalAberto(true);
  };

  const abrirEdicao = (s: ServicoCatalogo) => {
    setEditando(s);
    setNome(s.nome);
    setDescricao(s.descricao);
    setPreco(s.preco ? String(s.preco).replace(".", ",") : "");
    setTipoItem(s.tipoItem ?? "servico");
    setCobranca(s.cobranca ?? "unico");
    setUnidade(s.unidade || "Unidade");
    setCategoria(s.categoria || "");
    setImagemUrl(s.imagemUrl || "");
    setErro("");
    setModalAberto(true);
  };

  const enviarImagem = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      setErro("");
      const { url } = await arquivos.enviar(file);
      setImagemUrl(url);
    } catch (e: any) {
      setErro(e?.message || "Não foi possível carregar essa imagem.");
    } finally {
      ev.target.value = "";
    }
  };

  const salvar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!nome.trim()) {
      setErro("Informe o nome do item.");
      return;
    }
    const limpo = preco.trim().replace(/R\$|\s/g, "");
    const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
    const valorNum = normalizado ? Number(normalizado) : 0;
    if (Number.isNaN(valorNum) || valorNum < 0) {
      setErro("Informe um valor válido.");
      return;
    }

    try {
      setSalvando(true);
      setErro("");
      const dados: NovoServico = {
        empresaId: empresa.id,
        tipoItem,
        nome: nome.trim(),
        descricao: descricao.trim(),
        preco: valorNum,
        cobranca,
        unidade: unidade.trim() || "Unidade",
        categoria: categoria.trim(),
        imagemUrl,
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

  const lerArquivoImportacao = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    setMsgImport("");
    const texto = await file.text();
    const lidos = parsearCatalogoCsv(texto, empresa.id);
    setItensPreviaCsv(lidos);
    if (lidos.length === 0) {
      setMsgImport("Nenhum item válido encontrado no arquivo. Use o modelo CSV como base.");
    }
    ev.target.value = "";
  };

  const confirmarImportacao = async () => {
    if (itensPreviaCsv.length === 0) return;
    try {
      setImportando(true);
      const qtd = await onImportarLote(itensPreviaCsv);
      setItensPreviaCsv([]);
      setModalImportar(false);
      setMsgImport(`${qtd} itens importados com sucesso.`);
      setTimeout(() => setMsgImport(""), 4000);
    } finally {
      setImportando(false);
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
    if (window.confirm(`Remover "${s.nome}" do catálogo? Propostas existentes não serão alteradas.`)) {
      onRemover(s.id);
    }
  };

  return (
    <div className="flex flex-col">
      <div className="sticky top-14 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-baseline gap-2.5">
          <h1 className="truncate text-base font-semibold tracking-tight text-[var(--ink)]">
            Produtos & Serviços
          </h1>
          <span className="hidden rounded border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2 py-0.5 text-xs text-[var(--ink-dim)] sm:inline tabular-nums">
            Catálogo {totalConta ?? servicos.length}/{limitePlano}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {servicos.length > 0 && (
            <button
              type="button"
              onClick={() => exportarCatalogoCsv(servicos, empresa.nome)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]"
            >
              <Download size={14} /> Exportar
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setItensPreviaCsv([]);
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
            <Plus size={15} /> Novo item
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
            placeholder="Buscar item ou categoria..."
            className="h-8 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] pl-8 pr-3 text-xs text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
          />
        </label>
      </div>

      {filtrados.length === 0 ? (
        <div className="px-4 py-16 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[var(--ink)]">
            {servicos.length === 0
              ? "Nenhum produto ou serviço cadastrado"
              : "Nenhum item encontrado para este filtro"}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-dim)]">
            Adicione serviços, produtos, assinaturas ou licenças para usar nas suas propostas.
          </p>
          {servicos.length === 0 && (
            <button
              type="button"
              onClick={abrirNovo}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90"
            >
              <Plus size={15} /> Criar primeiro item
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
              <div className="flex min-w-0 flex-1 items-center gap-3.5">
                {s.imagemUrl && (
                  <img
                    src={s.imagemUrl}
                    alt={s.nome}
                    className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border-soft)] object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--ink)]">{s.nome}</p>
                    <span className="rounded bg-[var(--paper-2)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-dim)]">
                      {ROTULO_TIPO[s.tipoItem ?? "servico"]}
                    </span>
                    {s.categoria && <span className="text-xs text-[var(--ink-dim)]">· {s.categoria}</span>}
                  </div>
                  {s.descricao && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-dim)]">{s.descricao}</p>
                  )}
                </div>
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
                    {s.cobranca === "mensal" ? "Recorrente mensal" : "Cobrança única"}
                    {s.unidade ? ` · ${s.unidade}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Editar ${s.nome}`}
                    onClick={() => abrirEdicao(s)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper)] hover:text-[var(--ink)]"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remover ${s.nome}`}
                    onClick={() => confirmarRemocao(s)}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:bg-[var(--paper)] hover:text-red-500"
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
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">
                  {editando ? "Editar item" : "Novo item"}
                </h2>
                <p className="text-xs text-[var(--ink-dim)]">Preencha as informações do item.</p>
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
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Nome *</span>
                <input
                  type="text"
                  autoFocus
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Consultoria Estratégica"
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Descrição</span>
                <textarea
                  rows={2}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Descrição do item"
                  className="w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Valor (R$)</span>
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
                      if (val === "mensal" && unidade === "Unidade") setUnidade("Mês");
                    }}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="unico" className="bg-[var(--paper)] text-[var(--ink)]">
                      Único
                    </option>
                    <option value="mensal" className="bg-[var(--paper)] text-[var(--ink)]">
                      Mensal
                    </option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Tipo</span>
                  <select
                    value={tipoItem}
                    onChange={(e) => {
                      const val = e.target.value as TipoItemCatalogo;
                      setTipoItem(val);
                      if (val === "assinatura") setCobranca("mensal");
                    }}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="servico" className="bg-[var(--paper)] text-[var(--ink)]">
                      Serviço
                    </option>
                    <option value="produto" className="bg-[var(--paper)] text-[var(--ink)]">
                      Produto
                    </option>
                    <option value="assinatura" className="bg-[var(--paper)] text-[var(--ink)]">
                      Assinatura
                    </option>
                    <option value="licenca" className="bg-[var(--paper)] text-[var(--ink)]">
                      Licença
                    </option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Unidade</span>
                  <select
                    value={unidade}
                    onChange={(e) => setUnidade(e.target.value)}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    {["Unidade", "Projeto", "Mês", "Hora", "Diária", "Licença", "Pacote"].map((u) => (
                      <option key={u} value={u} className="bg-[var(--paper)] text-[var(--ink)]">
                        {u}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--ink-dim)]">Categorias</span>
                <input
                  type="text"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  placeholder="Ex.: Consultoria, Marketing, implantação..."
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[var(--ink-dim)]">
                  Imagem do item (opcional)
                </span>
                <div className="flex items-center gap-3">
                  {imagemUrl && (
                    <img
                      src={imagemUrl}
                      alt="Prévia"
                      className="h-12 w-12 rounded-lg border border-[var(--border-soft)] object-cover"
                    />
                  )}
                  <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--sidebar-bg)] px-3 py-3 text-xs text-[var(--ink-dim)] hover:border-[var(--accent)] hover:text-[var(--ink)]">
                    <ImageIcon size={15} />
                    <span>
                      {imagemUrl ? "Substituir imagem" : "Clique para enviar imagem (PNG, JPG ou WebP)"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      onChange={enviarImagem}
                    />
                  </label>
                </div>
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
                  className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90 disabled:opacity-60"
                >
                  {salvando ? "Salvando..." : editando ? "Salvar alterações" : "+ Criar"}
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
                <h2 className="text-base font-semibold">Importar Produtos & Serviços</h2>
                <p className="text-xs text-[var(--ink-dim)]">
                  Importe itens em lote a partir de uma planilha CSV (compatível com Excel).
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
                  <p className="font-semibold text-[var(--ink)]">1. Baixe o modelo padrão</p>
                  <p className="mt-0.5 text-[var(--ink-dim)]">
                    Inclui exemplos de Serviço, Produto, Assinatura e Licença.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={baixarModeloCatalogoCsv}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 font-medium text-[var(--ink)] hover:border-[var(--accent)]"
                >
                  <Download size={14} /> Baixar modelo (.csv)
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4">
                <div>
                  <p className="font-semibold text-[var(--ink)]">2. Envie sua planilha preenchida</p>
                  <p className="mt-0.5 text-[var(--ink-dim)]">
                    Aceita valores em formato brasileiro (1.500,00 e R$) e até 2.000 itens.
                  </p>
                </div>
                <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 font-semibold text-[var(--on-accent)] hover:opacity-90">
                  <Upload size={14} /> Selecionar arquivo
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="sr-only"
                    onChange={lerArquivoImportacao}
                  />
                </label>
              </div>

              {itensPreviaCsv.length > 0 && (
                <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-[var(--ink)]">
                  <p className="font-semibold">
                    {itensPreviaCsv.length} itens prontos para importar em {empresa.nome}.
                  </p>
                  <p className="mt-0.5 text-[var(--ink-dim)]">
                    Primeiro item: {itensPreviaCsv[0].nome} ({brl(itensPreviaCsv[0].preco)})
                  </p>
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
                {itensPreviaCsv.length > 0 && (
                  <button
                    type="button"
                    disabled={importando}
                    onClick={() => void confirmarImportacao()}
                    className="h-9 rounded-md bg-[var(--accent)] px-4 font-semibold text-[var(--on-accent)] hover:opacity-90 disabled:opacity-60"
                  >
                    {importando ? "Importando..." : `Importar ${itensPreviaCsv.length} itens`}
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
