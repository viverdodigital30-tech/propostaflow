import type { Cliente, Empresa, ModeloEmpresa, NovaProposta, TipoCobranca } from "./tipos";
import { camposDaEmpresaParaProposta, gerarCodigoProposta } from "./empresas";
import { novoId } from "./util";

export type Modelo = {
  id: string;
  nome: string;
  descricao: string;
  base: Omit<
    NovaProposta,
    | "empresaId"
    | "codigo"
    | "tema"
    | "estiloFonte"
    | "corMarca"
    | "status"
    | "modelo"
    | "empresaNome"
    | "empresaSlogan"
    | "empresaDocumento"
    | "empresaCidade"
    | "empresaLogo"
    | "empresaContato"
    | "assinaturaNome"
    | "clienteNome"
    | "clienteEmpresa"
    | "clienteTelefone"
    | "itens"
  > & {
    itens: [string, number, number, TipoCobranca?][];
  };
};

const comum = {
  desconto: 0,
  validade: 15,
  pagamento: "50% na aprovação e 50% na entrega.",
  condicoes:
    "Alterações fora do escopo combinado serão orçadas à parte. O prazo começa a contar após a aprovação e o recebimento das informações necessárias.",
};

export const MODELOS: Modelo[] = [
  {
    id: "servicos",
    nome: "Prestação de serviços",
    descricao: "Escopo claro para entregas recorrentes ou pontuais.",
    base: {
      ...comum,
      titulo: "Proposta de Prestação de Serviços",
      apresentacao:
        "Somos uma equipe focada em entregar resultado com clareza e pontualidade. Preparamos esta proposta pensando nos objetivos imediatos do seu negócio.",
      problema:
        "Hoje a operação perde tempo e margem com tarefas executadas sem padronização e sem acompanhamento previsível.",
      solucao:
        "Assumimos a execução de ponta a ponta com cronograma definido, relatórios objetivos e um responsável direto pelo atendimento.",
      prazo: "Início em até 5 dias úteis após a aprovação.",
      itens: [
        ["Diagnóstico operacional inicial", 1, 950, "unico"],
        ["Execução mensal do escopo contratado", 1, 1800, "mensal"],
        ["Relatório executivo de resultados", 1, 450, "mensal"],
      ],
    },
  },
  {
    id: "consultoria",
    nome: "Consultoria empresarial",
    descricao: "Diagnóstico, plano de ação e acompanhamento periódico.",
    base: {
      ...comum,
      titulo: "Proposta de Consultoria Estratégica",
      validade: 10,
      apresentacao:
        "Esta proposta detalha o plano de trabalho para estruturar processos, indicadores e metas comerciais da sua operação.",
      problema:
        "A ausência de processos documentados e números confiáveis dificulta decisões rápidas e limita a previsibilidade de receita.",
      solucao:
        "Realizamos um diagnóstico completo, desenhamos o plano de ação com metas trimestrais e acompanhamos a execução em reuniões quinzenais.",
      prazo: "Ciclo de 90 dias, com encontros quinzenais de governança.",
      itens: [
        ["Diagnóstico comercial e operacional", 1, 3200, "unico"],
        ["Plano de ação e estruturação de metas", 1, 2400, "unico"],
        ["Acompanhamento executivo quinzenal", 1, 1850, "mensal"],
      ],
    },
  },
  {
    id: "marketing",
    nome: "Marketing digital",
    descricao: "Gestão de conteúdo, tráfego pago e geração de demanda.",
    base: {
      ...comum,
      titulo: "Proposta de Marketing Digital",
      pagamento: "Setup na aprovação e mensalidade todo dia 5, via Pix ou boleto.",
      apresentacao:
        "Nosso objetivo é posicionar sua marca para quem já busca sua solução, transformando alcance em oportunidades comerciais reais.",
      problema:
        "Publicações sem linha editorial e campanhas sem segmentação consomem verba sem gerar reuniões qualificadas.",
      solucao:
        "Calendário mensal de conteúdo, gestão contínua de campanhas pagas e painel mensal com custo por oportunidade.",
      prazo: "Contrato inicial de 3 meses, com primeiras campanhas no ar em 7 dias.",
      itens: [
        ["Setup de contas, pixel e linha editorial", 1, 1200, "unico"],
        ["Planejamento e produção de conteúdo (12 peças)", 1, 1900, "mensal"],
        ["Gestão de mídia paga e otimização semanal", 1, 1400, "mensal"],
      ],
    },
  },
  {
    id: "site",
    nome: "Criação de site",
    descricao: "Site institucional, landing page ou plataforma sob medida.",
    base: {
      ...comum,
      titulo: "Proposta de Criação de Site Institucional",
      validade: 20,
      apresentacao:
        "Projetamos sites rápidos, claros e orientados a conversão para fortalecer a autoridade da sua marca e captar clientes.",
      problema:
        "Sem uma presença digital à altura do serviço entregue, potenciais clientes hesitam no momento da comparação comercial.",
      solucao:
        "Arquitetura responsiva sob medida, copy orientada a clareza, integração direta com WhatsApp e configuração técnica de SEO.",
      prazo: "Entrega em 20 dias úteis após aprovação do layout e envio dos materiais.",
      itens: [
        ["Design de interface e desenvolvimento responsivo", 1, 4800, "unico"],
        ["Configuração de domínio, SSL e SEO técnico", 1, 650, "unico"],
        ["Sustentação, hospedagem e monitoramento", 1, 490, "mensal"],
      ],
    },
  },
  {
    id: "eventos",
    nome: "Produção de eventos",
    descricao: "Eventos corporativos, lançamentos e celebrações.",
    base: {
      ...comum,
      titulo: "Proposta de Produção de Evento Corporativo",
      pagamento: "30% na reserva da data e saldo até 7 dias antes do evento.",
      apresentacao:
        "Cuidamos do planejamento, fornecedores e operação no dia para que sua equipe foque apenas nos convidados.",
      problema:
        "Coordenar múltiplos fornecedores, cronogramas e imprevistos de montagem consome horas da equipe interna.",
      solucao:
        "Produção executiva integrada, curadoria de cenografia e buffet, cronograma minuto a minuto e coordenação presencial.",
      prazo: "Montagem técnica com 4 horas de antecedência no dia do evento.",
      itens: [
        ["Produção executiva e coordenação geral", 1, 3500, "unico"],
        ["Cenografia e ambientação visual", 1, 4200, "unico"],
        ["Equipe de apoio e recepção (diária)", 4, 380, "unico"],
      ],
    },
  },
  {
    id: "obras",
    nome: "Arquitetura e obras",
    descricao: "Orçamento de projeto, mão de obra e cronograma físico.",
    base: {
      ...comum,
      titulo: "Proposta de Projeto e Reforma Comercial",
      validade: 7,
      pagamento: "30% de entrada, 40% na metade da obra e 30% na entrega das chaves.",
      apresentacao:
        "Apresentamos o orçamento detalhado com escopo fechado, materiais especificados e cronograma semanal de execução.",
      problema:
        "Obras sem memorial descritivo claro sofrem atrasos de entrega e estouros inesperados de orçamento.",
      solucao:
        "Escopo técnico fechado, visitas semanais de acompanhamento e registros fotográficos de cada etapa concluída.",
      prazo: "Execução estimada em 30 dias corridos após liberação dos materiais.",
      itens: [
        ["Execução e mão de obra especializada", 1, 8500, "unico"],
        ["Fornecimento de materiais especificados", 1, 9600, "unico"],
        ["Limpeza técnica pós-obra", 1, 650, "unico"],
      ],
    },
  },
];

