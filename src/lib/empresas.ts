import type {
  Empresa,
  NovaEmpresa,
  NovoCliente,
  NovoServico,
  SegmentoId,
  StatusProposta,
} from "./tipos";

export const SEGMENTOS: { id: SegmentoId; nome: string; descricao: string }[] = [
  { id: "servicos", nome: "Prestação de serviços", descricao: "Operação recorrente, manutenção e serviços sob medida." },
  { id: "consultoria", nome: "Consultoria", descricao: "Diagnóstico, estratégia e acompanhamento executivo." },
  { id: "marketing", nome: "Marketing e agência", descricao: "Conteúdo, mídia paga e posicionamento." },
  { id: "site", nome: "Tecnologia e sites", descricao: "Produtos digitais, sites e automação." },
  { id: "eventos", nome: "Eventos", descricao: "Produção corporativa, social e formaturas." },
  { id: "obras", nome: "Arquitetura e obras", descricao: "Projetos, reformas e engenharia." },
  { id: "outro", nome: "Outro segmento", descricao: "Estrutura flexível para qualquer operação." },
];

export const STATUS_PROPOSTA: { id: StatusProposta; nome: string; cor: string }[] = [
  { id: "rascunho", nome: "Rascunho", cor: "#71717a" },
  { id: "enviada", nome: "Enviada", cor: "#2563eb" },
  { id: "visualizada", nome: "Visualizada", cor: "#0ea5e9" },
  { id: "negociando", nome: "Em negociação", cor: "#d97706" },
  { id: "aceita", nome: "Aprovada", cor: "#15803d" },
  { id: "recusada", nome: "Recusada", cor: "#dc2626" },
];

export function infoStatus(status?: StatusProposta) {
  return STATUS_PROPOSTA.find((s) => s.id === status) ?? STATUS_PROPOSTA[0];
}

export function nomeDoSegmento(id: SegmentoId): string {
  return SEGMENTOS.find((s) => s.id === id)?.nome ?? "Serviços";
}

export function gerarSlug(nome: string): string {
  return (
    nome
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "empresa"
  );
}

