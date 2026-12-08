import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, Upload } from "lucide-react";
import { arquivos } from "../nucleo";
import type { EstiloFonte, NovaEmpresa, SegmentoId, TemaId } from "../lib/tipos";
import { criarEmpresaBase, gerarSlug, SEGMENTOS } from "../lib/empresas";
import { extrairCoresDaLogo } from "../lib/extrairCores";
import { CORES_MARCA, TEMAS } from "../lib/temas";
import { AvatarEmpresa } from "./AvatarEmpresa";

type Props = {
  aberto: boolean;
  emailUsuario?: string | null;
  onConcluir: (dados: NovaEmpresa) => Promise<void>;
  onPular: () => void;
};

export function OnboardingModal({ aberto, emailUsuario, onConcluir, onPular }: Props) {
  const [etapa, setEtapa] = useState<1 | 2 | 3 | 4>(1);
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [slug, setSlug] = useState("");
  const [segmento, setSegmento] = useState<SegmentoId>("consultoria");

  const [responsavel, setResponsavel] = useState("");
  const [telefone, setTelefone] = useState("");
  const [cidade, setCidade] = useState("");

  const [logoUrl, setLogoUrl] = useState("");
  const [modoMarca, setModoMarca] = useState<"magico" | "manual">("magico");
  const [coresExtraidas, setCoresExtraidas] = useState<string[]>([
    "#2563eb",
    "#0f766e",
    "#4f46e5",
    "#09090b",
  ]);
  const [corMarca, setCorMarca] = useState("#2563eb");
  const [temaPadrao, setTemaPadrao] = useState<TemaId>("light-editorial");
  const [estiloFonte, setEstiloFonte] = useState<EstiloFonte>("moderno");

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
      const paleta = await extrairCoresDaLogo(url);
      setCoresExtraidas(paleta);
      if (paleta[0]) setCorMarca(paleta[0]);
    } catch (e: any) {
      setErro(e?.message || "Não foi possível carregar essa imagem.");
    } finally {
      ev.target.value = "";
    }
  };

  const finalizar = async () => {
    try {
      setSalvando(true);
      setErro("");
      const contatoPartes = [emailUsuario, telefone.trim()].filter(Boolean).join(" · ");
      await onConcluir(
        criarEmpresaBase({
          nome: nomeEmpresa.trim() || "Minha Empresa",
          slug: slug.trim() || gerarSlug(nomeEmpresa),
          segmento,
          contato: contatoPartes,
          cidade: cidade.trim(),
          assinaturaPadrao: responsavel.trim()
            ? `${responsavel.trim()} · ${nomeEmpresa.trim()}`
            : nomeEmpresa.trim(),
          logoUrl,
          corMarca,
          temaPadrao,
          estiloFonte,
          exemplo: false,
        }),
      );
      setEtapa(4);
    } catch {
      setErro("Não foi possível salvar os dados agora. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-950 shadow-2xl">
        {etapa < 4 ? (
          <>
            <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Configuração inicial do ambiente</span>
                <button
                  type="button"
                  onClick={onPular}
                  className="text-slate-500 hover:text-slate-900 hover:underline"
                >
                  Configurar depois
                </button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                {[
                  [1, "1. Sua empresa"],
                  [2, "2. Seus dados"],
                  [3, "3. Sua marca"],
                ].map(([num, rotulo]: any) => (
                  <div key={num} className="space-y-1.5">
                    <div
                      className={`h-1.5 rounded-full ${
                        etapa >= num ? "bg-[#2563eb]" : "bg-slate-200"
                      }`}
                    />
                    <p
                      className={
                        etapa === num ? "font-semibold text-slate-900" : "text-slate-500"
                      }
                    >
                      {rotulo}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5 p-6">
              {etapa === 1 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-slate-950">Dados da sua empresa</h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Essas informações personalizam suas propostas e seu link comercial.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-600">Nome da empresa *</span>
                      <input
                        type="text"
                        autoFocus
                        value={nomeEmpresa}
                        onChange={(e) => {
                          setNomeEmpresa(e.target.value);
                          setSlug(gerarSlug(e.target.value));
                        }}
                        placeholder="Ex.: Minha Empresa Ltda"
                        className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-[#2563eb] focus:outline-none"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-600">
                        Endereço personalizado (slug)
                      </span>
                      <div className="flex h-10 items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 text-sm">
                        <span className="border-r border-slate-200 px-3 text-xs text-slate-500">
                          propostasflow.com.br/
                        </span>
                        <input
                          type="text"
                          value={slug}
                          onChange={(e) => setSlug(gerarSlug(e.target.value))}
                          placeholder="sua-empresa"
                          className="h-full flex-1 bg-white px-3 text-sm focus:outline-none"
                        />
                      </div>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-600">Segmento principal</span>
                      <select
                        value={segmento}
                        onChange={(e) => setSegmento(e.target.value as SegmentoId)}
                        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-[#2563eb] focus:outline-none"
                      >
                        {SEGMENTOS.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.nome}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {erro && <p className="text-xs font-medium text-red-600">{erro}</p>}

                  <div className="flex justify-end border-t border-slate-200 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (!nomeEmpresa.trim()) {
                          setErro("Informe o nome da empresa para continuar.");
                          return;
                        }
                        setErro("");
                        setEtapa(2);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:opacity-90"
                    >
                      <span>Próximo</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </>
              )}

              {etapa === 2 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-slate-950">Seus dados comerciais</h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Usados na linha de assinatura e no rodapé das propostas de {nomeEmpresa}.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-600">Seu nome ou cargo</span>
                      <input
                        type="text"
                        autoFocus
                        value={responsavel}
                        onChange={(e) => setResponsavel(e.target.value)}
                        placeholder="Ex.: Diretoria Comercial"
                        className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-[#2563eb] focus:outline-none"
                      />
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-medium text-slate-600">
                          WhatsApp comercial
                        </span>
                        <input
                          type="tel"
                          value={telefone}
                          onChange={(e) => setTelefone(e.target.value)}
                          placeholder="(11) 99999-9999"
                          className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-[#2563eb] focus:outline-none"
                        />
                      </label>

                      <label className="block space-y-1.5">
                        <span className="text-xs font-medium text-slate-600">Cidade / UF</span>
                        <input
                          type="text"
                          value={cidade}
                          onChange={(e) => setCidade(e.target.value)}
                          placeholder="São Paulo, SP"
                          className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-[#2563eb] focus:outline-none"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                    <button
                      type="button"
                      onClick={() => setEtapa(1)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft size={15} /> Voltar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEtapa(3)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:opacity-90"
                    >
                      <span>Próximo</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </>
              )}

              {etapa === 3 && (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-slate-950">Sua identidade visual</h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Envie seu logotipo para extrairmos as cores automaticamente ou personalize à
                      vontade.
                    </p>
                  </div>

                  <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <AvatarEmpresa
                      empresa={{ nome: nomeEmpresa || "Empresa", logoUrl, corMarca }}
                      tamanho="lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {logoUrl ? "Logotipo carregado" : nomeEmpresa || "Sua empresa"}
                      </p>
                      <p className="text-xs text-slate-500">PNG, JPG ou WebP até 5 MB</p>
                    </div>
                    <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:border-[#2563eb]">
                      <Upload size={14} />
                      <span>{logoUrl ? "Trocar logo" : "Enviar logo"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="sr-only"
                        onChange={enviarLogo}
                      />
                    </label>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        setModoMarca("magico");
                        if (coresExtraidas[0]) setCorMarca(coresExtraidas[0]);
                      }}
                      className={`rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                        modoMarca === "magico"
                          ? "border-[#2563eb] bg-blue-50/50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                        <Sparkles size={14} className="text-[#2563eb]" /> Identidade automática
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Paleta extraída do logotipo e contraste calibrado.
                      </p>
                      <div className="mt-2.5 flex gap-1.5">
                        {coresExtraidas.map((hex) => (
                          <span
                            key={hex}
                            onClick={(e) => {
                              e.stopPropagation();
                              setModoMarca("magico");
                              setCorMarca(hex);
                            }}
                            className={`h-5 w-5 rounded-full ${
                              corMarca === hex ? "ring-2 ring-slate-900 ring-offset-1" : ""
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setModoMarca("manual")}
                      className={`rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                        modoMarca === "manual"
                          ? "border-[#2563eb] bg-blue-50/50"
                          : "border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-900">Personalizar manualmente</p>
                      <p className="mt-1 text-xs text-slate-600">
                        Escolha cor principal, superfície e tipografia.
                      </p>
                      <div className="mt-2.5 flex gap-1.5">
                        {CORES_MARCA.slice(0, 5).map((c) => (
                          <span
                            key={c.hex}
                            onClick={(e) => {
                              e.stopPropagation();
                              setModoMarca("manual");
                              setCorMarca(c.hex);
                            }}
                            className={`h-5 w-5 rounded-full ${
                              corMarca.toLowerCase() === c.hex.toLowerCase()
                                ? "ring-2 ring-slate-900 ring-offset-1"
                                : ""
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </button>
                  </div>

                  {modoMarca === "manual" && (
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={temaPadrao}
                        onChange={(e) => setTemaPadrao(e.target.value as TemaId)}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                      >
                        {(Object.keys(TEMAS) as TemaId[]).map((id) => (
                          <option key={id} value={id}>
                            {TEMAS[id].nome}
                          </option>
                        ))}
                      </select>
                      <select
                        value={estiloFonte}
                        onChange={(e) => setEstiloFonte(e.target.value as EstiloFonte)}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                      >
                        <option value="moderno">Tipografia Moderna (Sans)</option>
                        <option value="editorial">Tipografia Editorial (Serifa)</option>
                      </select>
                    </div>
                  )}

                  {erro && <p className="text-xs font-medium text-red-600">{erro}</p>}

                  <div className="flex items-center justify-between border-t border-slate-200 pt-4">
                    <button
                      type="button"
                      onClick={() => setEtapa(2)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft size={15} /> Voltar
                    </button>
                    <button
                      type="button"
                      disabled={salvando}
                      onClick={() => void finalizar()}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#2563eb] px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                      <Check size={16} />
                      <span>{salvando ? "Criando empresa..." : "Finalizar configuração"}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-5 p-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <Check size={28} />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-slate-950">
                Ambiente pronto{responsavel ? `, ${responsavel.split(" ")[0]}` : ""}!
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                A área de trabalho <strong>{nomeEmpresa}</strong> foi configurada com todos os
                recursos Pro liberados para você testar.
              </p>
            </div>
            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 text-left text-xs text-slate-700">
              <p className="font-semibold text-[#1d4ed8]">Período de avaliação Pro ativo (14 dias)</p>
              <p className="mt-1">
                Link público com rastreamento, Pipeline Kanban, modelos próprios e aceite digital
                SHA-256 estão liberados na sua conta.
              </p>
            </div>
            <button
              type="button"
              onClick={onPular}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2563eb] text-sm font-semibold text-white hover:opacity-90"
            >
              <span>Começar a explorar o painel</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
