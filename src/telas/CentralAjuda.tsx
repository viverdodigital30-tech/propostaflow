import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CreditCard,
  FileStack,
  FileText,
  Link2,
  Palette,
  Rocket,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { AbaWorkspace } from "../components/LayoutWorkspace";
import { LogoPropostaFlow } from "../components/LogoPropostaFlow";

type Props = {
  onIrParaAba: (aba: AbaWorkspace) => void;
};

type ArtigoAjuda = {
  id: string;
  categoriaId: string;
  titulo: string;
  resumo: string;
  passos: string[];
  abaDestino?: AbaWorkspace;
  rotuloDestino?: string;
};

const CATEGORIAS = [
  {
    id: "primeiros-passos",
    titulo: "Primeiros passos",
    descricao: "Configure sua área de trabalho, logotipo e emita sua primeira proposta.",
    Icone: Rocket,
  },
  {
    id: "propostas",
    titulo: "Propostas",
    descricao: "Edição de escopo, itens únicos ou recorrentes, descontos e PDF A4.",
    Icone: FileText,
  },
  {
    id: "modelos",
    titulo: "Modelos",
    descricao: "Padronize apresentações e condições comerciais reutilizáveis.",
    Icone: FileStack,
  },
  {
    id: "identidade",
    titulo: "Identidade visual",
    descricao: "Cores com IA a partir da logo, tipografia, temas e rodapé.",
    Icone: Palette,
  },
  {
    id: "clientes",
    titulo: "Clientes & Catálogo",
    descricao: "Cadastros PF/PJ e importação em massa por planilha CSV.",
    Icone: Users,
  },
  {
    id: "equipe",
    titulo: "Equipe & Aprovações",
    descricao: "Convites por papel de acesso e trava de revisão interna para descontos.",
    Icone: ShieldCheck,
  },
  {
    id: "cobranca",
    titulo: "Plano & Cotas",
    descricao: "Limites operacionais da conta, White Label e exportação LGPD.",
    Icone: CreditCard,
  },
  {
    id: "aceite",
    titulo: "Links & Aceite digital",
    descricao: "Rastreamento de visualizações em tempo real e hash criptográfico SHA-256.",
    Icone: Link2,
  },
];

