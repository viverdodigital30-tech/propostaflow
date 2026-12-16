import { Layers, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Item, ServicoCatalogo, TipoCobranca } from "../lib/tipos";
import { brl, novoId } from "../lib/util";

const inp =
  "h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] transition-colors duration-150 hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none tabular-nums";

function Numero({
  valor,
  onChange,
  placeholder,
}: {
  valor: number;
  onChange: (n: number) => void;
  placeholder: string;
}) {
  const [texto, setTexto] = useState(valor ? String(valor).replace(".", ",") : "");
  const editando = useRef(false);
  useEffect(() => {
    if (!editando.current) setTexto(valor ? String(valor).replace(".", ",") : "");
  }, [valor]);
  const normalizar = (s: string) => (s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s);
  const valido = !texto || /^\d+(?:[.,]\d{0,6})?$/.test(normalizar(texto));
  return (
    <input
      inputMode="decimal"
      value={texto}
      placeholder={placeholder}
      aria-invalid={!valido}
      onFocus={() => {
        editando.current = true;
      }}
      onChange={(e) => {
        editando.current = true;
        setTexto(e.target.value);
        const n = normalizar(e.target.value.trim().replace(/R\$|\s/g, ""));
        if (!n) onChange(0);
        else if (/^\d+(?:\.\d{0,6})?$/.test(n)) onChange(Number(n));
      }}
      onBlur={() => {
        editando.current = false;
        setTexto(valor ? String(valor).replace(".", ",") : "");
      }}
      className={`${inp} ${valido ? "" : "border-red-400"}`}
    />
  );
}

export function Itens({
  itens,
  servicos = [],
  onChange,
}: {
  itens: Item[];
  servicos?: ServicoCatalogo[];
  onChange: (i: Item[]) => void;
}) {
  const mudar = (id: string, campo: Partial<Item>) =>
    onChange(itens.map((i) => (i.id === id ? { ...i, ...campo } : i)));

  const inserirDoCatalogo = (servicoId: string) => {
    const s = servicos.find((x) => x.id === servicoId);
    if (!s) return;
    const texto = s.descricao ? `${s.nome} · ${s.descricao}` : s.nome;
    onChange([
      ...itens,
      {
        id: novoId(),
        descricao: texto,
        qtd: 1,
        preco: s.preco,
        cobranca: s.cobranca ?? "unico",
        unidade: s.unidade,
      },
    ]);
  };

  return (
    <div className="space-y-3">
      {servicos.length > 0 && (
        <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
          <label className="block space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-dim)]">
              <Layers size={13} /> Inserir item do catálogo da empresa
            </span>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) inserirDoCatalogo(e.target.value);
              }}
              className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
            >
              <option value="" className="bg-[var(--paper)] text-[var(--ink)]">
                Escolher serviço salvo...
              </option>
              {servicos.map((s) => (
                <option key={s.id} value={s.id} className="bg-[var(--paper)] text-[var(--ink)]">
                  {s.nome} ({brl(s.preco)}
                  {s.cobranca === "mensal" ? "/mês" : ""})
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {itens.length === 0 && (
        <p className="rounded-md border border-dashed border-[var(--border-strong)] p-4 text-center text-xs text-[var(--ink-dim)]">
          Nenhum item adicionado. Insira do catálogo acima ou crie um item manual abaixo.
        </p>
      )}

      {itens.map((i) => {
        const cobranca: TipoCobranca = i.cobranca ?? "unico";
        return (
          <div
            key={i.id}
            className="space-y-2.5 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3"
          >
            <input
              className={inp}
              placeholder="Descrição do serviço ou entregável"
              value={i.descricao}
              onChange={(e) => mudar(i.id, { descricao: e.target.value })}
            />
            <div className="grid grid-cols-[64px_minmax(0,1fr)_96px_36px] items-end gap-2">
              <label className="space-y-1">
                <span className="text-xs text-[var(--ink-dim)]">Qtd</span>
                <Numero valor={i.qtd} placeholder="1" onChange={(qtd) => mudar(i.id, { qtd })} />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-[var(--ink-dim)]">Unitário (R$)</span>
                <Numero valor={i.preco} placeholder="0,00" onChange={(preco) => mudar(i.id, { preco })} />
              </label>
              <label className="space-y-1">
                <span className="text-xs text-[var(--ink-dim)]">Cobrança</span>
                <select
                  value={cobranca}
                  onChange={(e) => mudar(i.id, { cobranca: e.target.value as TipoCobranca })}
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="unico" className="bg-[var(--paper)] text-[var(--ink)]">
                    Único
                  </option>
                  <option value="mensal" className="bg-[var(--paper)] text-[var(--ink)]">
                    Mensal
                  </option>
                </select>
              </label>
              <button
                type="button"
                aria-label="Remover item"
                onClick={() => onChange(itens.filter((x) => x.id !== i.id))}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] transition-colors duration-150 hover:border-red-400 hover:text-red-500"
              >
                <Trash2 size={15} />
              </button>
            </div>
            <p className="text-right text-xs font-medium text-[var(--ink-dim)] tabular-nums">
              Subtotal: {brl((i.qtd || 0) * (i.preco || 0))}
              {cobranca === "mensal" ? "/mês" : ""}
            </p>
          </div>
        );
      })}

      <button
        type="button"
        onClick={() =>
          onChange([...itens, { id: novoId(), descricao: "", qtd: 1, preco: 0, cobranca: "unico" }])
        }
        className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-[var(--border-strong)] text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
      >
        <Plus size={15} /> Adicionar item manual
      </button>
    </div>
  );
}
