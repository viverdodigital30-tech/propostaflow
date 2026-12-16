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

export type StatusProposta =
  | "rascunho"
  | "enviada"
  | "visualizada"
  | "negociando"
  | "aceita"
  | "recusada";

export type TipoCobranca = "unico" | "mensal";

export type TipoItemCatalogo = "servico" | "produto" | "assinatura" | "licenca";

export type TipoPessoa = "pf" | "pj";

export type StatusAprovacaoInterna = "dispensada" | "pendente" | "aprovada" | "rejeitada";

export type ArtigoMarca = "feminino" | "masculino" | "sem";

export type RedesSociaisEmpresa = {
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  whatsapp?: string;
};

export type EstiloCardMarca = {
  raio?: "reto" | "medio" | "amplo";
  borda?: "nenhuma" | "suave" | "marcada";
  sombra?: "nenhuma" | "sutil" | "destaque";
};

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
  artigoMarca?: ArtigoMarca;
  emailComercial?: string;
  telefoneComercial?: string;
  siteUrl?: string;
  cep?: string;
  endereco?: string;
  redesSociais?: RedesSociaisEmpresa;
  rodapeTexto?: string;
  ocultarSelo?: boolean;
  dominioCustomizado?: string;
  estiloCard?: EstiloCardMarca;
  exemplo?: boolean;
};

export type NovaEmpresa = Omit<Empresa, "id" | "criado_em" | "atualizado_em">;

export type Cliente = {
  id: string;
  criado_em: string;
  atualizado_em: string;
  empresaId: string;
  tipoPessoa?: TipoPessoa;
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
  tipoItem?: TipoItemCatalogo;
  nome: string;
  descricao: string;
  preco: number;
  cobranca: TipoCobranca;
  unidade: string;
  categoria: string;
  imagemUrl?: string;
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
  empresaSiteUrl?: string;
  empresaEndereco?: string;
  empresaArtigoMarca?: ArtigoMarca;
  empresaEstiloCard?: EstiloCardMarca;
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
  aprovacaoInterna?: StatusAprovacaoInterna;
  aprovacaoNota?: string;
  aprovadaInternamenteEm?: string | null;
  ocultarSelo?: boolean;
  rodapeTexto?: string;
};

export type PapelMembro = "admin" | "gestor" | "vendedor" | "leitor";
export type StatusMembro = "ativo" | "pendente" | "suspenso";

export type MembroEquipe = {
  id: string;
  criado_em: string;
  atualizado_em?: string;
  empresaId: string;
  nome: string;
  email: string;
  papel: PapelMembro;
  status: StatusMembro;
};

export type NovoMembroEquipe = Omit<MembroEquipe, "id" | "criado_em" | "atualizado_em">;

export type PreferenciaCanalNotificacao = {
  plataforma: boolean;
  email: boolean;
  whatsapp?: boolean;
};

export type PerfilConta = {
  id: string;
  criado_em: string;
  atualizado_em?: string;
  nomeExibicao: string;
  telefone: string;
  dataNascimento: string;
  avatarUrl: string;
  ocultarBotaoFlutuante: boolean;
  receberNovidadesEmail: boolean;
  resumoSemanalEmail: boolean;
  preferenciasNotificacao: Record<string, PreferenciaCanalNotificacao>;
  codigoResgatado: string;
};

export type NovoPerfilConta = Omit<PerfilConta, "id" | "criado_em" | "atualizado_em">;

export type LogAtividade = {
  id: string;
  criado_em: string;
  atualizado_em?: string;
  empresaId: string;
  acao: "criou" | "editou" | "enviou" | "aprovou" | "excluiu" | "importou";
  entidade: "proposta" | "cliente" | "catalogo" | "modelo" | "empresa" | "ia";
  itemNome: string;
  detalhes: string;
};

export type NovoLogAtividade = Omit<LogAtividade, "id" | "criado_em" | "atualizado_em">;

export type EventoProposta = {
  id: string;
  propostaId: string;
  tipo: "visualizada" | "aceita" | string;
  descricao: string;
  metadata?: Record<string, any>;
  criado_em: string;
};

export type PlanoConta = "gratis" | "starter" | "pro" | "enterprise";
export type CicloAssinatura = "mensal" | "anual";
export type StatusAssinatura = "trial" | "pendente" | "ativa" | "atrasada" | "cancelada";
export type FormaPagamentoSyncPay = "PIX" | "RECORRENTE";

export type AssinaturaConta = {
  id?: string;
  provedor?: string;
  plano: PlanoConta;
  ciclo: CicloAssinatura;
  status: StatusAssinatura;
  cpfCnpj: string;
  telefone?: string;
  syncpayIdentifier?: string;
  syncpayPlanToken?: string;
  syncpaySubscriptionToken?: string;
  syncpayPixCode?: string;
  syncpayPixQr?: string;
  ultimaFaturaUrl?: string;
  valor: number;
  proximoVencimento?: string | null;
  ultimoPagamentoEm?: string | null;
  diasRestantesTrial?: number;
};

export type NovaProposta = Omit<Proposta, "id" | "criado_em" | "atualizado_em">;