const ARTIGOS: ArtigoAjuda[] = [
  {
    id: "onboarding",
    categoriaId: "primeiros-passos",
    titulo: "Como configurar sua empresa em 3 minutos",
    resumo: "Defina dados fiscais, endereço por CEP, logotipo e paleta automática.",
    passos: [
      "Acesse Configurações > Dados da Empresa para preencher CNPJ, contatos, redes sociais e CEP automático.",
      "Em Configurações > Branding, envie o logotipo e clique em 'Obter Cores com IA' para extrair a cor principal da marca.",
      "Clique em 'Aplicar nas propostas existentes' sempre que quiser atualizar documentos anteriores.",
    ],
    abaDestino: "configuracoes",
    rotuloDestino: "Abrir Configurações",
  },
  {
    id: "criar-proposta",
    categoriaId: "propostas",
    titulo: "Criando propostas com cobrança única e mensalidade recorrente",
    resumo: "Combine setup inicial + fee mensal no mesmo orçamento com clareza.",
    passos: [
      "Abra Propostas e clique em Nova proposta (em branco ou a partir de um modelo).",
      "Na aba Valores do editor, adicione itens do catálogo ou personalizados escolhendo entre 'Único' e 'Mensal'.",
      "O documento separa automaticamente o investimento único da mensalidade recorrente no resumo financeiro.",
    ],
    abaDestino: "propostas",
    rotuloDestino: "Ir para Propostas",
  },
  {
    id: "usar-ia-texto",
    categoriaId: "propostas",
    titulo: "Usando IA no editor e nos Insights comerciais",
    resumo: "Gere textos persuasivos de escopo e diagnósticos de conversão.",
    passos: [
      "Dentro do editor da proposta, use o assistente de redação para aprimorar Apresentação, Diagnóstico e Solução.",
      "Na aba Insights e Estatísticas, clique em 'Analisar com Inteligência Artificial' para identificar propostas quentes e gargalos do funil.",
    ],
    abaDestino: "insights",
    rotuloDestino: "Ver Insights",
  },
  {
    id: "salvar-modelo",
    categoriaId: "modelos",
    titulo: "Transformando uma proposta campeã em modelo próprio",
    resumo: "Economize tempo da equipe comercial reaproveitando escopos validados.",
    passos: [
      "Abra qualquer proposta no Editor e clique em 'Salvar modelo' no topo da tela.",
      "Dê um nome claro (ex.: Plano Anual de Consultoria) e salve.",
      "O modelo ficará disponível na aba Modelos para toda a área de trabalho.",
    ],
    abaDestino: "modelos",
    rotuloDestino: "Abrir Modelos",
  },
  {
    id: "cores-marca",
    categoriaId: "identidade",
    titulo: "Personalizando temas claros, escuros e ocultando o selo",
    resumo: "Adapte o visual editorial para consultorias, tecnologia ou arquitetura.",
    passos: [
      "Em Configurações > Branding, escolha entre os 4 temas visuais e as 2 combinações tipográficas.",
      "Ative a opção 'Ocultar selo nas propostas' caso deseje remover a assinatura discreta no rodapé do documento.",
    ],
    abaDestino: "configuracoes",
    rotuloDestino: "Personalizar Branding",
  },
  {
    id: "importar-csv",
    categoriaId: "clientes",
    titulo: "Importando clientes e catálogo via planilha CSV",
    resumo: "Traga sua base atual do Excel ou Google Planilhas sem digitação manual.",
    passos: [
      "Acesse Clientes ou Produtos & Serviços e clique no botão 'Importar'.",
      "Baixe a planilha-modelo CSV para conferir as colunas aceitas.",
      "Envie seu arquivo: o sistema converte valores em R$, corrige textos em caixa alta e ignora clientes duplicados.",
    ],
    abaDestino: "catalogo",
    rotuloDestino: "Abrir Catálogo",
  },
  {
    id: "aprovacoes-internas",
    categoriaId: "equipe",
    titulo: "Como funciona a revisão interna e alçada de descontos",
    resumo: "Evite envios com margem comprometida validando descontos acima de 15%.",
    passos: [
      "No Editor, clique em 'Pedir aprovação' ou aplique um desconto igual ou superior a 15%.",
      "Na aba Aprovações, gestores visualizam todas as propostas pendentes e podem 'Aprovar envio' ou 'Solicitar ajuste' com parecer.",
      "Em Configurações > Equipe & Convites, adicione vendedores e gestores definindo o papel de cada membro.",
    ],
    abaDestino: "aprovacoes",
    rotuloDestino: "Ir para Aprovações",
  },
  {
    id: "planos-lgpd",
    categoriaId: "cobranca",
    titulo: "Acompanhamento de cotas e exportação completa de dados (LGPD)",
    resumo: "Transparência total sobre limites da conta e portabilidade dos seus registros.",
    passos: [
      "Em Configurações > Plano & Cobrança, acompanhe em tempo real o uso de propostas, clientes, catálogo e membros.",
      "Em Configurações > Segurança, utilize 'Exportar meus dados' para baixar um arquivo JSON completo da sua conta a qualquer momento.",
    ],
    abaDestino: "configuracoes",
    rotuloDestino: "Ver Plano & Segurança",
  },
  {
    id: "link-publico-hash",
    categoriaId: "aceite",
    titulo: "Compartilhamento por link público e validade do aceite digital",
    resumo: "Saiba quando o cliente abriu a proposta e formalize o fechamento online.",
    passos: [
      "No Editor, clique em 'Compartilhar' e ative o link público exclusivo da proposta.",
      "Cada abertura incrementa o contador de visualizações e destaca propostas quentes (2+ leituras) no Pipeline.",
      "Quando o cliente confirma o aceite, o sistema grava nome, CPF/CNPJ, e-mail, data/hora e gera um código SHA-256 verificável.",
    ],
    abaDestino: "pipeline",
    rotuloDestino: "Abrir Pipeline",
  },
];

