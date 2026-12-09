import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, FileDown, Loader2, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import type { Proposta } from "../lib/tipos";
import { buscarPropostaPublica, registrarAceitePublico } from "../lib/propostaPublica";
import { dispararNotificacaoProposta } from "../lib/assinatura";
import { varsDoTema } from "../lib/temas";
import { datasProposta, formatarResumoValor } from "../lib/util";
import { AvatarEmpresa } from "../components/AvatarEmpresa";
import { EstilosImpressao } from "../components/EstilosImpressao";
import { Preview } from "../components/Preview";

type Props = {
  token: string;
};

export function PropostaPublica({ token }: Props) {
  const [proposta, setProposta] = useState<Proposta | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState("");

  const [nome, setNome] = useState("");
  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [observacao, setObservacao] = useState("");
  const [concordo, setConcordo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroAceite, setErroAceite] = useState("");

  const carregou = useRef(false);
  const secaoAceiteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (carregou.current) return;
    carregou.current = true;
    (async () => {
      try {
        const dados = await buscarPropostaPublica(token);
        if (!dados) {
          setErroCarga("Esta proposta não foi encontrada ou o link público foi desativado.");
        } else {
          setProposta(dados);
          setNome(dados.clienteNome || "");
          document.title = `${dados.titulo || "Proposta"} | ${dados.empresaNome || "PropostaFlow"}`;
          if (dados.status !== "aceita") {
            void dispararNotificacaoProposta({ evento: "visualizada", token });
          }
        }
      } catch {
        setErroCarga("Não foi possível carregar esta proposta agora. Tente novamente em instantes.");
      } finally {
        setCarregando(false);
      }
    })();
  }, [token]);

  const confirmarAceite = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!proposta) return;
    setErroAceite("");

    if (nome.trim().length < 2) {
      setErroAceite("Informe seu nome completo para registrar o aceite.");
      return;
    }
    if (!concordo) {
      setErroAceite("Marque a confirmação de concordância para concluir o aceite.");
      return;
    }

    try {
      setEnviando(true);
      const recibo = await registrarAceitePublico(token, {
        nome: nome.trim(),
        documento: documento.trim(),
        email: email.trim(),
        observacao: observacao.trim(),
      });
      void dispararNotificacaoProposta({ evento: "aceita", token });
      setProposta((antiga) =>
        antiga
          ? {
              ...antiga,
              status: recibo.status,
              aceitaEm: recibo.aceitaEm,
              aceiteNome: recibo.aceiteNome,
              aceiteDocumento: recibo.aceiteDocumento,
              aceiteEmail: recibo.aceiteEmail,
              aceiteObservacao: recibo.aceiteObservacao,
              aceiteHash: recibo.aceiteHash,
            }
          : antiga,
      );
    } catch (e: any) {
      setErroAceite(e?.message || "Não foi possível registrar o aceite agora.");
    } finally {
      setEnviando(false);
    }
  };

  if (carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f5f7] text-sm text-[#63666f]">
        <span className="inline-flex items-center gap-2">
          <Loader2 size={16} className="animate-spin" /> Carregando proposta...
        </span>
      </main>
    );
  }

  if (erroCarga || !proposta) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f5f7] p-6 text-[#09090b]">
        <div className="w-full max-w-md rounded-xl border border-black/10 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-semibold">Link indisponível</h1>
          <p className="mt-2 text-sm text-[#63666f]">
            {erroCarga || "Esta proposta não está disponível para visualização pública."}
          </p>
        </div>
      </main>
    );
  }

  const aceita = proposta.status === "aceita" && Boolean(proposta.aceitaEm);
  const recusada = proposta.status === "recusada";
  const datas = datasProposta(proposta);

  return (
    <div
      style={varsDoTema(proposta.tema, proposta.corMarca)}
      className="min-h-screen bg-[var(--canvas-bg)] text-[var(--ink)]"
    >
      <EstilosImpressao />

      <header className="sticky top-0 z-20 border-b border-[var(--border-soft)] bg-[var(--paper)]/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <AvatarEmpresa
              empresa={{
                nome: proposta.empresaNome || "Empresa",
                logoUrl: proposta.empresaLogo || "",
                corMarca: proposta.corMarca || "#1d4ed8",
              }}
              tamanho="sm"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-[var(--ink)]">
                {proposta.empresaNome || "Proposta comercial"}
              </p>
              <p className="truncate text-xs text-[var(--ink-dim)] tabular-nums">
                {proposta.codigo ? `${proposta.codigo} · ` : ""}
                {formatarResumoValor(proposta)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs font-medium text-[var(--ink)] transition-colors duration-150 hover:border-[var(--border-strong)]"
            >
              <FileDown size={14} />
              <span className="hidden sm:inline">Baixar PDF</span>
            </button>

            {aceita ? (
              <span className="inline-flex h-9 items-center gap-1.5 rounded-md bg-emerald-600/15 px-3 text-xs font-semibold text-emerald-700">
                <CheckCircle2 size={14} /> Proposta aceita
              </span>
            ) : !recusada ? (
              <button
                type="button"
                onClick={() =>
                  secaoAceiteRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
              >
                <Check size={14} />
                <span>Aceitar proposta</span>
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main className="studio-canvas px-4 py-6 sm:px-6 sm:py-10 print:bg-white print:p-0">
        <div className="mx-auto max-w-[794px] space-y-6">
          <Preview p={proposta} />

          <div
            ref={secaoAceiteRef}
            className="rounded-lg border border-[var(--border-soft)] bg-[var(--paper)] p-6 shadow-sm sm:p-8 print:hidden"
          >
            {aceita ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-emerald-600" />
                  <div>
                    <h2 className="text-base font-semibold text-[var(--ink)]">
                      Aceite digital registrado
                    </h2>
                    <p className="mt-1 text-sm text-[var(--ink-dim)]">
                      Esta proposta foi aprovada formalmente e o emissor já foi atualizado.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4 text-xs sm:grid-cols-2 tabular-nums">
                  <div>
                    <p className="text-[var(--ink-dim)]">Aprovado por</p>
                    <p className="mt-0.5 font-semibold text-[var(--ink)]">
                      {proposta.aceiteNome || proposta.clienteNome}
                    </p>
                  </div>
                  <div>
                    <p className="text-[var(--ink-dim)]">Data e horário</p>
                    <p className="mt-0.5 font-semibold text-[var(--ink)]">
                      {proposta.aceitaEm
                        ? format(new Date(proposta.aceitaEm), "dd/MM/yyyy 'às' HH:mm")
                        : "Registrado"}
                    </p>
                  </div>
                  {proposta.aceiteDocumento && (
                    <div>
                      <p className="text-[var(--ink-dim)]">CPF / CNPJ</p>
                      <p className="mt-0.5 font-medium text-[var(--ink)]">
                        {proposta.aceiteDocumento}
                      </p>
                    </div>
                  )}
                  {proposta.aceiteEmail && (
                    <div>
                      <p className="text-[var(--ink-dim)]">E-mail</p>
                      <p className="mt-0.5 font-medium text-[var(--ink)]">{proposta.aceiteEmail}</p>
                    </div>
                  )}
                  {proposta.aceiteObservacao && (
                    <div className="sm:col-span-2">
                      <p className="text-[var(--ink-dim)]">Observações do cliente</p>
                      <p className="mt-0.5 text-[var(--ink)]">{proposta.aceiteObservacao}</p>
                    </div>
                  )}
                  {proposta.aceiteHash && (
                    <div className="border-t border-[var(--border-soft)] pt-3 sm:col-span-2">
                      <p className="text-[var(--ink-dim)]">Hash criptográfico SHA-256 do documento</p>
                      <p className="mt-0.5 break-all text-[11px] font-medium text-[var(--ink)]">
                        {proposta.aceiteHash}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--ink-dim)]">
                        Registro eletrônico de integridade conforme MP 2.200-2/2001 (§2º) e Lei 14.063/2020.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : recusada ? (
              <div className="text-center">
                <h2 className="text-base font-semibold text-[var(--ink)]">Proposta encerrada</h2>
                <p className="mt-1 text-sm text-[var(--ink-dim)]">
                  Esta proposta foi marcada como recusada e não está mais aberta para aceite.
                </p>
              </div>
            ) : (
              <form onSubmit={confirmarAceite} className="space-y-5">
                <div className="flex flex-col gap-1 border-b border-[var(--border-soft)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-[var(--ink)]">
                      Aprovar e formalizar proposta
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                      Preencha seus dados abaixo para registrar o aceite formal junto a{" "}
                      {proposta.empresaNome || "a empresa"}.
                    </p>
                  </div>
                  <span className="text-xs text-[var(--ink-dim)] tabular-nums">
                    Validade: até {datas.vence}
                  </span>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block space-y-1.5 sm:col-span-2">
                    <span className="text-xs font-medium text-[var(--ink-dim)]">
                      Nome completo do responsável
                    </span>
                    <input
                      type="text"
                      required
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Seu nome completo"
                      className="h-10 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ink-dim)]">
                      CPF ou CNPJ (opcional)
                    </span>
                    <input
                      type="text"
                      value={documento}
                      onChange={(e) => setDocumento(e.target.value)}
                      placeholder="000.000.000-00"
                      className="h-10 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[var(--ink-dim)]">
                      E-mail corporativo (opcional)
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@empresa.com.br"
                      className="h-10 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1.5 sm:col-span-2">
                    <span className="text-xs font-medium text-[var(--ink-dim)]">
                      Observações ou dados para início (opcional)
                    </span>
                    <textarea
                      rows={2}
                      value={observacao}
                      onChange={(e) => setObservacao(e.target.value)}
                      placeholder="Ex.: Melhor data para kickoff ou observações de faturamento"
                      className="w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[var(--ink-dim)]">
                  <input
                    type="checkbox"
                    checked={concordo}
                    onChange={(e) => setConcordo(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                  />
                  <span>
                    Declaro que li e concordo com o escopo, valores ({formatarResumoValor(proposta)}),
                    prazo e condições comerciais desta proposta.
                  </span>
                </label>

                {erroAceite && <p className="text-xs font-medium text-red-500">{erroAceite}</p>}

                <div className="flex flex-col gap-3 border-t border-[var(--border-soft)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-dim)]">
                    <ShieldCheck size={14} style={{ color: "var(--accent-text)" }} />
                    Registro com data e horário de aprovação
                  </span>
                  <button
                    type="submit"
                    disabled={enviando}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
                  >
                    {enviando ? (
                      <>
                        <Loader2 size={15} className="animate-spin" /> Registrando aceite...
                      </>
                    ) : (
                      <>
                        <Check size={16} /> Confirmar aceite da proposta
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
