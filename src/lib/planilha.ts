import type {
  Cliente,
  NovoCliente,
  NovoServico,
  ServicoCatalogo,
  TipoCobranca,
  TipoItemCatalogo,
  TipoPessoa,
} from "./tipos";

function baixarArquivoCsv(nomeArquivo: string, conteudo: string) {
  // Prefixo UTF-8 BOM garante abertura perfeita no Excel em português
  const blob = new Blob(["\uFEFF" + conteudo], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escaparCelula(valor: string | number | undefined): string {
  const s = String(valor ?? "").replace(/\r?\n/g, " ").trim();
  if (s.includes(";") || s.includes('"') || s.includes(",")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function dividirLinhaCsv(linha: string, sep: ";" | ","): string[] {
  const resultado: string[] = [];
  let atual = "";
  let emAspas = false;
  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i];
    if (ch === '"') {
      if (emAspas && linha[i + 1] === '"') {
        atual += '"';
        i++;
      } else {
        emAspas = !emAspas;
      }
    } else if (ch === sep && !emAspas) {
      resultado.push(atual.trim());
      atual = "";
    } else {
      atual += ch;
    }
  }
  resultado.push(atual.trim());
  return resultado;
}

function normalizarCaixaAlta(texto: string): string {
  const t = texto.trim();
  if (t.length > 4 && t === t.toUpperCase() && /[A-ZÀ-Ú]/.test(t)) {
    return t
      .toLowerCase()
      .replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase());
  }
  return t;
}

function parsearValorBrl(bruto: string): number {
  const limpo = bruto.replace(/R\$|\s/gi, "").trim();
  if (!limpo) return 0;
  const normalizado = limpo.includes(",")
    ? limpo.replace(/\./g, "").replace(",", ".")
    : limpo;
  const n = Number(normalizado);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function baixarModeloCatalogoCsv() {
  const linhas = [
    "Nome;Descricao;Valor;Tipo;Unidade;Cobranca;Categoria",
    "Consultoria Estratégica;Diagnóstico e plano trimestral;3.200,00;Serviço;projeto;Único;Consultoria",
    "Gestão Mensal de Mídia;Acompanhamento contínuo de campanhas;1.450,00;Assinatura;mês;Mensal;Recorrência",
    "Licença Módulo Analytics;Acesso anual ao painel executivo;890,00;Licença;licença;Único;Software",
    "Kit Boas-vindas Corporativo;Material físico personalizado;320,00;Produto;unidade;Único;Produtos",
  ].join("\n");
  baixarArquivoCsv("modelo-catalogo-propostaflow.csv", linhas);
}

export function exportarCatalogoCsv(servicos: ServicoCatalogo[], nomeEmpresa: string) {
  const cabecalho = "Nome;Descricao;Valor;Tipo;Unidade;Cobranca;Categoria";
  const linhas = servicos.map((s) =>
    [
      escaparCelula(s.nome),
      escaparCelula(s.descricao),
      escaparCelula(s.preco.toFixed(2).replace(".", ",")),
      escaparCelula(s.tipoItem ?? "servico"),
      escaparCelula(s.unidade),
      escaparCelula(s.cobranca === "mensal" ? "Mensal" : "Único"),
      escaparCelula(s.categoria),
    ].join(";"),
  );
  baixarArquivoCsv(`catalogo-${nomeEmpresa.toLowerCase().replace(/\s+/g, "-")}.csv`, [cabecalho, ...linhas].join("\n"));
}

export function parsearCatalogoCsv(texto: string, empresaId: string): NovoServico[] {
  const linhas = texto
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (linhas.length < 2) return [];

  const sep: ";" | "," = linhas[0].includes(";") ? ";" : ",";
  const cab = dividirLinhaCsv(linhas[0], sep).map((c) =>
    c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
  );

  const idxNome = Math.max(0, cab.findIndex((c) => c.includes("nome") || c.includes("item")));
  const idxDesc = cab.findIndex((c) => c.includes("desc"));
  const idxValor = cab.findIndex((c) => c.includes("valor") || c.includes("preco"));
  const idxTipo = cab.findIndex((c) => c.includes("tipo"));
  const idxUnid = cab.findIndex((c) => c.includes("unid"));
  const idxCob = cab.findIndex((c) => c.includes("cobran") || c.includes("recorr"));
  const idxCat = cab.findIndex((c) => c.includes("categ"));

  const saida: NovoServico[] = [];
  for (let i = 1; i < Math.min(linhas.length, 2001); i++) {
    const cols = dividirLinhaCsv(linhas[i], sep);
    const nome = normalizarCaixaAlta(cols[idxNome] || "");
    if (!nome) continue;

    const tipoBruto = (idxTipo >= 0 ? cols[idxTipo] : "").toLowerCase();
    let tipoItem: TipoItemCatalogo = "servico";
    if (tipoBruto.includes("prod")) tipoItem = "produto";
    else if (tipoBruto.includes("assin")) tipoItem = "assinatura";
    else if (tipoBruto.includes("licen")) tipoItem = "licenca";

    const cobBruto = (idxCob >= 0 ? cols[idxCob] : "").toLowerCase();
    const cobranca: TipoCobranca =
      cobBruto.includes("mensal") || cobBruto.includes("recorr") || tipoItem === "assinatura"
        ? "mensal"
        : "unico";

    saida.push({
      empresaId,
      nome,
      descricao: idxDesc >= 0 ? cols[idxDesc] || "" : "",
      preco: idxValor >= 0 ? parsearValorBrl(cols[idxValor] || "0") : 0,
      tipoItem,
      unidade: idxUnid >= 0 && cols[idxUnid] ? cols[idxUnid] : cobranca === "mensal" ? "mês" : "un",
      cobranca,
      categoria: idxCat >= 0 ? cols[idxCat] || "" : "",
      imagemUrl: "",
    });
  }
  return saida;
}

export function baixarModeloClientesCsv() {
  const linhas = [
    "Tipo;Nome;Empresa;Email;Telefone;Documento;Observacoes",
    "PJ;Fernanda Alencar;Grupo Alvorada Ltda;fernanda@grupoalvorada.com.br;11987654321;33.120.440/0001-88;Cliente corporativo",
    "PF;Roberto Campos;;roberto.campos@email.com.br;21998887766;123.456.789-00;Consultoria individual",
  ].join("\n");
  baixarArquivoCsv("modelo-clientes-propostaflow.csv", linhas);
}

export function exportarClientesCsv(clientes: Cliente[], nomeEmpresa: string) {
  const cabecalho = "Tipo;Nome;Empresa;Email;Telefone;Documento;Observacoes";
  const linhas = clientes.map((c) =>
    [
      escaparCelula((c.tipoPessoa ?? "pj").toUpperCase()),
      escaparCelula(c.nome),
      escaparCelula(c.empresa),
      escaparCelula(c.email),
      escaparCelula(c.telefone),
      escaparCelula(c.documento),
      escaparCelula(c.observacoes),
    ].join(";"),
  );
  baixarArquivoCsv(`clientes-${nomeEmpresa.toLowerCase().replace(/\s+/g, "-")}.csv`, [cabecalho, ...linhas].join("\n"));
}

export function parsearClientesCsv(
  texto: string,
  empresaId: string,
  existentes: Cliente[],
): { novos: NovoCliente[]; duplicados: number } {
  const linhas = texto
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (linhas.length < 2) return { novos: [], duplicados: 0 };

  const sep: ";" | "," = linhas[0].includes(";") ? ";" : ",";
  const cab = dividirLinhaCsv(linhas[0], sep).map((c) =>
    c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
  );

  const idxTipo = cab.findIndex((c) => c.includes("tipo"));
  const idxNome = cab.findIndex((c) => c.includes("nome") || c.includes("contato"));
  const idxEmp = cab.findIndex((c) => c.includes("empresa") || c.includes("razao"));
  const idxEmail = cab.findIndex((c) => c.includes("mail"));
  const idxTel = cab.findIndex((c) => c.includes("tel") || c.includes("whats") || c.includes("cel"));
  const idxDoc = cab.findIndex((c) => c.includes("doc") || c.includes("cpf") || c.includes("cnpj"));
  const idxObs = cab.findIndex((c) => c.includes("obs") || c.includes("nota"));

  const chavesExistentes = new Set(
    existentes.flatMap((c) => {
      const k: string[] = [c.nome.trim().toLowerCase()];
      if (c.email.trim()) k.push(c.email.trim().toLowerCase());
      if (c.documento.replace(/\D/g, "")) k.push(c.documento.replace(/\D/g, ""));
      return k;
    }),
  );

  const novos: NovoCliente[] = [];
  let duplicados = 0;

  for (let i = 1; i < Math.min(linhas.length, 2001); i++) {
    const cols = dividirLinhaCsv(linhas[i], sep);
    const nome = normalizarCaixaAlta(
      (idxNome >= 0 ? cols[idxNome] : "") || (idxEmp >= 0 ? cols[idxEmp] : ""),
    );
    if (!nome) continue;

    const email = idxEmail >= 0 ? (cols[idxEmail] || "").trim() : "";
    const documento = idxDoc >= 0 ? (cols[idxDoc] || "").trim() : "";
    const docDigitos = documento.replace(/\D/g, "");

    if (
      chavesExistentes.has(nome.toLowerCase()) ||
      (email && chavesExistentes.has(email.toLowerCase())) ||
      (docDigitos && chavesExistentes.has(docDigitos))
    ) {
      duplicados++;
      continue;
    }

    chavesExistentes.add(nome.toLowerCase());
    if (email) chavesExistentes.add(email.toLowerCase());
    if (docDigitos) chavesExistentes.add(docDigitos);

    const tipoTxt = (idxTipo >= 0 ? cols[idxTipo] : "").toLowerCase();
    const tipoPessoa: TipoPessoa =
      tipoTxt.includes("pf") || tipoTxt.includes("fisic") || docDigitos.length === 11 ? "pf" : "pj";

    novos.push({
      empresaId,
      tipoPessoa,
      nome,
      empresa: idxEmp >= 0 ? normalizarCaixaAlta(cols[idxEmp] || "") : "",
      email,
      telefone: idxTel >= 0 ? (cols[idxTel] || "").trim() : "",
      documento,
      observacoes: idxObs >= 0 ? (cols[idxObs] || "").trim() : "",
    });
  }

  return { novos, duplicados };
}
