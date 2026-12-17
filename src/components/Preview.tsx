import type { Empresa, Proposta } from "../lib/tipos";
import { varsDoTema } from "../lib/temas";
import { LogoPropostaFlow } from "./LogoPropostaFlow";
import {
  brl,
  datasProposta,
  formatarResumoValor,
  resumoFinanceiro,
  subtotal,
  totalFinal,
  valorDesconto,
} from "../lib/util";

function BlocoEditorial({
  titulo,
  texto,
  secao,
}: {
  titulo: string;
  texto: string;
  secao?: string;
}) {
  if (!texto.trim()) return null;
  return (
    <section
      data-secao={secao}
      className="grid gap-2 border-t pt-6 sm:grid-cols-[148px_minmax(0,1fr)] sm:gap-8"
      style={{ breakInside: "avoid", borderColor: "var(--border-soft)" }}
    >
      <h2 className="text-xs font-semibold leading-relaxed" style={{ color: "var(--accent-text)" }}>
        {titulo}
      </h2>
      <p className="whitespace-pre-line text-[13.5px] leading-[1.68]">{texto}</p>
    </section>
  );
}

export function Preview({
  p,
  empresa,
  assinaturaImagem,
}: {
  p: Proposta;
  empresa?: Empresa;
  assinaturaImagem?: string;
}) {
  const desc = valorDesconto(p);
  const fin = resumoFinanceiro(p);
  const datas = datasProposta(p);
  const editorial = p.estiloFonte === "editorial";
  const siteUrl = (empresa?.siteUrl ?? p.empresaSiteUrl ?? "").trim();
  const endereco = (empresa?.endereco ?? p.empresaEndereco ?? "").trim();
  const estilo = empresa?.estiloCard ?? p.empresaEstiloCard ?? {};
  const raio = estilo.raio === "reto" ? "4px" : estilo.raio === "amplo" ? "16px" : "8px";
  const bordaCard =
    estilo.borda === "nenhuma"
      ? "1px solid transparent"
      : estilo.borda === "marcada"
        ? "1px solid var(--border-strong)"
        : "1px solid var(--border-soft)";
  const sombraCard =
    estilo.sombra === "destaque"
      ? "0 8px 24px -10px rgba(0,0,0,0.28)"
      : estilo.sombra === "nenhuma"
        ? "none"
        : "0 1px 3px rgba(0,0,0,0.08)";
  const rodapeEmpresa = [p.empresaDocumento, endereco, p.empresaCidade, p.empresaContato, siteUrl]
    .map((x) => x?.trim())
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="a4-fora min-w-0 w-full">
      <div
        id="a4-print"
        className="a4-papel mx-auto w-full max-w-[794px] break-words rounded-sm border print:overflow-visible print:rounded-none print:border-0 print:shadow-none"
        style={{
          ...varsDoTema(p.tema, p.corMarca),
          background: "var(--paper)",
          color: "var(--ink)",
          borderColor: "var(--border-soft)",
          boxShadow: "0 18px 48px -18px rgba(0, 0, 0, 0.22)",
        }}
      >
        <div className="h-1.5 w-full print:h-1.5" style={{ backgroundColor: "var(--accent)" }} />

        <div className="p-6 sm:p-10 lg:p-14">
          <header className="pb-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3.5">
                {p.empresaLogo && (
                  <img
                    src={p.empresaLogo}
                    alt={`Logo de ${p.empresaNome || "empresa"}`}
                    className="h-11 max-w-[140px] shrink-0 object-contain"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold tracking-tight" style={{ color: "var(--ink)" }}>
                    {p.empresaNome || "Sua empresa"}
                  </p>
                  {p.empresaSlogan && (
                    <p className="mt-0.5 text-xs" style={{ color: "var(--ink-dim)" }}>
                      {p.empresaSlogan}
                    </p>
                  )}
                </div>
              </div>

              <div className="text-left text-xs sm:text-right tabular-nums" style={{ color: "var(--ink-dim)" }}>
                {p.codigo && (
                  <p className="font-medium" style={{ color: "var(--ink)" }}>
                    {p.codigo}
                  </p>
                )}
                <p>Emitida em {datas.emitida}</p>
              </div>
            </div>

            <h1
              className={`mt-9 text-3xl leading-[1.12] tracking-tight sm:text-[38px] ${
                editorial ? "font-editorial font-medium" : "font-semibold"
              }`}
            >
              {p.titulo || "Título da proposta"}
            </h1>

            <div
              className="mt-7 grid grid-cols-2 gap-4 border-y py-4 sm:grid-cols-4"
              style={{ borderColor: "var(--border-soft)" }}
            >
              <div>
                <p className="text-[11px]" style={{ color: "var(--ink-dim)" }}>
                  Preparada para
                </p>
                <p className="mt-0.5 text-xs font-medium">{p.clienteNome || "Nome do cliente"}</p>
              </div>
              <div>
                <p className="text-[11px]" style={{ color: "var(--ink-dim)" }}>
                  Empresa
                </p>
                <p className="mt-0.5 text-xs font-medium">{p.clienteEmpresa || "A definir"}</p>
              </div>
              <div>
                <p className="text-[11px]" style={{ color: "var(--ink-dim)" }}>
                  Validade
                </p>
                <p className="mt-0.5 text-xs font-medium tabular-nums">Até {datas.vence}</p>
              </div>
              <div>
                <p className="text-[11px]" style={{ color: "var(--ink-dim)" }}>
                  Investimento
                </p>
                <p className="mt-0.5 text-xs font-semibold tabular-nums" style={{ color: "var(--accent-text)" }}>
                  {formatarResumoValor(p)}
                </p>
              </div>
            </div>
          </header>

          <div className="space-y-7">
            <BlocoEditorial titulo="Apresentação" texto={p.apresentacao} secao="apresentacao" />
            <BlocoEditorial titulo="Contexto e desafio" texto={p.problema} secao="diagnostico" />
            <BlocoEditorial titulo="Solução proposta" texto={p.solucao} secao="diagnostico" />

            <section
              data-secao="investimento"
              className="border-t pt-6"
              style={{ breakInside: "avoid", borderColor: "var(--border-soft)" }}
            >
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h2 className="text-xs font-semibold" style={{ color: "var(--accent-text)" }}>
                  Detalhamento do investimento
                </h2>
                <span className="text-xs tabular-nums" style={{ color: "var(--ink-dim)" }}>
                  {p.itens.length} {p.itens.length === 1 ? "item" : "itens"}
                </span>
              </div>

              <div
                className="overflow-x-auto border print:overflow-visible"
                style={{ borderColor: "var(--border-soft)", borderRadius: raio, border: bordaCard, boxShadow: sombraCard }}
              >
                <table className="w-full text-xs sm:text-[13px] tabular-nums">
                  <thead>
                    <tr
                      className="text-left text-xs"
                      style={{
                        backgroundColor: "var(--paper-2)",
                        color: "var(--ink-dim)",
                        borderBottom: "1px solid var(--border-soft)",
                      }}
                    >
                      <th className="px-3.5 py-2.5 font-medium">Descrição</th>
                      <th className="px-3 py-2.5 text-center font-medium sm:w-14">Qtd</th>
                      <th className="px-3 py-2.5 text-right font-medium sm:w-28">Unitário</th>
                      <th className="px-3.5 py-2.5 text-right font-medium sm:w-32">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.itens.map((i) => {
                      const mensal = i.cobranca === "mensal";
                      return (
                        <tr key={i.id} style={{ borderBottom: "1px solid var(--border-soft)" }}>
                          <td className="px-3.5 py-3">
                            <span>{i.descricao || "-"}</span>
                            {fin.temMensal && (
                              <span
                                className="ml-2 text-[11px]"
                                style={{ color: "var(--ink-dim)" }}
                              >
                                ({mensal ? "Mensal" : "Único"})
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-3 text-center" style={{ color: "var(--ink-dim)" }}>
                            {i.qtd}
                          </td>
                          <td className="px-3 py-3 text-right" style={{ color: "var(--ink-dim)" }}>
                            {brl(i.preco)}
                            {mensal ? "/mês" : ""}
                          </td>
                          <td className="px-3.5 py-3 text-right font-medium">
                            {brl(i.qtd * i.preco)}
                            {mensal ? "/mês" : ""}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex justify-end">
                <div
                  className="w-full max-w-xs space-y-1.5 p-4 text-xs tabular-nums"
                  style={{ backgroundColor: "var(--paper-2)", borderRadius: raio, border: bordaCard, boxShadow: sombraCard }}
                >
                  {desc > 0 && (
                    <>
                      <div className="flex justify-between" style={{ color: "var(--ink-dim)" }}>
                        <span>Subtotal bruto</span>
                        <span>{brl(subtotal(p.itens))}</span>
                      </div>
                      <div className="flex justify-between" style={{ color: "var(--ink-dim)" }}>
                        <span>Desconto ({p.desconto}%)</span>
                        <span>-{brl(desc)}</span>
                      </div>
                    </>
                  )}

                  {fin.temUnico && fin.temMensal ? (
                    <div
                      className={`space-y-1.5 ${desc > 0 ? "border-t pt-2" : ""}`}
                      style={desc > 0 ? { borderColor: "var(--border-soft)" } : undefined}
                    >
                      <div className="flex items-baseline justify-between">
                        <span className="font-medium">Investimento único</span>
                        <span className="text-base font-semibold" style={{ color: "var(--accent-text)" }}>
                          {brl(fin.unicoFinal)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="font-medium">Mensalidade recorrente</span>
                        <span className="text-base font-semibold" style={{ color: "var(--accent-text)" }}>
                          {brl(fin.mensalFinal)}/mês
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`flex items-baseline justify-between ${desc > 0 ? "border-t pt-2" : ""}`}
                      style={desc > 0 ? { borderColor: "var(--border-soft)" } : undefined}
                    >
                      <span className="font-medium">
                        {fin.temMensal ? "Investimento mensal" : "Investimento total"}
                      </span>
                      <span className="text-lg font-semibold" style={{ color: "var(--accent-text)" }}>
                        {brl(totalFinal(p))}
                        {fin.temMensal ? "/mês" : ""}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {(p.prazo.trim() || p.pagamento.trim()) && (
              <section
                data-secao="condicoes"
                className="grid gap-6 border-t pt-6 sm:grid-cols-2"
                style={{ breakInside: "avoid", borderColor: "var(--border-soft)" }}
              >
                {p.prazo.trim() && (
                  <div>
                    <h2 className="text-xs font-semibold" style={{ color: "var(--accent-text)" }}>
                      Prazo de entrega
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed">{p.prazo}</p>
                  </div>
                )}
                {p.pagamento.trim() && (
                  <div>
                    <h2 className="text-xs font-semibold" style={{ color: "var(--accent-text)" }}>
                      Condições de pagamento
                    </h2>
                    <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed">{p.pagamento}</p>
                  </div>
                )}
              </section>
            )}

            <BlocoEditorial titulo="Condições gerais" texto={p.condicoes} secao="condicoes" />

            <section
              className="grid grid-cols-2 gap-8 pt-12 text-xs sm:gap-14"
              style={{ breakInside: "avoid", color: "var(--ink-dim)" }}
            >
              <div>
                <div className="border-t pt-2.5" style={{ borderColor: "var(--border-strong)" }}>
                  <p className="font-medium" style={{ color: "var(--ink)" }}>
                    {p.assinaturaNome || p.empresaNome || "Empresa"}
                  </p>
                  <p className="mt-0.5 text-[11px]">Proponente</p>
                </div>
              </div>
              <div className="flex flex-col justify-end">
                {assinaturaImagem && (
                  <div className="mb-1 flex h-12 items-end">
                    <img
                      src={assinaturaImagem}
                      alt="Rubrica eletrônica do cliente"
                      className="max-h-12 max-w-[210px] object-contain"
                    />
                  </div>
                )}
                <div className="border-t pt-2.5" style={{ borderColor: "var(--border-strong)" }}>
                  <p className="font-medium" style={{ color: "var(--ink)" }}>
                    {p.aceiteNome || p.clienteNome || "Cliente"}
                  </p>
                  <p className="mt-0.5 text-[11px]">
                    {p.clienteEmpresa ? `Aceite · ${p.clienteEmpresa}` : "Aceite do cliente"}
                  </p>
                </div>
              </div>
            </section>

            {p.aceitaEm && (
              <section
                className="rounded-md border px-4 py-3 text-xs tabular-nums"
                style={{
                  breakInside: "avoid",
                  borderColor: "var(--border-soft)",
                  backgroundColor: "var(--paper-2)",
                }}
              >
                <p className="font-semibold" style={{ color: "var(--accent-text)" }}>
                  Aceite digital formalizado
                </p>
                <p className="mt-1" style={{ color: "var(--ink)" }}>
                  Aprovado por <strong>{p.aceiteNome || p.clienteNome}</strong>
                  {p.aceiteDocumento ? ` (${p.aceiteDocumento})` : ""} em{" "}
                  {new Date(p.aceitaEm).toLocaleString("pt-BR")}
                </p>
                {p.aceiteEmail && (
                  <p className="mt-0.5 text-[11px]" style={{ color: "var(--ink-dim)" }}>
                    E-mail: {p.aceiteEmail}
                  </p>
                )}
                {p.aceiteHash && (
                  <p className="mt-1 break-all text-[10px]" style={{ color: "var(--ink-dim)" }}>
                    SHA-256: {p.aceiteHash}
                  </p>
                )}
              </section>
            )}

            {(rodapeEmpresa || p.rodapeTexto?.trim() || !p.ocultarSelo) && (
              <footer
                className="space-y-1 border-t pt-4 text-center text-[11px]"
                style={{ borderColor: "var(--border-soft)", color: "var(--ink-dim)" }}
              >
                {rodapeEmpresa && <p>{rodapeEmpresa}</p>}
                {p.rodapeTexto?.trim() && <p>{p.rodapeTexto.trim()}</p>}
                {!p.ocultarSelo && (
                  <p className="inline-flex items-center justify-center gap-1.5 pt-1.5 text-[10px] opacity-75">
                    <LogoPropostaFlow
                      variante="icone"
                      fundo={p.tema.startsWith("dark-") ? "escuro" : "claro"}
                      className="h-3.5 w-3.5"
                    />
                    <span>Gerado com PropostaFlow</span>
                  </p>
                )}
              </footer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
