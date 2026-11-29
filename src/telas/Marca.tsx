import { useEffect, useRef, useState } from "react";
import { Check, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import { arquivos } from "../nucleo";
import type { Empresa, EstiloFonte, SegmentoId, TemaId } from "../lib/tipos";
import { gerarSlug, SEGMENTOS } from "../lib/empresas";
import { CORES_MARCA, hexValido, TEMAS, varsDoTema } from "../lib/temas";
import { AvatarEmpresa } from "../components/AvatarEmpresa";
import { Area, Campo, Secao } from "../components/Campos";

type Props = {
  empresa: Empresa;
  totalPropostas: number;
  onPreviewLocal: (empresa: Empresa) => void;
  onSalvar: (id: string, dados: Partial<Empresa>) => Promise<void>;
  onAplicarNasPropostas: (empresa: Empresa) => Promise<number>;
};

export function Marca({
  empresa,
  totalPropostas,
  onPreviewLocal,
  onSalvar,
  onAplicarNasPropostas,
}: Props) {
  const [form, setForm] = useState<Empresa>(empresa);
  const [hexTexto, setHexTexto] = useState(empresa.corMarca);
  const [estado, setEstado] = useState<"salvo" | "salvando" | "erro">("salvo");
  const [erroUpload, setErroUpload] = useState("");
  const [mensagemSync, setMensagemSync] = useState("");
  const [sincronizando, setSincronizando] = useState(false);

  const revisao = useRef(0);
  const salva = useRef(0);
  const atual = useRef(empresa);

  useEffect(() => {
    setForm(empresa);
    setHexTexto(empresa.corMarca);
    atual.current = empresa;
    revisao.current = 0;
    salva.current = 0;
    setEstado("salvo");
    setMensagemSync("");
    setErroUpload("");
  }, [empresa.id]);

  const alterar = (patch: Partial<Empresa>) => {
    revisao.current += 1;
    const proximo: Empresa = {
      ...atual.current,
      ...patch,
      slug: patch.nome !== undefined ? gerarSlug(patch.nome) : atual.current.slug,
      exemplo: false,
    };
    atual.current = proximo;
    setForm(proximo);
    onPreviewLocal(proximo);
    setEstado("salvando");
    setMensagemSync("");
  };

  useEffect(() => {
    if (revisao.current === salva.current) return;
    const numero = revisao.current;
    const timer = setTimeout(async () => {
      try {
        const { id, criado_em, atualizado_em, ...resto } = atual.current;
        await onSalvar(id, resto);
        salva.current = numero;
        if (revisao.current === numero) setEstado("salvo");
      } catch {
        if (revisao.current === numero) setEstado("erro");
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [form, onSalvar]);

  const enviarLogo = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      setErroUpload("");
      const { url } = await arquivos.enviar(file);
      alterar({ logoUrl: url });
    } catch (e: any) {
      setErroUpload(e?.message || "Não foi possível carregar essa imagem.");
    } finally {
      ev.target.value = "";
    }
  };

  const mudarHex = (valor: string) => {
    setHexTexto(valor);
    const limpo = valor.startsWith("#") ? valor : `#${valor}`;
    if (hexValido(limpo)) {
      alterar({ corMarca: limpo.toLowerCase() });
    }
  };

  const sincronizarPropostas = async () => {
    try {
      setSincronizando(true);
      const { id, criado_em, atualizado_em, ...resto } = atual.current;
      await onSalvar(id, resto);
      salva.current = revisao.current;
      setEstado("salvo");
      const qtd = await onAplicarNasPropostas(atual.current);
      setMensagemSync(
        qtd === 0
          ? "Nenhuma proposta cadastrada ainda."
          : qtd === 1
            ? "Identidade aplicada em 1 proposta."
            : `Identidade aplicada em ${qtd} propostas.`,
      );
    } catch {
      setMensagemSync("Não foi possível atualizar as propostas agora.");
    } finally {
      setSincronizando(false);
    }
  };

  const editorial = (form.estiloFonte ?? "moderno") === "editorial";

  return (
    <div className="flex flex-col">
      <div className="sticky top-14 z-10 flex h-14 items-center justify-between gap-4 border-b border-[var(--border-soft)] bg-[var(--app-bg)] px-4 sm:px-6 lg:top-0 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-base font-semibold tracking-tight text-[var(--ink)]">
            Identidade visual
          </h1>
          <span className="flex items-center gap-1.5 text-xs text-[var(--ink-dim)]">
            {estado === "salvando" && (
              <>
                <Loader2 size={12} className="animate-spin text-[var(--accent)]" /> Salvando
              </>
            )}
            {estado === "salvo" && (
              <>
                <Check size={12} className="text-[var(--accent)]" /> Salvo
              </>
            )}
            {estado === "erro" && <span className="text-red-500">Erro ao salvar</span>}
          </span>
        </div>

        {totalPropostas > 0 && (
          <button
            type="button"
            disabled={sincronizando}
            onClick={() => void sincronizarPropostas()}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-60"
          >
            <RefreshCw size={13} className={sincronizando ? "animate-spin" : ""} />
            <span>Aplicar nas {totalPropostas} propostas</span>
          </button>
        )}
      </div>

      {mensagemSync && (
        <div className="border-b border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-4 py-2 text-xs font-medium text-[var(--accent)] sm:px-6 lg:px-8">
          {mensagemSync}
        </div>
      )}

      <div className="grid lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
        <div className="border-b border-[var(--border-soft)] px-4 py-6 sm:px-6 lg:border-b-0 lg:border-r lg:px-8">
          <Secao
            titulo="Marca e sistema visual"
            descricao="Define a aparência do painel e do cabeçalho dos PDFs gerados por esta empresa."
          >
            <div className="flex items-center gap-4">
              <AvatarEmpresa empresa={form} tamanho="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-[var(--ink)]">Logotipo</p>
                <p className="text-xs text-[var(--ink-dim)]">PNG, JPG ou WebP em fundo limpo.</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-xs font-medium text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90">
                    <Upload size={13} />
                    <span>{form.logoUrl ? "Substituir logo" : "Enviar logo"}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      onChange={enviarLogo}
                    />
                  </label>
                  {form.logoUrl && (
                    <button
                      type="button"
                      onClick={() => alterar({ logoUrl: "" })}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-soft)] px-2.5 text-xs text-[var(--ink-dim)] transition-colors duration-150 hover:border-red-400 hover:text-red-500"
                    >
                      <Trash2 size={13} /> Remover
                    </button>
                  )}
                </div>
                {erroUpload && <p className="mt-1.5 text-xs font-medium text-red-500">{erroUpload}</p>}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="block text-xs font-medium text-[var(--ink-dim)]">Cor principal</span>
              <div className="flex flex-wrap items-center gap-2">
                {CORES_MARCA.map((c) => {
                  const ativa = form.corMarca.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => {
                        setHexTexto(c.hex);
                        alterar({ corMarca: c.hex });
                      }}
                      title={c.nome}
                      aria-label={c.nome}
                      aria-pressed={ativa}
                      className={`h-7 w-7 rounded-full transition-transform duration-150 ${
                        ativa
                          ? "scale-110 ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--app-bg)]"
                          : "hover:scale-105"
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  );
                })}
                <div className="flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2">
                  <input
                    type="color"
                    aria-label="Escolher cor personalizada"
                    value={hexValido(form.corMarca) ? form.corMarca : "#1d4ed8"}
                    onChange={(e) => {
                      setHexTexto(e.target.value);
                      alterar({ corMarca: e.target.value });
                    }}
                    className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    type="text"
                    aria-label="Código hexadecimal da cor"
                    value={hexTexto}
                    onChange={(e) => mudarHex(e.target.value)}
                    maxLength={7}
                    className="w-16 bg-transparent text-xs uppercase text-[var(--ink)] focus:outline-none tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <span className="block text-xs font-medium text-[var(--ink-dim)]">Tema de superfície</span>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(TEMAS) as TemaId[]).map((id) => {
                  const ativo = form.temaPadrao === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => alterar({ temaPadrao: id })}
                      className={`flex h-10 items-center gap-2 rounded-md border px-3 text-left text-xs transition-colors duration-150 ${
                        ativo
                          ? "border-[var(--accent)] bg-[var(--paper-2)] font-semibold text-[var(--ink)]"
                          : "border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                        style={{
                          background: `linear-gradient(135deg, ${TEMAS[id].vars["--paper"]} 50%, ${form.corMarca} 50%)`,
                        }}
                      />
                      {TEMAS[id].nome}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <span className="block text-xs font-medium text-[var(--ink-dim)]">Tipografia da proposta</span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["moderno", "Moderna", "Sans geométrica para empresas digitais"],
                    ["editorial", "Editorial", "Serifa executiva para consultoria e projetos"],
                  ] as const
                ).map(([id, nome, sub]) => {
                  const ativo = (form.estiloFonte ?? "moderno") === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => alterar({ estiloFonte: id as EstiloFonte })}
                      className={`rounded-md border px-3 py-2.5 text-left transition-colors duration-150 ${
                        ativo
                          ? "border-[var(--accent)] bg-[var(--paper-2)] text-[var(--ink)]"
                          : "border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <p className={`text-sm font-medium ${id === "editorial" ? "font-editorial" : ""}`}>
                        {nome}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">{sub}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </Secao>

          <Secao
            titulo="Dados institucionais"
            descricao="Preenchidos automaticamente em toda nova proposta."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo
                rotulo="Nome da empresa"
                valor={form.nome}
                placeholder="Ex.: Studio Horizonte"
                onChange={(v) => alterar({ nome: v })}
              />
              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-[var(--ink-dim)]">Segmento principal</span>
                <select
                  value={form.segmento}
                  onChange={(e) => alterar({ segmento: e.target.value as SegmentoId })}
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                >
                  {SEGMENTOS.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[var(--paper)] text-[var(--ink)]">
                      {s.nome}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Campo
              rotulo="Slogan ou especialidade"
              valor={form.slogan}
              placeholder="Ex.: Consultoria empresarial e reestruturação comercial"
              onChange={(v) => alterar({ slogan: v })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo
                rotulo="CNPJ ou documento"
                valor={form.documento}
                placeholder="CNPJ 00.000.000/0001-00"
                onChange={(v) => alterar({ documento: v })}
              />
              <Campo
                rotulo="Cidade e estado"
                valor={form.cidade}
                placeholder="São Paulo, SP"
                onChange={(v) => alterar({ cidade: v })}
              />
            </div>
            <Campo
              rotulo="Contato no rodapé"
              valor={form.contato}
              placeholder="contato@empresa.com.br · (11) 99999-0000"
              onChange={(v) => alterar({ contato: v })}
            />
          </Secao>

          <Secao titulo="Condições comerciais padrão">
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo
                rotulo="Validade padrão (dias)"
                tipo="number"
                valor={form.validadePadrao || ""}
                placeholder="15"
                onChange={(v) => alterar({ validadePadrao: Math.max(1, Number(v) || 0) })}
              />
              <Campo
                rotulo="Nome na assinatura"
                valor={form.assinaturaPadrao}
                placeholder="Diretoria Comercial"
                onChange={(v) => alterar({ assinaturaPadrao: v })}
              />
            </div>
            <Area
              rotulo="Condições de pagamento padrão"
              linhas={2}
              valor={form.pagamentoPadrao}
              onChange={(v) => alterar({ pagamentoPadrao: v })}
            />
            <Area
              rotulo="Condições gerais padrão"
              linhas={3}
              valor={form.condicoesPadrao}
              onChange={(v) => alterar({ condicoesPadrao: v })}
            />
          </Secao>
        </div>

        <div className="studio-canvas p-6 sm:p-8 lg:sticky lg:top-14 lg:flex lg:h-[calc(100vh-3.5rem)] lg:flex-col lg:justify-center lg:p-10">
          <div className="mx-auto w-full max-w-[460px]">
            <div className="mb-3 flex items-center justify-between text-xs text-[var(--ink-dim)]">
              <span className="font-medium text-[var(--ink)]">Papelaria da proposta (A4)</span>
              <span>
                {TEMAS[form.temaPadrao].nome} · {editorial ? "Editorial" : "Moderna"}
              </span>
            </div>

            <div
              style={{
                ...varsDoTema(form.temaPadrao, form.corMarca),
                boxShadow: "0 18px 44px -18px rgba(0, 0, 0, 0.24)",
              }}
              className="overflow-hidden rounded-sm border border-[var(--border-soft)] bg-[var(--paper)] text-[var(--ink)]"
            >
              <div className="h-1.5 w-full" style={{ backgroundColor: "var(--accent)" }} />
              <div className="p-6 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {form.logoUrl && (
                      <img
                        src={form.logoUrl}
                        alt={`Logo de ${form.nome}`}
                        className="h-8 max-w-[100px] shrink-0 object-contain"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">{form.nome || "Nome da empresa"}</p>
                      {form.slogan && (
                        <p className="truncate text-[11px]" style={{ color: "var(--ink-dim)" }}>
                          {form.slogan}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-right text-[10px] tabular-nums" style={{ color: "var(--ink-dim)" }}>
                    <p className="font-medium" style={{ color: "var(--ink)" }}>
                      PROP-2026-001
                    </p>
                    <p>Validade: {form.validadePadrao || 15} dias</p>
                  </div>
                </div>

                <h2
                  className={`mt-6 text-2xl leading-tight tracking-tight ${
                    editorial ? "font-editorial font-medium" : "font-semibold"
                  }`}
                >
                  Proposta Comercial
                </h2>

                <div
                  className="mt-4 grid grid-cols-3 gap-2 border-y py-3 text-[11px]"
                  style={{ borderColor: "var(--border-soft)" }}
                >
                  <div>
                    <p style={{ color: "var(--ink-dim)" }}>Cliente</p>
                    <p className="mt-0.5 font-medium">Grupo Alvorada</p>
                  </div>
                  <div>
                    <p style={{ color: "var(--ink-dim)" }}>Emissão</p>
                    <p className="mt-0.5 font-medium tabular-nums">Hoje</p>
                  </div>
                  <div>
                    <p style={{ color: "var(--ink-dim)" }}>Investimento</p>
                    <p className="mt-0.5 font-semibold tabular-nums" style={{ color: "var(--accent-text)" }}>
                      R$ 10.100,00
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-[92px_minmax(0,1fr)] gap-3 text-[11px]">
                  <p className="font-semibold" style={{ color: "var(--accent-text)" }}>
                    Apresentação
                  </p>
                  <p className="leading-relaxed" style={{ color: "var(--ink-dim)" }}>
                    Estrutura padronizada com a identidade, tipografia e condições comerciais da sua marca.
                  </p>
                </div>

                <div
                  className="mt-5 flex items-center justify-between rounded-md px-3.5 py-2.5 text-xs tabular-nums"
                  style={{ backgroundColor: "var(--paper-2)" }}
                >
                  <span style={{ color: "var(--ink-dim)" }}>Total previsto</span>
                  <span className="font-semibold" style={{ color: "var(--accent-text)" }}>
                    R$ 10.100,00
                  </span>
                </div>

                <div
                  className="mt-5 border-t pt-3 text-center text-[10px]"
                  style={{ borderColor: "var(--border-soft)", color: "var(--ink-dim)" }}
                >
                  {[form.assinaturaPadrao || form.nome, form.documento, form.cidade]
                    .filter(Boolean)
                    .join(" · ")}
                  {form.contato && <p className="mt-0.5 truncate">{form.contato}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