export function CentralAjuda({ onIrParaAba }: Props) {
  const [busca, setBusca] = useState("");
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>("todas");

  const artigosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return ARTIGOS.filter((art) => {
      if (categoriaAtiva !== "todas" && art.categoriaId !== categoriaAtiva) return false;
      if (!q) return true;
      return (
        art.titulo.toLowerCase().includes(q) ||
        art.resumo.toLowerCase().includes(q) ||
        art.passos.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [busca, categoriaAtiva]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-9">
      <header className="rounded-2xl border border-[var(--border-soft)] bg-[var(--paper)] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
          <LogoPropostaFlow variante="icone" fundo="claro" className="h-4 w-4" />
          <span>Central de Ajuda PropostaFlow</span>
        </div>
        <h1 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          Como podemos ajudar sua operação comercial hoje?
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-dim)]">
          Guias práticos sobre propostas interativas, importação CSV, aprovações internas e aceite digital.
        </p>

        <label className="relative mt-5 block max-w-xl">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-dim)]"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Busque por CEP, planilha CSV, aceite digital, desconto, cores..."
            className="h-11 w-full rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-dim)] focus:border-[var(--accent)] focus:bg-[var(--paper)] focus:outline-none"
          />
        </label>
      </header>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--ink)]">Categorias</h2>
          {categoriaAtiva !== "todas" && (
            <button
              type="button"
              onClick={() => setCategoriaAtiva("todas")}
              className="text-xs font-medium hover:underline"
              style={{ color: "var(--accent-text)" }}
            >
              Mostrar todas as categorias
            </button>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIAS.map(({ id, titulo, descricao, Icone }) => {
            const selecionada = categoriaAtiva === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setCategoriaAtiva(selecionada ? "todas" : id)}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                  selecionada
                    ? "border-[var(--accent)] bg-[var(--paper)] ring-1 ring-[var(--accent)]"
                    : "border-[var(--border-soft)] bg-[var(--paper)] hover:border-[var(--border-strong)]"
                }`}
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--sidebar-bg)]"
                  style={{ color: "var(--accent-text)" }}
                >
                  <Icone size={17} />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">{titulo}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-dim)]">{descricao}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center gap-2">
          <BookOpen size={15} style={{ color: "var(--accent-text)" }} />
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            Guias passo a passo ({artigosFiltrados.length})
          </h2>
        </div>

        {artigosFiltrados.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--paper)] px-6 py-10 text-center">
            <p className="text-sm font-medium text-[var(--ink)]">
              Nenhum artigo encontrado para "{busca}"
            </p>
            <p className="mt-1 text-xs text-[var(--ink-dim)]">
              Tente outro termo ou selecione todas as categorias acima.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {artigosFiltrados.map((art) => (
              <article
                key={art.id}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5"
              >
                <div>
                  <h3 className="text-base font-semibold text-[var(--ink)]">{art.titulo}</h3>
                  <p className="mt-1 text-xs text-[var(--ink-dim)]">{art.resumo}</p>
                  <ol className="mt-3.5 space-y-2 border-t border-[var(--border-soft)] pt-3 text-xs text-[var(--ink)]">
                    {art.passos.map((passo, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--sidebar-bg)] text-[10px] font-semibold tabular-nums"
                          style={{ color: "var(--accent-text)" }}
                        >
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{passo}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {art.abaDestino && (
                  <div className="mt-4 pt-2">
                    <button
                      type="button"
                      onClick={() => onIrParaAba(art.abaDestino!)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                      style={{ color: "var(--accent-text)" }}
                    >
                      <span>{art.rotuloDestino || "Acessar recurso"}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
