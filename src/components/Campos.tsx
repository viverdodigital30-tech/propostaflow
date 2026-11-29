const base =
  "w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-dim)] transition-colors duration-150 hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none";

export function Campo(p: {
  rotulo: string;
  valor: string | number;
  onChange: (v: string) => void;
  tipo?: string;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-[var(--ink-dim)]">{p.rotulo}</span>
      <input
        className={`${base} h-9 tabular-nums`}
        type={p.tipo ?? "text"}
        value={p.valor}
        inputMode={p.tipo === "number" ? "decimal" : undefined}
        placeholder={p.placeholder}
        onChange={(e) => p.onChange(e.target.value)}
      />
    </label>
  );
}

export function Area(p: {
  rotulo: string;
  valor: string;
  onChange: (v: string) => void;
  linhas?: number;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-[var(--ink-dim)]">{p.rotulo}</span>
      <textarea
        className={`${base} py-2 leading-relaxed`}
        rows={p.linhas ?? 3}
        value={p.valor}
        placeholder={p.placeholder}
        onChange={(e) => p.onChange(e.target.value)}
      />
    </label>
  );
}

export function Secao({
  titulo,
  descricao,
  children,
}: {
  titulo: string;
  descricao?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 border-b border-[var(--border-soft)] py-6 first:pt-0 last:border-b-0">
      <div>
        <h3 className="text-sm font-semibold text-[var(--ink)]">{titulo}</h3>
        {descricao && <p className="mt-0.5 text-xs text-[var(--ink-dim)]">{descricao}</p>}
      </div>
      <div className="space-y-3.5">{children}</div>
    </section>
  );
}