export function iniciaisDaEmpresa(nome: string): string {
  const partes = nome
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (partes.length === 0) return "EM";
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

export function gerarCodigoProposta(sequencia = 1): string {
  const ano = new Date().getFullYear();
  return `PROP-${ano}-${String(sequencia).padStart(3, "0")}`;
}

export function criarEmpresaBase(dados?: Partial<NovaEmpresa>): NovaEmpresa {
  const nome = dados?.nome?.trim() || "Nova empresa";
  return {
    nome,
    slug: dados?.slug?.trim() ? gerarSlug(dados.slug) : gerarSlug(nome),
    segmento: dados?.segmento ?? "servicos",
    slogan: dados?.slogan ?? "",
    documento: dados?.documento ?? "",
    contato: dados?.contato ?? "",
    cidade: dados?.cidade ?? "",
    logoUrl: dados?.logoUrl ?? "",
    temaPadrao: dados?.temaPadrao ?? "light-editorial",
    estiloFonte: dados?.estiloFonte ?? "moderno",
    corMarca: dados?.corMarca ?? "#1d4ed8",
    validadePadrao: dados?.validadePadrao ?? 15,
    pagamentoPadrao: dados?.pagamentoPadrao ?? "50% na aprovação e 50% na entrega.",
    condicoesPadrao:
      dados?.condicoesPadrao ??
      "Alterações fora do escopo combinado serão orçadas à parte. O prazo começa a contar após a aprovação e o recebimento das informações necessárias.",
    assinaturaPadrao: dados?.assinaturaPadrao ?? nome,
    exemplo: dados?.exemplo ?? false,
  };
}

export function empresasExemplo(): NovaEmpresa[] {
  return [
    criarEmpresaBase({
      nome: "Studio Horizonte",
      segmento: "consultoria",
      slogan: "Consultoria empresarial e reestruturação comercial",
      documento: "CNPJ 28.419.002/0001-54",
      contato: "contato@studiohorizonte.com.br · (11) 98888-7777",
      cidade: "São Paulo, SP",
      temaPadrao: "light-emerald",
      estiloFonte: "editorial",
      corMarca: "#0f766e",
      validadePadrao: 15,
      pagamentoPadrao: "50% na aprovação e 50% na entrega final.",
      assinaturaPadrao: "Diretoria · Studio Horizonte",
      exemplo: true,
    }),
    criarEmpresaBase({
      nome: "Vértice Digital",
      segmento: "site",
      slogan: "Engenharia web, produtos digitais e performance",
      documento: "CNPJ 41.903.715/0001-10",
      contato: "comercial@verticedigital.com.br · (21) 97777-3344",
      cidade: "Rio de Janeiro, RJ",
      temaPadrao: "dark-indigo",
      estiloFonte: "moderno",
      corMarca: "#4f46e5",
      validadePadrao: 20,
      pagamentoPadrao: "40% na aprovação, 30% na homologação e 30% na publicação.",
      assinaturaPadrao: "Vértice Digital",
      exemplo: true,
    }),
  ];
}

export function servicosExemploPara(empresa: Empresa): NovoServico[] {
  if (empresa.segmento === "site") {
    return [
      {
        empresaId: empresa.id,
        nome: "Desenvolvimento de site institucional",
        descricao: "Layout sob medida responsivo, SEO técnico e integração com WhatsApp",
        preco: 4800,
        cobranca: "unico",
        unidade: "projeto",
        categoria: "Desenvolvimento",
      },
      {
        empresaId: empresa.id,
        nome: "Sustentação, hospedagem e monitoramento",
        descricao: "Backups diários, atualizações de segurança e ajustes mensais",
        preco: 490,
        cobranca: "mensal",
        unidade: "mês",
        categoria: "Recorrência",
      },
      {
        empresaId: empresa.id,
        nome: "Landing page de campanha",
        descricao: "Página focada em conversão com rastreamento de eventos",
        preco: 1950,
        cobranca: "unico",
        unidade: "página",
        categoria: "Desenvolvimento",
      },
    ];
  }

  return [
    {
      empresaId: empresa.id,
      nome: "Diagnóstico comercial e operacional",
      descricao: "Mapeamento de funil, processos atuais e plano de correção",
      preco: 3200,
      cobranca: "unico",
      unidade: "projeto",
      categoria: "Diagnóstico",
    },
    {
      empresaId: empresa.id,
      nome: "Acompanhamento executivo mensal",
      descricao: "Reuniões quinzenais de governança e revisão de metas com a diretoria",
      preco: 1850,
      cobranca: "mensal",
      unidade: "mês",
      categoria: "Recorrência",
    },
    {
      empresaId: empresa.id,
      nome: "Treinamento da equipe de vendas",
      descricao: "Workshop prático de abordagem, proposta e fechamento (8h)",
      preco: 2400,
      cobranca: "unico",
      unidade: "turma",
      categoria: "Capacitação",
    },
  ];
}

export function clientesExemploPara(empresa: Empresa): NovoCliente[] {
  if (empresa.segmento === "site") {
    return [
      {
        empresaId: empresa.id,
        nome: "Carlos Mendes",
        empresa: "Clínica Vida Plena",
        email: "carlos@clinicavidaplena.com.br",
        telefone: "21998887766",
        documento: "CNPJ 19.332.104/0001-22",
        observacoes: "Interessado em novo site e agenda online.",
      },
      {
        empresaId: empresa.id,
        nome: "Juliana Pires",
        empresa: "Pires & Associados",
        email: "juliana@piresadv.com.br",
        telefone: "21991112233",
        documento: "",
        observacoes: "Busca presença institucional moderna.",
      },
    ];
  }

  return [
    {
      empresaId: empresa.id,
      nome: "Fernanda Alencar",
      empresa: "Grupo Alvorada",
      email: "fernanda@grupoalvorada.com.br",
      telefone: "11987654321",
      documento: "CNPJ 33.120.440/0001-88",
      observacoes: "Diretora comercial, prioriza previsibilidade trimestral.",
    },
    {
      empresaId: empresa.id,
      nome: "Mariana Souza",
      empresa: "Padaria Pão Quente",
      email: "mariana@paoquente.com.br",
      telefone: "11999990000",
      documento: "",
      observacoes: "Expansão para segunda unidade.",
    },
  ];
}

const CHAVE_EMPRESA_ATIVA = "propostas:empresa_ativa_id";

export function lerEmpresaAtivaId(): string | null {
  try {
    return localStorage.getItem(CHAVE_EMPRESA_ATIVA);
  } catch {
    return null;
  }
}

export function salvarEmpresaAtivaId(id: string | null): void {
  try {
    if (id) localStorage.setItem(CHAVE_EMPRESA_ATIVA, id);
    else localStorage.removeItem(CHAVE_EMPRESA_ATIVA);
  } catch {
    // Ignora falha silenciosa de preferência de sessão
  }
}

export function camposDaEmpresaParaProposta(empresa: Empresa) {
  return {
    empresaId: empresa.id,
    tema: empresa.temaPadrao,
    estiloFonte: empresa.estiloFonte ?? "moderno",
    corMarca: empresa.corMarca,
    empresaNome: empresa.nome,
    empresaSlogan: empresa.slogan,
    empresaDocumento: empresa.documento,
    empresaCidade: empresa.cidade,
    empresaLogo: empresa.logoUrl,
    empresaContato: empresa.contato,
    assinaturaNome: empresa.assinaturaPadrao || empresa.nome,
    ocultarSelo: empresa.ocultarSelo ?? false,
    rodapeTexto: empresa.rodapeTexto ?? "",
  };
}