export function modelosParaEmpresa(empresa: Empresa): Modelo[] {
  const preferido = MODELOS.find((m) => m.id === empresa.segmento);
  if (!preferido) return MODELOS;
  return [preferido, ...MODELOS.filter((m) => m.id !== preferido.id)];
}

export function novaProposta(
  modeloId: string,
  empresa: Empresa,
  opcoes?: {
    exemplo?: boolean;
    sequencia?: number;
    status?: NovaProposta["status"];
    cliente?: Cliente;
  },
): NovaProposta {
  const exemplo = opcoes?.exemplo ?? false;
  const sequencia = opcoes?.sequencia ?? 1;
  const m = MODELOS.find((x) => x.id === modeloId) ?? MODELOS[0];
  const { itens, ...resto } = m.base;
  const dadosEmpresa = camposDaEmpresaParaProposta(empresa);
  const clienteExemplo =
    modeloId === "site"
      ? { nome: "Carlos Mendes", empresa: "Clínica Vida Plena", tel: "21998887766" }
      : modeloId === "consultoria"
        ? { nome: "Fernanda Alencar", empresa: "Grupo Alvorada", tel: "11987654321" }
        : { nome: "Mariana Souza", empresa: "Padaria Pão Quente", tel: "11999990000" };

  return {
    ...resto,
    ...dadosEmpresa,
    codigo: gerarCodigoProposta(sequencia),
    modelo: m.id,
    status: opcoes?.status ?? "rascunho",
    emitida_em: new Date().toLocaleDateString("sv-SE"),
    validade: empresa.validadePadrao || resto.validade,
    pagamento: empresa.pagamentoPadrao?.trim() ? empresa.pagamentoPadrao : resto.pagamento,
    condicoes: empresa.condicoesPadrao?.trim() ? empresa.condicoesPadrao : resto.condicoes,
    clienteNome: opcoes?.cliente?.nome ?? (exemplo ? clienteExemplo.nome : ""),
    clienteEmpresa: opcoes?.cliente?.empresa ?? (exemplo ? clienteExemplo.empresa : ""),
    clienteTelefone: opcoes?.cliente?.telefone ?? (exemplo ? clienteExemplo.tel : ""),
    itens: itens.map(([descricao, qtd, preco, cobranca]) => ({
      id: novoId(),
      descricao,
      qtd,
      preco,
      cobranca: cobranca ?? "unico",
    })),
    exemplo,
  };
}

export function novaPropostaDeModeloProprio(
  modelo: ModeloEmpresa,
  empresa: Empresa,
  opcoes?: { sequencia?: number; cliente?: Cliente },
): NovaProposta {
  return {
    ...camposDaEmpresaParaProposta(empresa),
    codigo: gerarCodigoProposta(opcoes?.sequencia ?? 1),
    modelo: `proprio:${modelo.id}`,
    status: "rascunho",
    emitida_em: new Date().toLocaleDateString("sv-SE"),
    titulo: modelo.titulo || modelo.nome,
    apresentacao: modelo.apresentacao,
    problema: modelo.problema,
    solucao: modelo.solucao,
    itens: (modelo.itens ?? []).map((i) => ({ ...i, id: novoId() })),
    desconto: modelo.desconto ?? 0,
    prazo: modelo.prazo,
    pagamento: modelo.pagamento || empresa.pagamentoPadrao,
    validade: modelo.validade || empresa.validadePadrao || 15,
    condicoes: modelo.condicoes || empresa.condicoesPadrao,
    clienteNome: opcoes?.cliente?.nome ?? "",
    clienteEmpresa: opcoes?.cliente?.empresa ?? "",
    clienteTelefone: opcoes?.cliente?.telefone ?? "",
    exemplo: false,
  };
}
