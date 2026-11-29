export type TemaId = "light-editorial" | "light-emerald" | "dark-gold" | "dark-indigo";

export type EstiloFonte = "moderno" | "editorial";

export type SegmentoId =
  | "servicos"
  | "consultoria"
  | "marketing"
  | "site"
  | "eventos"
  | "obras"
  | "outro";

export type StatusProposta = "rascunho" | "enviada" | "aceita" | "recusada";

export type TipoCobranca = "unico" | "mensal";

export type Empresa = {
  id: string;
  criado_em: string;
  atualizado_em: string;
  nome: string;
  slug: string;
  segmento: SegmentoId;
  slogan: string;
  documento: string;
  contato: string;
  cidade: string;
  logoUrl: string;
  temaPadrao: TemaId;
  estiloFonte: EstiloFonte;
  corMarca: string;
  validadePadrao: number;
  pagamentoPadrao: string;
  condicoesPadrao: string;
  assinaturaPadrao: string;
  exemplo?: boolean;
};

export type NovaEmpresa = Omit<Empresa, "id" | "criado_em" | "atualizado_em">;

export type Cliente = {
  id: string;
  criado_em: string;
  atualizado_em: string;
  empresaId: string;
  nome: string;
  empresa: string;
  email: string;
  telefone: string;
  documento: string;
  observacoes: string;
};

export type NovoCliente = Omit<Cliente, "id" | "criado_em" | "atualizado_em">;

export type ServicoCatalogo = {
  id: string;
  criado_em: string;
  atualizado_em: string;
  empresaId: string;
  nome: string;
  descricao: string;
  preco: number;
  cobranca: TipoCobranca;
  unidade: string;
  categoria: string;
};

export type NovoServico = Omit<ServicoCatalogo, "id" | "criado_em" | "atualizado_em">;

export type Item = {
  id: string;
  descricao: string;
  qtd: number;
  preco: number;
  cobranca?: TipoCobranca;
  unidade?: string;
};

export type ModeloEmpresa = {
  id: string;
  criado_em: string;
  atualizado_em: string;
  empresaId: string;
  nome: string;
  descricao: string;
  titulo: string;
  apresentacao: string;
  problema: string;
  solucao: string;
  itens: Item[];
  desconto: number;
  prazo: string;
  pagamento: string;
  validade: number;
  condicoes: string;
};

export type NovoModeloEmpresa = Omit<ModeloEmpresa, "id" | "criado_em" | "atualizado_em">;

export type Proposta = {
  id: string;
  criado_em: string;
  atualizado_em: string;
  empresaId: string;
  codigo?: string;
  modelo: string;
  tema: TemaId;
  estiloFonte?: EstiloFonte;
  corMarca?: string;
  status?: StatusProposta;
  titulo: string;
  empresaNome: string;
  empresaSlogan?: string;
  empresaDocumento?: string;
  empresaCidade?: string;
  empresaLogo?: string;
  empresaContato: string;
  assinaturaNome?: string;
  clienteNome: string;
  clienteEmpresa: string;
  clienteTelefone: string;
  apresentacao: string;
  problema: string;
  solucao: string;
  itens: Item[];
  desconto: number;
  prazo: string;
  pagamento: string;
  validade: number;
  emitida_em?: string;
  condicoes: string;
  exemplo?: boolean;
  publicToken?: string;
  publicoAtivo?: boolean;
  visualizacoes?: number;
  ultimaVisualizacaoEm?: string | null;
  aceitaEm?: string | null;
  aceiteNome?: string;
  aceiteDocumento?: string;
  aceiteEmail?: string;
  aceiteObservacao?: string;
  aceiteHash?: string;
};

export type EventoProposta = {
  id: string;
  propostaId: string;
  tipo: "visualizada" | "aceita" | string;
  descricao: string;
  metadata?: Record<string, any>;
  criado_em: string;
};

export type NovaProposta = Omit<Proposta, "id" | "criado_em" | "atualizado_em">;
