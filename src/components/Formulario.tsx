import { useState } from "react";
import { Check, Loader2, RefreshCw, Sparkles, UserPlus, Users } from "lucide-react";
import type {
  Cliente,
  Empresa,
  EstiloFonte,
  NovoCliente,
  Proposta,
  ServicoCatalogo,
  TemaId,
} from "../lib/tipos";
import { gerarTextosProposta, type TomVoz } from "../lib/assistenteTexto";
import { camposDaEmpresaParaProposta } from "../lib/empresas";
import { CORES_MARCA, hexValido, TEMAS } from "../lib/temas";
import { Area, Campo } from "./Campos";
import { Itens } from "./Itens";

export type SecaoEditor = "conteudo" | "cliente" | "valores" | "condicoes" | "aparencia";

type Props = {
  p: Proposta;
  empresa: Empresa;
  clientes: Cliente[];
  servicos: ServicoCatalogo[];
  secao: SecaoEditor;
  set: (c: Partial<Proposta>) => void;
  onSalvarClienteNaBase: (dados: NovoCliente) => Promise<void>;
};

export function Formulario({
  p,
  empresa,
  clientes,
  servicos,
  secao,
  set,
  onSalvarClienteNaBase,
}: Props) {
  const [clienteSalvoAviso, setClienteSalvoAviso] = useState(false);
  const [salvandoCliente, setSalvandoCliente] = useState(false);
  const [assistenteAberto, setAssistenteAberto] = useState(false);
  const [briefing, setBriefing] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [tom, setTom] = useState<TomVoz>("executivo");
  const [gerandoTexto, setGerandoTexto] = useState(false);
  const [avisoTexto, setAvisoTexto] = useState("");

  const gerarTextos = async () => {
    try {
      setGerandoTexto(true);
      setAvisoTexto("");
      const res = await gerarTextosProposta({
        empresa,
        clienteNome: p.clienteNome,
        clienteEmpresa: p.clienteEmpresa,
        briefing,
        objetivo,
        tom,
      });
      set({
        apresentacao: res.apresentacao,
        problema: res.problema,
        solucao: res.solucao,
      });
      setAvisoTexto(
        res.fonte === "ia-nuvem"
          ? "Textos gerados com I.A. na nuvem e aplicados abaixo."
          : "Textos estruturados gerados e aplicados abaixo. Revise e ajuste à vontade.",
      );
    } catch (e: any) {
      setAvisoTexto(e?.message || "Não foi possível gerar os textos agora.");
    } finally {
      setGerandoTexto(false);
    }
  };

  const corAtual = hexValido(p.corMarca) ? p.corMarca : empresa.corMarca;
  const fonteAtual: EstiloFonte = p.estiloFonte ?? empresa.estiloFonte ?? "moderno";

  const sincronizarComEmpresa = () => {
    set(camposDaEmpresaParaProposta(empresa));
  };

  const clienteJaNaBase = clientes.some(
    (c) =>
      p.clienteNome.trim() &&
      c.nome.trim().toLowerCase() === p.clienteNome.trim().toLowerCase(),
  );

  const salvarClienteAtual = async () => {
    if (!p.clienteNome.trim() || salvandoCliente) return;
    try {
      setSalvandoCliente(true);
      await onSalvarClienteNaBase({
        empresaId: empresa.id,
        nome: p.clienteNome.trim(),
        empresa: p.clienteEmpresa.trim(),
        email: "",
        telefone: p.clienteTelefone.trim(),
        documento: "",
        observacoes: "",
      });
      setClienteSalvoAviso(true);
      setTimeout(() => setClienteSalvoAviso(false), 3000);
    } finally {
      setSalvandoCliente(false);
    }
  };

  if (secao === "conteudo") {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)]">
          <button
            type="button"
            onClick={() => setAssistenteAberto((v) => !v)}
            aria-expanded={assistenteAberto}
            className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:bg-[var(--paper-2)]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles size={13} style={{ color: "var(--accent-text)" }} />
              <span>Assistente de redação comercial</span>
            </span>
            <span className="text-[var(--ink-dim)]">{assistenteAberto ? "Ocultar" : "Abrir"}</span>
          </button>

          {assistenteAberto && (
            <div className="space-y-3 border-t border-[var(--border-soft)] p-3.5">
              <Area
                rotulo="Resumo rápido da necessidade do cliente"
                linhas={2}
                valor={briefing}
                placeholder="Ex.: Clínica odontológica que precisa modernizar o site e aumentar agendamentos particulares"
                onChange={setBriefing}
              />
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Campo
                  rotulo="Objetivo principal"
                  valor={objetivo}
                  placeholder="Ex.: dobrar pedidos de orçamento"
                  onChange={setObjetivo}
                />
                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-[var(--ink-dim)]">Tom de voz</span>
                  <select
                    value={tom}
                    onChange={(e) => setTom(e.target.value as TomVoz)}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="executivo" className="bg-[var(--paper)] text-[var(--ink)]">
                      Executivo
                    </option>
                    <option value="consultivo" className="bg-[var(--paper)] text-[var(--ink)]">
                      Consultivo
                    </option>
                    <option value="direto" className="bg-[var(--paper)] text-[var(--ink)]">
                      Direto ao ponto
                    </option>
                  </select>
                </label>
              </div>
              <button
                type="button"
                disabled={gerandoTexto}
                onClick={() => void gerarTextos()}
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
              >
                {gerandoTexto ? (
                  <>
                    <Loader2 size={13} className="animate-spin" /> Redigindo textos...
                  </>
                ) : (
                  <>
                    <Sparkles size={13} /> Gerar apresentação, contexto e solução
                  </>
                )}
              </button>
              {avisoTexto && (
                <p className="text-[11px] font-medium" style={{ color: "var(--accent-text)" }}>
                  {avisoTexto}
                </p>
              )}
            </div>
          )}
        </div>

        <Campo rotulo="Título da proposta" valor={p.titulo} onChange={(v) => set({ titulo: v })} />
        <Campo
          rotulo="Código de referência"
          valor={p.codigo ?? ""}
          placeholder="PROP-2026-001"
          onChange={(v) => set({ codigo: v })}
        />
        <Area
          rotulo="Apresentação"
          linhas={3}
          valor={p.apresentacao}
          onChange={(v) => set({ apresentacao: v })}
        />
        <Area
          rotulo="Contexto e desafio"
          linhas={3}
          valor={p.problema}
          onChange={(v) => set({ problema: v })}
        />
        <Area
          rotulo="Solução proposta"
          linhas={4}
          valor={p.solucao}
          onChange={(v) => set({ solucao: v })}
        />
      </div>
    );
  }

  if (secao === "cliente") {
    return (
      <div className="space-y-6">
        <div className="space-y-3.5">
          <h3 className="text-xs font-semibold text-[var(--ink)]">Destinatário</h3>

          {clientes.length > 0 && (
            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-dim)]">
                  <Users size={13} /> Selecionar cliente salvo
                </span>
                <select
                  value=""
                  onChange={(e) => {
                    const c = clientes.find((x) => x.id === e.target.value);
                    if (!c) return;
                    set({
                      clienteNome: c.nome,
                      clienteEmpresa: c.empresa,
                      clienteTelefone: c.telefone,
                    });
                  }}
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  <option value="" className="bg-[var(--paper)] text-[var(--ink)]">
                    Escolher da base de clientes...
                  </option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[var(--paper)] text-[var(--ink)]">
                      {c.nome}
                      {c.empresa ? ` · ${c.empresa}` : ""}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <Campo
            rotulo="Nome do contato"
            valor={p.clienteNome}
            placeholder="Ex.: Fernanda Alencar"
            onChange={(v) => set({ clienteNome: v })}
          />
          <Campo
            rotulo="Empresa do cliente"
            valor={p.clienteEmpresa}
            placeholder="Ex.: Grupo Alvorada"
            onChange={(v) => set({ clienteEmpresa: v })}
          />
          <Campo
            rotulo="WhatsApp (com DDD)"
            valor={p.clienteTelefone}
            tipo="tel"
            placeholder="11999990000"
            onChange={(v) => set({ clienteTelefone: v })}
          />

          {p.clienteNome.trim() && !clienteJaNaBase && (
            <button
              type="button"
              disabled={salvandoCliente}
              onClick={() => void salvarClienteAtual()}
              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-60"
            >
              <UserPlus size={14} />
              <span>{salvandoCliente ? "Salvando..." : "Salvar este cliente na base da empresa"}</span>
            </button>
          )}

          {clienteSalvoAviso && (
            <p className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--accent-text)" }}>
              <Check size={13} /> Cliente adicionado à base de {empresa.nome}.
            </p>
          )}
        </div>

        <div className="space-y-3.5 border-t border-[var(--border-soft)] pt-5">
          <h3 className="text-xs font-semibold text-[var(--ink)]">Dados do emissor nesta proposta</h3>
          <Campo
            rotulo="Nome da empresa"
            valor={p.empresaNome}
            onChange={(v) => set({ empresaNome: v })}
          />
          <Campo
            rotulo="Slogan (opcional)"
            valor={p.empresaSlogan ?? ""}
            onChange={(v) => set({ empresaSlogan: v })}
          />
          <Campo
            rotulo="CNPJ ou documento"
            valor={p.empresaDocumento ?? ""}
            onChange={(v) => set({ empresaDocumento: v })}
          />
          <Campo
            rotulo="Contato no rodapé"
            valor={p.empresaContato}
            onChange={(v) => set({ empresaContato: v })}
          />
        </div>
      </div>
    );
  }

  if (secao === "valores") {
    return (
      <div className="space-y-4">
        <Itens itens={p.itens} servicos={servicos} onChange={(itens) => set({ itens })} />
        <div className="border-t border-[var(--border-soft)] pt-4">
          <Campo
            rotulo="Desconto comercial (%)"
            tipo="number"
            valor={p.desconto || ""}
            placeholder="0"
            onChange={(v) => {
              const desconto = Math.min(100, Math.max(0, Number(v) || 0));
              if (desconto >= 15 && (p.aprovacaoInterna ?? "dispensada") === "dispensada") {
                set({
                  desconto,
                  aprovacaoInterna: "pendente",
                  aprovacaoNota: `Desconto de ${desconto}% exige validação interna antes do envio.`,
                });
              } else {
                set({ desconto });
              }
            }}
          />
        </div>
      </div>
    );
  }

  if (secao === "condicoes") {
    return (
      <div className="space-y-4">
        <Area
          rotulo="Prazo de entrega"
          linhas={2}
          valor={p.prazo}
          onChange={(v) => set({ prazo: v })}
        />
        <Area
          rotulo="Condições de pagamento"
          linhas={2}
          valor={p.pagamento}
          onChange={(v) => set({ pagamento: v })}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Campo
            rotulo="Validade (dias)"
            tipo="number"
            valor={p.validade || ""}
            onChange={(v) => set({ validade: Math.max(1, Number(v) || 1) })}
          />
          <Campo
            rotulo="Assinatura da empresa"
            valor={p.assinaturaNome ?? ""}
            onChange={(v) => set({ assinaturaNome: v })}
          />
        </div>
        <Area
          rotulo="Condições gerais"
          linhas={4}
          valor={p.condicoes}
          onChange={(v) => set({ condicoes: v })}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <span className="block text-xs font-medium text-[var(--ink-dim)]">Papel e fundo</span>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(TEMAS) as TemaId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => set({ tema: id })}
              className={`flex h-10 items-center gap-2 rounded-md border px-2.5 text-left text-xs transition-colors duration-150 ${
                p.tema === id
                  ? "border-[var(--accent)] bg-[var(--paper-2)] font-semibold text-[var(--ink)]"
                  : "border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
              }`}
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                style={{
                  background: `linear-gradient(135deg, ${TEMAS[id].vars["--paper"]} 50%, ${corAtual} 50%)`,
                }}
              />
              {TEMAS[id].nome}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-medium text-[var(--ink-dim)]">Tipografia do título</span>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["moderno", "Moderna", "Sans geométrica"],
              ["editorial", "Editorial", "Serifa clássica"],
            ] as const
          ).map(([id, nome, sub]) => {
            const ativo = fonteAtual === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => set({ estiloFonte: id })}
                className={`rounded-md border px-3 py-2 text-left transition-colors duration-150 ${
                  ativo
                    ? "border-[var(--accent)] bg-[var(--paper-2)] text-[var(--ink)]"
                    : "border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
                }`}
              >
                <p className={`text-sm font-medium ${id === "editorial" ? "font-editorial" : ""}`}>
                  {nome}
                </p>
                <p className="text-[11px] text-[var(--ink-dim)]">{sub}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-medium text-[var(--ink-dim)]">Cor de destaque</span>
        <div className="flex flex-wrap items-center gap-2">
          {CORES_MARCA.map((c) => {
            const selecionada = corAtual.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                type="button"
                title={c.nome}
                aria-label={c.nome}
                onClick={() => set({ corMarca: c.hex })}
                className={`h-7 w-7 rounded-full transition-transform duration-150 ${
                  selecionada
                    ? "scale-110 ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--paper)]"
                    : "hover:scale-105"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
          <label className="flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2 text-xs text-[var(--ink-dim)]">
            <input
              type="color"
              aria-label="Cor personalizada"
              value={corAtual}
              onChange={(e) => set({ corMarca: e.target.value })}
              className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
            />
            <span className="tabular-nums">{corAtual.toUpperCase()}</span>
          </label>
        </div>
      </div>

      <div className="border-t border-[var(--border-soft)] pt-4">
        <button
          type="button"
          onClick={sincronizarComEmpresa}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          <RefreshCw size={13} /> Restaurar identidade padrão de {empresa.nome}
        </button>
      </div>
    </div>
  );
}
