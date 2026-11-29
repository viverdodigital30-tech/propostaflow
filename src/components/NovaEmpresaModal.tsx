import { useState } from "react";
import { Upload, X } from "lucide-react";
import { arquivos } from "../nucleo";
import type { EstiloFonte, NovaEmpresa, SegmentoId, TemaId } from "../lib/tipos";
import { criarEmpresaBase, SEGMENTOS } from "../lib/empresas";
import { CORES_MARCA, TEMAS, varsDoTema } from "../lib/temas";
import { AvatarEmpresa } from "./AvatarEmpresa";

type Props = {
  aberto: boolean;
  onFechar: () => void;
  onCriar: (dados: NovaEmpresa) => Promise<void>;
};

export function NovaEmpresaModal({ aberto, onFechar, onCriar }: Props) {
  const [nome, setNome] = useState("");
  const [segmento, setSegmento] = useState<SegmentoId>("servicos");
  const [contato, setContato] = useState("");
  const [temaPadrao, setTemaPadrao] = useState<TemaId>("light-editorial");
  const [estiloFonte, setEstiloFonte] = useState<EstiloFonte>("moderno");
  const [corMarca, setCorMarca] = useState("#1d4ed8");
  const [logoUrl, setLogoUrl] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  if (!aberto) return null;

  const enviarLogo = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      setErro("");
      const { url } = await arquivos.enviar(file);
      setLogoUrl(url);
    } catch (e: any) {
      setErro(e?.message || "Não foi possível carregar essa imagem.");
    } finally {
      ev.target.value = "";
    }
  };

  const salvar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!nome.trim()) {
      setErro("Informe o nome da empresa para criar o ambiente.");
      return;
    }
    try {
      setSalvando(true);
      setErro("");
      await onCriar(
        criarEmpresaBase({
          nome: nome.trim(),
          segmento,
          contato: contato.trim(),
          temaPadrao,
          estiloFonte,
          corMarca,
          logoUrl,
        }),
      );
      setNome("");
      setContato("");
      setLogoUrl("");
      setSegmento("servicos");
      setTemaPadrao("light-editorial");
      setEstiloFonte("moderno");
      setCorMarca("#1d4ed8");
      onFechar();
    } catch {
      setErro("Não foi possível cadastrar a empresa. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-nova-empresa"
      onClick={onFechar}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={varsDoTema(temaPadrao, corMarca)}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-6 py-4">
          <div>
            <h2 id="titulo-nova-empresa" className="text-base font-semibold">
              Nova empresa
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
              O ambiente e os PDFs serão adaptados para a identidade desta empresa.
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar janela"
            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={salvar} className="space-y-4 p-6">
          <div className="flex items-center gap-3.5 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3.5">
            <AvatarEmpresa empresa={{ nome: nome || "Nova empresa", logoUrl, corMarca }} tamanho="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--ink)]">
                {nome || "Nome da empresa"}
              </p>
              <p className="truncate text-xs text-[var(--ink-dim)]">
                {contato || "contato@empresa.com.br"}
              </p>
            </div>
            <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--accent)]">
              <Upload size={13} />
              <span>{logoUrl ? "Trocar logo" : "Logo"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="sr-only"
                onChange={enviarLogo}
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs font-medium text-[var(--ink-dim)]">Nome da empresa</span>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Aurora Arquitetura"
                autoFocus
                className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--ink-dim)]">Segmento</span>
              <select
                value={segmento}
                onChange={(e) => setSegmento(e.target.value as SegmentoId)}
                className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              >
                {SEGMENTOS.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[var(--paper)] text-[var(--ink)]">
                    {s.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[var(--ink-dim)]">Contato padrão</span>
              <input
                type="text"
                value={contato}
                onChange={(e) => setContato(e.target.value)}
                placeholder="E-mail ou telefone"
                className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:outline-none"
              />
            </label>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--ink-dim)]">Cor da marca</span>
            <div className="flex flex-wrap items-center gap-2">
              {CORES_MARCA.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setCorMarca(c.hex)}
                  aria-label={c.nome}
                  aria-pressed={corMarca.toLowerCase() === c.hex.toLowerCase()}
                  className={`h-7 w-7 rounded-full transition-transform duration-150 ${
                    corMarca.toLowerCase() === c.hex.toLowerCase()
                      ? "scale-110 ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--paper)]"
                      : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
              <label className="flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2 text-xs text-[var(--ink-dim)]">
                <input
                  type="color"
                  value={corMarca}
                  onChange={(e) => setCorMarca(e.target.value)}
                  className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="tabular-nums">{corMarca.toUpperCase()}</span>
              </label>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[var(--ink-dim)]">Tema base</span>
              <select
                value={temaPadrao}
                onChange={(e) => setTemaPadrao(e.target.value as TemaId)}
                className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              >
                {(Object.keys(TEMAS) as TemaId[]).map((id) => (
                  <option key={id} value={id} className="bg-[var(--paper)] text-[var(--ink)]">
                    {TEMAS[id].nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[var(--ink-dim)]">Tipografia da proposta</span>
              <select
                value={estiloFonte}
                onChange={(e) => setEstiloFonte(e.target.value as EstiloFonte)}
                className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
              >
                <option value="moderno" className="bg-[var(--paper)] text-[var(--ink)]">
                  Moderna (Sans)
                </option>
                <option value="editorial" className="bg-[var(--paper)] text-[var(--ink)]">
                  Editorial (Serifa)
                </option>
              </select>
            </div>
          </div>

          {erro && <p className="text-xs font-medium text-red-500">{erro}</p>}

          <div className="flex items-center justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
            <button
              type="button"
              onClick={onFechar}
              className="h-9 rounded-md px-3.5 text-xs font-medium text-[var(--ink-dim)] transition-colors duration-150 hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
            >
              {salvando ? "Criando..." : "Criar ambiente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
