import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { db, modoNuvem } from "./nucleo";
import { supabase } from "./lib/supabase";
import { checarContaEmailVerificada } from "./lib/seguranca";
import {
  assinaturaExigePlano,
  dispararNotificacaoProposta,
  mapearAssinaturaBanco,
  obterAssinaturaConta,
  cotasDaAssinatura,
} from "./lib/assinatura";
import type {
  AssinaturaConta,
  Cliente,
  Empresa,
  LogAtividade,
  MembroEquipe,
  ModeloEmpresa,
  NovaEmpresa,
  NovoCliente,
  NovoMembroEquipe,
  NovoModeloEmpresa,
  NovoServico,
  PerfilConta,
  Proposta,
  ServicoCatalogo,
  StatusAprovacaoInterna,
  StatusProposta,
} from "./lib/tipos";
import {
  camposDaEmpresaParaProposta,
  clientesExemploPara,
  empresasExemplo,
  gerarCodigoProposta,
  lerEmpresaAtivaId,
  salvarEmpresaAtivaId,
  servicosExemploPara,
} from "./lib/empresas";
import { novaProposta, novaPropostaDeModeloProprio } from "./lib/modelos";
import { varsDoTema } from "./lib/temas";
import { novoId } from "./lib/util";
import {
  inicializarRastreamento,
  rastrearCadastroCompleto,
  salvarUtmsNaConta,
} from "./lib/rastreamento";
import { LogoPropostaFlow } from "./components/LogoPropostaFlow";
import { LayoutWorkspace, type AbaWorkspace } from "./components/LayoutWorkspace";
import { BotaoSuporteFlutuante } from "./components/BotaoSuporteFlutuante";
import { NovaEmpresaModal } from "./components/NovaEmpresaModal";
import { NovaPropostaModal } from "./components/NovaPropostaModal";
import { OnboardingModal } from "./components/OnboardingModal";
import { Landing } from "./telas/Landing";
const Auth = lazy(() => import("./telas/Auth").then((m) => ({ default: m.Auth })));
const VerificarEmail = lazy(() => import("./telas/VerificarEmail").then((m) => ({ default: m.VerificarEmail })));
const PropostaPublica = lazy(() => import("./telas/PropostaPublica").then((m) => ({ default: m.PropostaPublica })));
const Dashboard = lazy(() => import("./telas/Dashboard").then((m) => ({ default: m.Dashboard })));
const Home = lazy(() => import("./telas/Home").then((m) => ({ default: m.Home })));
const Modelos = lazy(() => import("./telas/Modelos").then((m) => ({ default: m.Modelos })));
const Pipeline = lazy(() => import("./telas/Pipeline").then((m) => ({ default: m.Pipeline })));
const Clientes = lazy(() => import("./telas/Clientes").then((m) => ({ default: m.Clientes })));
const Catalogo = lazy(() => import("./telas/Catalogo").then((m) => ({ default: m.Catalogo })));
const Aprovacoes = lazy(() => import("./telas/Aprovacoes").then((m) => ({ default: m.Aprovacoes })));
const Insights = lazy(() => import("./telas/Insights").then((m) => ({ default: m.Insights })));
const LogsAcesso = lazy(() => import("./telas/LogsAcesso").then((m) => ({ default: m.LogsAcesso })));
const Configuracoes = lazy(() => import("./telas/Configuracoes").then((m) => ({ default: m.Configuracoes })));
const CentralAjuda = lazy(() => import("./telas/CentralAjuda").then((m) => ({ default: m.CentralAjuda })));
const Editor = lazy(() => import("./telas/Editor").then((m) => ({ default: m.Editor })));
const Marca = lazy(() => import("./telas/Marca").then((m) => ({ default: m.Marca })));
const Empresas = lazy(() => import("./telas/Empresas").then((m) => ({ default: m.Empresas })));
const PainelFundador = lazy(() =>
  import("./telas/PainelFundador").then((m) => ({ default: m.PainelFundador })),
);

const colEmpresas = db.colecao<Empresa>("empresas");
const colPropostas = db.colecao<Proposta>("propostas");
const colClientes = db.colecao<Cliente>("clientes");
const colServicos = db.colecao<ServicoCatalogo>("servicos");
const colModelos = db.colecao<ModeloEmpresa>("modelos");
const colLogs = db.colecao<LogAtividade>("logs_atividade");
const colMembros = db.colecao<MembroEquipe>("membros_equipe");
const colPerfis = db.colecao<PerfilConta>("perfis_conta");

const PERFIL_PADRAO: PerfilConta = {
  id: "padrao",
  criado_em: "",
  nomeExibicao: "",
  telefone: "",
  dataNascimento: "",
  avatarUrl: "",
  ocultarBotaoFlutuante: false,
  receberNovidadesEmail: true,
  resumoSemanalEmail: true,
  preferenciasNotificacao: {},
  codigoResgatado: "",
};

function lerTokenRotaPublica(pathname: string): string | null {
  const match = pathname.match(/^\/p\/([A-Za-z0-9_-]{8,96})\/?$/);
  return match ? match[1] : null;
}

class ErroCota extends Error {}

export default function App() {
  const [rota, setRota] = useState<string>(() =>
    typeof window !== "undefined" ? window.location.pathname : "/",
  );
  const [modoAuthInicial, setModoAuthInicial] = useState<"entrar" | "criar">("entrar");
  const [sessaoLanding, setSessaoLanding] = useState(false);

  useEffect(() => {
    const aoMudar = () => setRota(window.location.pathname);
    window.addEventListener("popstate", aoMudar);
    return () => window.removeEventListener("popstate", aoMudar);
  }, []);

  useEffect(() => {
    if (!modoNuvem || !supabase) return;
    let ativo = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (ativo) setSessaoLanding(Boolean(data.session));
    });
    const { data } = supabase.auth.onAuthStateChange((_ev, s) => {
      setSessaoLanding(Boolean(s));
    });
    return () => {
      ativo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const navegar = (caminho: string, modo?: "entrar" | "criar") => {
    if (modo) setModoAuthInicial(modo);
    if (window.location.pathname !== caminho) {
      window.history.pushState({}, "", caminho);
    }
    setRota(caminho);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  };

  const tokenPublico = lerTokenRotaPublica(rota);
  if (tokenPublico) {
    return (
      <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-white text-sm text-[#63666f]">Carregando...</main>}>
        <PropostaPublica token={tokenPublico} />
      </Suspense>
    );
  }

  if (rota === "/" || rota === "") {
    return (
      <Landing
        logado={sessaoLanding}
        onIrParaApp={(modo) => navegar("/app", modo)}
      />
    );
  }

  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-white text-sm text-[#63666f]">Carregando...</main>}>
      <AppPrivado
        modoAuthInicial={modoAuthInicial}
        onVoltarLanding={() => navegar("/")}
      />
    </Suspense>
  );
}

function AppPrivado({
  modoAuthInicial,
  onVoltarLanding,
}: {
  modoAuthInicial: "entrar" | "criar";
  onVoltarLanding: () => void;
}) {
  const [sessao, setSessao] = useState<Session | null>(null);
  const [verificandoAuth, setVerificandoAuth] = useState(modoNuvem);
  const [emailVerificado, setEmailVerificado] = useState(!modoNuvem);
  const [checandoVerificacao, setChecandoVerificacao] = useState(modoNuvem);

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [empresaAtivaId, setEmpresaAtivaId] = useState<string | null>(null);
  const [propostas, setPropostas] = useState<Proposta[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [servicos, setServicos] = useState<ServicoCatalogo[]>([]);
  const [modelosProprios, setModelosProprios] = useState<ModeloEmpresa[]>([]);
  const [logs, setLogs] = useState<LogAtividade[]>([]);
  const [membros, setMembros] = useState<MembroEquipe[]>([]);
  const [perfil, setPerfil] = useState<PerfilConta>(PERFIL_PADRAO);
  const [assinatura, setAssinatura] = useState<AssinaturaConta>(() =>
    mapearAssinaturaBanco(null),
  );

  const [aba, setAba] = useState<AbaWorkspace>("dashboard");
  const [aberta, setAberta] = useState<string | null>(null);
  const [modalEmpresa, setModalEmpresa] = useState(false);
  const [modalNovaProposta, setModalNovaProposta] = useState(false);
  const [onboardingAberto, setOnboardingAberto] = useState(false);
  const [clienteParaProposta, setClienteParaProposta] = useState<Cliente | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    void inicializarRastreamento();
  }, []);

  useEffect(() => {
    if (!modoNuvem || !supabase) {
      setVerificandoAuth(false);
      return;
    }
    let ativo = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!ativo) return;
      setSessao(data.session);
      setVerificandoAuth(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_ev, novaSessao) => {
      setSessao(novaSessao);
    });
    return () => {
      ativo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const carregarTudo = useCallback(async () => {
    const [
      listaEmpresas,
      listaPropostas,
      listaClientes,
      listaServicos,
      listaModelos,
      listaLogs,
      listaMembros,
      listaPerfis,
      assinaturaAtual,
    ] = await Promise.all([
      colEmpresas.listar(),
      colPropostas.listar(),
      colClientes.listar(),
      colServicos.listar(),
      colModelos.listar(),
      colLogs.listar().catch(() => [] as LogAtividade[]),
      colMembros.listar().catch(() => [] as MembroEquipe[]),
      colPerfis.listar().catch(() => [] as PerfilConta[]),
      obterAssinaturaConta(sessao?.user?.created_at),
    ]);
    setEmpresas(listaEmpresas);
    setPropostas(listaPropostas);
    setClientes(listaClientes);
    setServicos(listaServicos);
    setModelosProprios(listaModelos);
    setLogs(listaLogs);
    setMembros(listaMembros);
    setAssinatura(assinaturaAtual);
    if (listaPerfis[0]) setPerfil(listaPerfis[0]);
    return { listaEmpresas, listaPropostas, listaClientes, listaServicos, listaModelos, listaLogs };
  }, [sessao?.user?.created_at]);

  const registrarLog = useCallback(
    async (
      empresaId: string,
      acao: LogAtividade["acao"],
      entidade: LogAtividade["entidade"],
      itemNome: string,
      detalhes = "",
    ) => {
      try {
        const criado = await colLogs.criar({
          empresaId,
          acao,
          entidade,
          itemNome,
          detalhes,
        });
        setLogs((antigos) => [criado, ...antigos]);
      } catch {
        // Não bloqueia a operação principal caso o log falhe
      }
    },
    [],
  );

  const chaveConta = modoNuvem ? sessao?.user?.id ?? null : "local";

  useEffect(() => {
    if (!modoNuvem) {
      setEmailVerificado(true);
      setChecandoVerificacao(false);
      return;
    }
    if (verificandoAuth) return;
    if (!sessao?.user?.id) {
      setEmailVerificado(false);
      setChecandoVerificacao(false);
      return;
    }
    let ativo = true;
    setChecandoVerificacao(true);
    void checarContaEmailVerificada()
      .then((ok) => {
        if (ativo) setEmailVerificado(ok);
      })
      .finally(() => {
        if (ativo) setChecandoVerificacao(false);
      });
    return () => {
      ativo = false;
    };
  }, [chaveConta, verificandoAuth]);

  useEffect(() => {
    if (verificandoAuth || checandoVerificacao) return;
    if (modoNuvem && (!sessao || !emailVerificado)) {
      setCarregando(false);
      return;
    }

    let cancelado = false;
    setCarregando(true);
    (async () => {
      try {
        let [
          listaEmpresas,
          listaPropostas,
          listaClientes,
          listaServicos,
          listaModelos,
          listaLogs,
          listaMembros,
          listaPerfis,
          assinaturaInicial,
        ] = await Promise.all([
          colEmpresas.listar(),
          colPropostas.listar(),
          colClientes.listar(),
          colServicos.listar(),
          colModelos.listar(),
          colLogs.listar().catch(() => [] as LogAtividade[]),
          colMembros.listar().catch(() => [] as MembroEquipe[]),
          colPerfis.listar().catch(() => [] as PerfilConta[]),
          obterAssinaturaConta(sessao?.user?.created_at),
        ]);

        const contaNovaSemEmpresa = listaEmpresas.length === 0;

        if (contaNovaSemEmpresa) {
          const modelosIniciais = empresasExemplo();
          const criadas: Empresa[] = [];
          for (let i = modelosIniciais.length - 1; i >= 0; i--) {
            criadas.unshift(await colEmpresas.criar(modelosIniciais[i]));
          }
          listaEmpresas = criadas;

          if (listaPropostas.length > 0) {
            const principal = listaEmpresas[0];
            for (let idx = 0; idx < listaPropostas.length; idx++) {
              const p = listaPropostas[idx];
              await colPropostas.atualizar(p.id, {
                empresaId: p.empresaId || principal.id,
                corMarca: p.corMarca ?? principal.corMarca,
                estiloFonte: p.estiloFonte ?? principal.estiloFonte,
                codigo: p.codigo ?? gerarCodigoProposta(idx + 1),
                status: p.status ?? "rascunho",
              });
            }
            listaPropostas = await colPropostas.listar();
          } else {
            const p1 = await colPropostas.criar(
              novaProposta("consultoria", listaEmpresas[0], {
                exemplo: true,
                sequencia: 1,
                status: "enviada",
              }),
            );
            const p2 = listaEmpresas[1]
              ? await colPropostas.criar(
                  novaProposta("site", listaEmpresas[1], {
                    exemplo: true,
                    sequencia: 1,
                    status: "rascunho",
                  }),
                )
              : null;
            listaPropostas = p2 ? [p2, p1] : [p1];
          }
        } else {
          const principal = listaEmpresas[0];
          let migrou = false;
          for (let idx = 0; idx < listaPropostas.length; idx++) {
            const p = listaPropostas[idx];
            const semEmpresa = !p.empresaId || !listaEmpresas.some((e) => e.id === p.empresaId);
            if (semEmpresa || !p.codigo || !p.status) {
              const empRef = listaEmpresas.find((e) => e.id === p.empresaId) ?? principal;
              await colPropostas.atualizar(p.id, {
                empresaId: empRef.id,
                corMarca: p.corMarca ?? empRef.corMarca,
                estiloFonte: p.estiloFonte ?? empRef.estiloFonte ?? "moderno",
                codigo: p.codigo ?? gerarCodigoProposta(idx + 1),
                status: p.status ?? "rascunho",
              });
              migrou = true;
            }
          }
          if (migrou) listaPropostas = await colPropostas.listar();
        }

        if (listaServicos.length === 0) {
          for (const emp of listaEmpresas) {
            for (const s of servicosExemploPara(emp)) {
              await colServicos.criar(s);
            }
          }
          listaServicos = await colServicos.listar();
        }

        if (listaClientes.length === 0) {
          for (const emp of listaEmpresas) {
            for (const c of clientesExemploPara(emp)) {
              await colClientes.criar(c);
            }
          }
          listaClientes = await colClientes.listar();
        }

        if (cancelado) return;

        const salvaId = lerEmpresaAtivaId();
        const inicialId = listaEmpresas.some((e) => e.id === salvaId)
          ? salvaId
          : listaEmpresas[0].id;

        setEmpresas(listaEmpresas);
        setPropostas(listaPropostas);
        setClientes(listaClientes);
        setServicos(listaServicos);
        setModelosProprios(listaModelos);
        setLogs(listaLogs);
        setMembros(listaMembros);
        setAssinatura(assinaturaInicial);
        if (listaPerfis[0]) setPerfil(listaPerfis[0]);
        if (sessao?.user?.id) void salvarUtmsNaConta(sessao.user.id);
        setEmpresaAtivaId(inicialId);
        salvarEmpresaAtivaId(inicialId);
        if (contaNovaSemEmpresa && modoNuvem) {
          setOnboardingAberto(true);
        }
      } catch {
        if (!cancelado) {
          setErro("Não foi possível carregar os dados do sistema. Recarregue a página.");
        }
      } finally {
        if (!cancelado) setCarregando(false);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [chaveConta, verificandoAuth, checandoVerificacao, emailVerificado]);

  const previewLocalEmpresa = useCallback((atualizada: Empresa) => {
    setEmpresas((antigas) => antigas.map((e) => (e.id === atualizada.id ? atualizada : e)));
  }, []);

  const atualizarEmpresa = useCallback(async (id: string, dados: Partial<Empresa>) => {
    const atualizada = await colEmpresas.atualizar(id, dados);
    setEmpresas((antigas) => antigas.map((e) => (e.id === id ? atualizada : e)));
  }, []);

  const salvarPerfil = useCallback(
    async (dados: Partial<PerfilConta>) => {
      if (perfil.id && perfil.id !== "padrao") {
        const atualizado = await colPerfis.atualizar(perfil.id, dados);
        setPerfil(atualizado);
      } else {
        const { id: _id, criado_em: _c, atualizado_em: _a, ...base } = {
          ...perfil,
          ...dados,
        };
        const criado = await colPerfis.criar(base);
        setPerfil(criado);
      }
    },
    [perfil],
  );

  const agir = async (fn: () => Promise<void>) => {
    try {
      setErro("");
      await fn();
    } catch (e) {
      setErro(
        e instanceof ErroCota ? e.message : "Algo deu errado ao salvar. Tente novamente.",
      );
    }
  };

  if (verificandoAuth || checandoVerificacao) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-sm text-[#63666f]">
        Verificando sessão segura...
      </main>
    );
  }

  if (modoNuvem && !sessao) {
    return <Auth modoInicial={modoAuthInicial} onVoltarLanding={onVoltarLanding} />;
  }

  const limparEstadoSessao = () => {
    salvarEmpresaAtivaId(null);
    setEmpresas([]);
    setPropostas([]);
    setClientes([]);
    setServicos([]);
    setModelosProprios([]);
    setLogs([]);
    setMembros([]);
    setPerfil(PERFIL_PADRAO);
    setAssinatura(mapearAssinaturaBanco(null));
    setAberta(null);
    setEmailVerificado(false);
  };

  if (modoNuvem && sessao && !emailVerificado) {
    return (
      <VerificarEmail
        email={sessao.user.email || ""}
        onVerificado={() => {
          rastrearCadastroCompleto();
          setCarregando(true);
          setEmailVerificado(true);
        }}
        onSair={() => {
          limparEstadoSessao();
          if (supabase) void supabase.auth.signOut();
        }}
      />
    );
  }

  const empresaAtiva = empresas.find((e) => e.id === empresaAtivaId) ?? empresas[0] ?? null;

  const limitesPlano = cotasDaAssinatura(assinatura);
  const exigirCota = (
    rotulo: string,
    atual: number,
    max: number,
    adicionar = 1,
  ) => {
    if (atual + adicionar > max) {
      const msg = `Limite do plano ${limitesPlano.nome} atingido: ${rotulo} (${atual}/${max}). Faça upgrade em Configurações > Plano & Cobrança.`;
      setErro(msg);
      throw new ErroCota(msg);
    }
  };

  const selecionarEmpresa = (id: string) => {
    setEmpresaAtivaId(id);
    salvarEmpresaAtivaId(id);
    setAberta(null);
  };

  const sairDaConta = async () => {
    limparEstadoSessao();
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const criarEmpresa = async (dados: NovaEmpresa) => {
    exigirCota("áreas de trabalho", empresas.length, limitesPlano.empresas);
    const criada = await colEmpresas.criar(dados);
    for (const s of servicosExemploPara(criada)) {
      await colServicos.criar(s);
    }
    void registrarLog(criada.id, "criou", "empresa", criada.nome, "Nova área de trabalho criada.");
    await carregarTudo();
    setEmpresaAtivaId(criada.id);
    salvarEmpresaAtivaId(criada.id);
    setAberta(null);
    setAba("dashboard");
  };

  const concluirOnboarding = async (dados: NovaEmpresa) => {
    const criada = await colEmpresas.criar(dados);
    for (const s of servicosExemploPara(criada)) {
      await colServicos.criar(s);
    }
    for (const ex of empresas.filter((e) => e.exemplo)) {
      if (!modoNuvem) {
        for (const p of propostas.filter((x) => x.empresaId === ex.id)) await colPropostas.remover(p.id);
        for (const c of clientes.filter((x) => x.empresaId === ex.id)) await colClientes.remover(c.id);
        for (const s of servicos.filter((x) => x.empresaId === ex.id)) await colServicos.remover(s.id);
        for (const m of modelosProprios.filter((x) => x.empresaId === ex.id)) await colModelos.remover(m.id);
      }
      await colEmpresas.remover(ex.id);
    }
    void registrarLog(criada.id, "criou", "empresa", criada.nome, "Empresa criada no onboarding.");
    await carregarTudo();
    setEmpresaAtivaId(criada.id);
    salvarEmpresaAtivaId(criada.id);
    setAberta(null);
    setAba("dashboard");
  };

  const aplicarIdentidadeNasPropostas = async (empresa: Empresa): Promise<number> => {
    const daEmpresa = propostas.filter((p) => p.empresaId === empresa.id);
    const patch = camposDaEmpresaParaProposta(empresa);
    for (const p of daEmpresa) {
      await colPropostas.atualizar(p.id, patch);
    }
    await carregarTudo();
    return daEmpresa.length;
  };

  const removerEmpresa = (id: string) =>
    agir(async () => {
      if (empresas.length <= 1) return;
      if (!modoNuvem) {
        for (const p of propostas.filter((x) => x.empresaId === id)) await colPropostas.remover(p.id);
        for (const c of clientes.filter((x) => x.empresaId === id)) await colClientes.remover(c.id);
        for (const s of servicos.filter((x) => x.empresaId === id)) await colServicos.remover(s.id);
        for (const m of modelosProprios.filter((x) => x.empresaId === id)) await colModelos.remover(m.id);
      }
      await colEmpresas.remover(id);
      const { listaEmpresas } = await carregarTudo();
      if (empresaAtivaId === id && listaEmpresas[0]) {
        selecionarEmpresa(listaEmpresas[0].id);
      }
    });

  const nova = (modelo: string, cliente?: Cliente | null) => {
    if (!empresaAtiva) return;
    const sequencia = propostas.filter((p) => p.empresaId === empresaAtiva.id).length + 1;
    void agir(async () => {
      exigirCota("propostas", propostas.length, limitesPlano.propostas);
      const criada = await colPropostas.criar(
        novaProposta(modelo, empresaAtiva, {
          sequencia,
          status: "rascunho",
          cliente: cliente ?? undefined,
        }),
      );
      void registrarLog(
        empresaAtiva.id,
        "criou",
        "proposta",
        criada.titulo || criada.codigo || "Proposta",
        cliente ? `Vinculada ao cliente ${cliente.nome}` : `Criada a partir do modelo ${modelo}`,
      );
      await carregarTudo();
      setAberta(criada.id);
    });
  };

  const novaDeModeloProprio = (modelo: ModeloEmpresa, cliente?: Cliente | null) => {
    if (!empresaAtiva) return;
    const sequencia = propostas.filter((p) => p.empresaId === empresaAtiva.id).length + 1;
    void agir(async () => {
      exigirCota("propostas", propostas.length, limitesPlano.propostas);
      const criada = await colPropostas.criar(
        novaPropostaDeModeloProprio(modelo, empresaAtiva, {
          sequencia,
          cliente: cliente ?? undefined,
        }),
      );
      void registrarLog(
        empresaAtiva.id,
        "criou",
        "proposta",
        criada.titulo || criada.codigo || "Proposta",
        `Criada a partir do modelo próprio "${modelo.nome}"`,
      );
      await carregarTudo();
      setAberta(criada.id);
    });
  };

  const salvarComoModelo = async (dados: NovoModeloEmpresa) => {
    exigirCota("modelos próprios", modelosProprios.length, limitesPlano.modelos);
    await colModelos.criar(dados);
    void registrarLog(dados.empresaId, "criou", "modelo", dados.nome, dados.descricao);
    await carregarTudo();
  };

  const removerModeloProprio = (id: string) => {
    const alvo = modelosProprios.find((m) => m.id === id);
    void agir(async () => {
      await colModelos.remover(id);
      if (alvo) {
        void registrarLog(alvo.empresaId, "excluiu", "modelo", alvo.nome, "Modelo próprio removido.");
      }
      await carregarTudo();
    });
  };

  const mudarStatus = (id: string, status: StatusProposta) => {
    const alvo = propostas.find((p) => p.id === id);
    void agir(async () => {
      const atualizada = await colPropostas.atualizar(id, { status });
      setPropostas((lista) => lista.map((p) => (p.id === id ? atualizada : p)));
      if (alvo) {
        const acaoLog: LogAtividade["acao"] =
          status === "aceita" ? "aprovou" : status === "enviada" ? "enviou" : "editou";
        void registrarLog(
          alvo.empresaId,
          acaoLog,
          "proposta",
          alvo.titulo || alvo.codigo || "Proposta",
          `Status alterado para "${status}"`,
        );
      }
    });
  };

  const decidirAprovacao = async (
    id: string,
    decisao: StatusAprovacaoInterna,
    nota: string,
  ) => {
    const alvo = propostas.find((p) => p.id === id);
    const patch: Partial<Proposta> = {
      aprovacaoInterna: decisao,
      aprovacaoNota: nota,
      aprovadaInternamenteEm: decisao === "aprovada" ? new Date().toISOString() : null,
    };
    const atualizada = await colPropostas.atualizar(id, patch);
    setPropostas((lista) => lista.map((p) => (p.id === id ? atualizada : p)));
    if (alvo) {
      void registrarLog(
        alvo.empresaId,
        decisao === "aprovada" ? "aprovou" : "editou",
        "proposta",
        alvo.titulo || alvo.codigo || "Proposta",
        decisao === "aprovada"
          ? `Aprovada internamente para envio. ${nota}`
          : decisao === "rejeitada"
            ? `Ajuste solicitado na aprovação interna: ${nota}`
            : `Marcada para aprovação interna: ${nota}`,
      );
    }
  };

  const duplicar = (origem: Proposta) => {
    const sequencia = propostas.filter((p) => p.empresaId === origem.empresaId).length + 1;
    void agir(async () => {
      exigirCota("propostas", propostas.length, limitesPlano.propostas);
      const { id: _id, criado_em: _c, atualizado_em: _a, ...resto } = origem;
      const criada = await colPropostas.criar({
        ...resto,
        codigo: gerarCodigoProposta(sequencia),
        status: "rascunho",
        aprovacaoInterna: origem.desconto >= 15 ? "pendente" : "dispensada",
        aprovacaoNota: "",
        aprovadaInternamenteEm: null,
        titulo: `${origem.titulo || "Proposta"} (cópia)`,
        emitida_em: new Date().toLocaleDateString("sv-SE"),
        itens: origem.itens.map((i) => ({ ...i, id: novoId() })),
        publicToken: undefined,
        publicoAtivo: false,
        visualizacoes: 0,
        ultimaVisualizacaoEm: null,
        aceitaEm: null,
        aceiteNome: "",
        aceiteDocumento: "",
        aceiteEmail: "",
        aceiteObservacao: "",
        aceiteHash: "",
        exemplo: false,
      });
      await carregarTudo();
      setAberta(criada.id);
    });
  };

  const apagar = (id: string) => {
    const alvo = propostas.find((p) => p.id === id);
    return agir(async () => {
      await colPropostas.remover(id);
      if (alvo) {
        void registrarLog(
          alvo.empresaId,
          "excluiu",
          "proposta",
          alvo.titulo || alvo.codigo || "Proposta",
          "Proposta removida.",
        );
      }
      await carregarTudo();
    });
  };

  const apagarExemplos = () => {
    if (!empresaAtiva) return;
    void agir(async () => {
      for (const p of propostas.filter((x) => x.empresaId === empresaAtiva.id && x.exemplo)) {
        await colPropostas.remover(p.id);
      }
      await carregarTudo();
    });
  };

  const criarCliente = async (dados: NovoCliente) => {
    exigirCota("clientes", clientes.length, limitesPlano.clientes);
    await colClientes.criar(dados);
    void registrarLog(dados.empresaId, "criou", "cliente", dados.nome, dados.empresa || dados.email);
    await carregarTudo();
  };

  const importarClientesLote = async (itens: NovoCliente[]): Promise<number> => {
    if (!empresaAtiva || itens.length === 0) return 0;
    exigirCota("clientes", clientes.length, limitesPlano.clientes, itens.length);
    const criados = await colClientes.criarLote(itens);
    void registrarLog(
      empresaAtiva.id,
      "importou",
      "cliente",
      `${criados.length} cliente(s)`,
      "Importação via planilha CSV concluída.",
    );
    await carregarTudo();
    return criados.length;
  };

  const atualizarCliente = async (id: string, dados: Partial<Cliente>) => {
    const atual = await colClientes.atualizar(id, dados);
    void registrarLog(atual.empresaId, "editou", "cliente", atual.nome, "Cadastro atualizado.");
    await carregarTudo();
  };

  const removerCliente = (id: string) => {
    const alvo = clientes.find((c) => c.id === id);
    void agir(async () => {
      await colClientes.remover(id);
      if (alvo) {
        void registrarLog(alvo.empresaId, "excluiu", "cliente", alvo.nome, "Cliente removido.");
      }
      await carregarTudo();
    });
  };

  const criarServico = async (dados: NovoServico) => {
    exigirCota("produtos e serviços", servicos.length, limitesPlano.catalogo);
    await colServicos.criar(dados);
    void registrarLog(dados.empresaId, "criou", "catalogo", dados.nome, dados.categoria);
    await carregarTudo();
  };

  const importarServicosLote = async (itens: NovoServico[]): Promise<number> => {
    if (!empresaAtiva || itens.length === 0) return 0;
    exigirCota("produtos e serviços", servicos.length, limitesPlano.catalogo, itens.length);
    const criados = await colServicos.criarLote(itens);
    void registrarLog(
      empresaAtiva.id,
      "importou",
      "catalogo",
      `${criados.length} item(ns) no catálogo`,
      "Importação via planilha CSV concluída.",
    );
    await carregarTudo();
    return criados.length;
  };

  const atualizarServico = async (id: string, dados: Partial<ServicoCatalogo>) => {
    const atual = await colServicos.atualizar(id, dados);
    void registrarLog(atual.empresaId, "editou", "catalogo", atual.nome, "Item do catálogo atualizado.");
    await carregarTudo();
  };

  const removerServico = (id: string) => {
    const alvo = servicos.find((s) => s.id === id);
    void agir(async () => {
      await colServicos.remover(id);
      if (alvo) {
        void registrarLog(alvo.empresaId, "excluiu", "catalogo", alvo.nome, "Item removido do catálogo.");
      }
      await carregarTudo();
    });
  };

  const convidarMembro = async (dados: NovoMembroEquipe) => {
    exigirCota("membros da equipe", membros.length + 1, limitesPlano.membros);
    const criado = await colMembros.criar(dados);
    setMembros((antigos) => [criado, ...antigos]);
    if (modoNuvem) {
      void dispararNotificacaoProposta({ evento: "convite_equipe", membroId: criado.id });
    }
    void registrarLog(
      dados.empresaId,
      "criou",
      "empresa",
      dados.nome,
      `Convite enviado para ${dados.email} (${dados.papel})`,
    );
  };

  const atualizarMembro = async (id: string, dados: Partial<MembroEquipe>) => {
    const atualizado = await colMembros.atualizar(id, dados);
    setMembros((antigos) => antigos.map((m) => (m.id === id ? atualizado : m)));
  };

  const removerMembro = (id: string) => {
    const alvo = membros.find((m) => m.id === id);
    void agir(async () => {
      await colMembros.remover(id);
      setMembros((antigos) => antigos.filter((m) => m.id !== id));
      if (alvo) {
        void registrarLog(
          alvo.empresaId,
          "excluiu",
          "empresa",
          alvo.nome,
          `Acesso revogado (${alvo.email})`,
        );
      }
    });
  };

  if (carregando || !empresaAtiva) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-sm text-[#63666f]">
        Carregando ambiente...
      </main>
    );
  }

  const exigeAssinaturaAtiva = modoNuvem && assinaturaExigePlano(assinatura);
  if (exigeAssinaturaAtiva) {
    const propostasDaEmpresaBloq = propostas.filter((p) => p.empresaId === empresaAtiva.id);
    const clientesDaEmpresaBloq = clientes.filter((c) => c.empresaId === empresaAtiva.id);
    const servicosDaEmpresaBloq = servicos.filter((s) => s.empresaId === empresaAtiva.id);
    const modelosDaEmpresaBloq = modelosProprios.filter((m) => m.empresaId === empresaAtiva.id);
    const logsDaEmpresaBloq = logs.filter((l) => l.empresaId === empresaAtiva.id);
    const membrosDaEmpresaBloq = membros.filter((m) => m.empresaId === empresaAtiva.id);

    return (
      <div
        style={varsDoTema(empresaAtiva.temaPadrao, empresaAtiva.corMarca)}
        className="min-h-screen bg-[var(--app-bg)] text-[var(--ink)]"
      >
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-8">
            <LogoPropostaFlow variante="horizontal" fundo="claro" className="h-7 w-auto" />
            <div className="flex items-center gap-3 text-xs">
              <span className="hidden text-slate-500 sm:inline">{sessao?.user?.email}</span>
              <button
                type="button"
                onClick={() => void sairDaConta()}
                className="rounded-md border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
              >
                Sair da conta
              </button>
            </div>
          </div>
        </header>

        <div className="border-b border-amber-200 bg-amber-50 px-4 py-3.5 text-center text-xs text-amber-900 sm:text-sm">
          {assinatura.status === "cancelada" ? (
            <p>
              <strong>Sua assinatura foi cancelada.</strong> Todas as suas empresas, propostas e
              clientes continuam salvos com segurança. Escolha um plano abaixo para reativar seu
              acesso imediatamente.
            </p>
          ) : (
            <p>
              <strong>Seu período de teste gratuito de 14 dias encerrou.</strong> Escolha um plano
              abaixo (Mensal ou Anual com até 20% OFF) para continuar criando e enviando propostas —
              todo o seu histórico está preservado.
            </p>
          )}
        </div>

        <Suspense
          fallback={
            <main className="p-8 text-center text-sm text-[#63666f]">Carregando planos...</main>
          }
        >
          <Configuracoes
            abaInicial="plano"
            modoBloqueio
            empresa={empresaAtiva}
            empresas={empresas}
            propostas={propostasDaEmpresaBloq}
            todasPropostas={propostas}
            clientes={clientesDaEmpresaBloq}
            servicos={servicosDaEmpresaBloq}
            modelos={modelosDaEmpresaBloq}
            logs={logsDaEmpresaBloq}
            membros={membrosDaEmpresaBloq}
            perfil={perfil}
            assinatura={assinatura}
            contaCriadaEm={sessao?.user?.created_at}
            usuarioEmail={sessao?.user?.email}
            modoNuvem={modoNuvem}
            onSalvarPerfil={salvarPerfil}
            onAtualizarAssinatura={setAssinatura}
            onPreviewEmpresa={previewLocalEmpresa}
            onSalvarEmpresa={atualizarEmpresa}
            onAplicarIdentidadePropostas={aplicarIdentidadeNasPropostas}
            onSelecionarEmpresa={selecionarEmpresa}
            onNovaEmpresa={() => setModalEmpresa(true)}
            onRemoverEmpresa={removerEmpresa}
            onConvidarMembro={convidarMembro}
            onAtualizarMembro={atualizarMembro}
            onRemoverMembro={removerMembro}
            onSair={() => void sairDaConta()}
            conta={{
              propostas: propostas.length,
              clientes: clientes.length,
              servicos: servicos.length,
              modelos: modelosProprios.length,
              membros: membros.length,
              usoIaMes: logs.filter(
                (l) =>
                  l.entidade === "ia" &&
                  new Date(l.criado_em).getTime() >=
                    new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(),
              ).length,
              dados: { clientes, servicos, modelos: modelosProprios, logs, membros },
            }}
          />
        </Suspense>
      </div>
    );
  }

  const propostaAberta = propostas.find((p) => p.id === aberta);
  if (propostaAberta) {
    const empresaDaProposta =
      empresas.find((e) => e.id === propostaAberta.empresaId) ?? empresaAtiva;
    const clientesDaProposta = clientes.filter((c) => c.empresaId === empresaDaProposta.id);
    const servicosDaProposta = servicos.filter((s) => s.empresaId === empresaDaProposta.id);
    return (
      <Editor
        key={propostaAberta.id}
        inicial={propostaAberta}
        empresa={empresaDaProposta}
        clientes={clientesDaProposta}
        servicos={servicosDaProposta}
        onVoltar={() =>
          void agir(async () => {
            await carregarTudo();
            setAberta(null);
          })
        }
        onIrParaMarca={() =>
          void agir(async () => {
            await carregarTudo();
            setAberta(null);
            setAba("marca");
          })
        }
        onSalvarClienteNaBase={criarCliente}
        onSalvarComoModelo={salvarComoModelo}
      />
    );
  }

  const propostasDaEmpresa = propostas.filter((p) => p.empresaId === empresaAtiva.id);
  const clientesDaEmpresa = clientes.filter((c) => c.empresaId === empresaAtiva.id);
  const servicosDaEmpresa = servicos.filter((s) => s.empresaId === empresaAtiva.id);
  const modelosDaEmpresa = modelosProprios.filter((m) => m.empresaId === empresaAtiva.id);
  const logsDaEmpresa = logs.filter((l) => l.empresaId === empresaAtiva.id);
  const membrosDaEmpresa = membros.filter((m) => m.empresaId === empresaAtiva.id);

  const ehFundador =
    modoNuvem && (sessao?.user?.email || "").trim().toLowerCase() === "harolldolima@gmail.com";

  return (
    <>
      <Suspense fallback={<main className="p-8 text-sm text-[#63666f]">Carregando...</main>}>
      <LayoutWorkspace
        empresas={empresas}
        ativa={empresaAtiva}
        aba={aba}
        propostas={propostasDaEmpresa}
        clientes={clientesDaEmpresa}
        servicos={servicosDaEmpresa}
        assinatura={assinatura}
        perfil={perfil}
        ehFundador={ehFundador}
        onMudarAba={setAba}
        onAbrirProposta={setAberta}
        onSelecionarEmpresa={selecionarEmpresa}
        onNovaEmpresa={() => setModalEmpresa(true)}
        onAbrirOnboarding={() => setOnboardingAberto(true)}
        usuarioEmail={sessao?.user?.email}
        modoNuvem={modoNuvem}
        onSair={() => void sairDaConta()}
        erro={erro}
      >
        {aba === "dashboard" && (
          <Dashboard
            empresa={empresaAtiva}
            empresasTotal={empresas.length}
            propostas={propostasDaEmpresa}
            modelos={modelosDaEmpresa}
            servicos={servicosDaEmpresa}
            clientes={clientesDaEmpresa}
            assinatura={assinatura}
            totais={{
              propostas: propostas.length,
              modelos: modelosProprios.length,
              servicos: servicos.length,
              clientes: clientes.length,
            }}
            onAbrirProposta={setAberta}
            onNovaProposta={() => setModalNovaProposta(true)}
            onMudarAba={setAba}
            onAtualizar={() => void carregarTudo()}
          />
        )}

        {aba === "propostas" && (
          <Home
            empresa={empresaAtiva}
            propostas={propostasDaEmpresa}
            modelosProprios={modelosDaEmpresa}
            onNova={(m) => nova(m)}
            onNovaDeModeloProprio={(m) => novaDeModeloProprio(m)}
            onRemoverModeloProprio={removerModeloProprio}
            onAbrir={setAberta}
            onMudarStatus={mudarStatus}
            onDuplicar={duplicar}
            onApagar={apagar}
            onApagarExemplos={apagarExemplos}
            onIrParaMarca={() => setAba("marca")}
          />
        )}

        {aba === "modelos" && (
          <Modelos
            empresa={empresaAtiva}
            modelosProprios={modelosDaEmpresa}
            totalConta={modelosProprios.length}
            limitePlano={limitesPlano.modelos}
            onUsarProprio={(m) => novaDeModeloProprio(m)}
            onUsarBase={(m) => nova(m)}
            onRemoverProprio={removerModeloProprio}
          />
        )}

        {aba === "pipeline" && (
          <Pipeline
            empresa={empresaAtiva}
            propostas={propostasDaEmpresa}
            onAbrir={setAberta}
            onMudarStatus={mudarStatus}
            onNovaProposta={() => setModalNovaProposta(true)}
            onAtualizar={() => void carregarTudo()}
          />
        )}

        {aba === "clientes" && (
          <Clientes
            empresa={empresaAtiva}
            clientes={clientesDaEmpresa}
            propostas={propostasDaEmpresa}
            totalConta={clientes.length}
            limitePlano={limitesPlano.clientes}
            onCriar={criarCliente}
            onImportarLote={importarClientesLote}
            onAtualizar={atualizarCliente}
            onRemover={removerCliente}
            onNovaPropostaParaCliente={(c) => setClienteParaProposta(c)}
          />
        )}

        {aba === "catalogo" && (
          <Catalogo
            empresa={empresaAtiva}
            servicos={servicosDaEmpresa}
            totalConta={servicos.length}
            limitePlano={limitesPlano.catalogo}
            onCriar={criarServico}
            onImportarLote={importarServicosLote}
            onAtualizar={atualizarServico}
            onRemover={removerServico}
          />
        )}

        {aba === "aprovacoes" && (
          <Aprovacoes
            empresa={empresaAtiva}
            propostas={propostasDaEmpresa}
            onAbrirProposta={setAberta}
            onDecidirAprovacao={decidirAprovacao}
            onAtualizar={() => void carregarTudo()}
          />
        )}

        {aba === "insights" && (
          <Insights
            empresa={empresaAtiva}
            propostas={propostasDaEmpresa}
            modelosProprios={modelosDaEmpresa}
            usoIaMes={logs.filter(
              (l) =>
                l.entidade === "ia" &&
                new Date(l.criado_em).getTime() >=
                  new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(),
            ).length}
            limiteIaMes={limitesPlano.geracoesIa}
            onAbrirProposta={setAberta}
            onAtualizar={() => void carregarTudo()}
          />
        )}

        {aba === "logs" && (
          <LogsAcesso
            empresa={empresaAtiva}
            logs={logsDaEmpresa}
            propostas={propostasDaEmpresa}
            usuarioEmail={sessao?.user?.email}
            onAtualizar={() => void carregarTudo()}
          />
        )}

        {aba === "marca" && (
          <Marca
            empresa={empresaAtiva}
            totalPropostas={propostasDaEmpresa.length}
            onPreviewLocal={previewLocalEmpresa}
            onSalvar={atualizarEmpresa}
            onAplicarNasPropostas={aplicarIdentidadeNasPropostas}
          />
        )}

        {aba === "empresas" && (
          <Empresas
            empresas={empresas}
            ativaId={empresaAtiva.id}
            propostas={propostas}
            onSelecionar={(id) => {
              selecionarEmpresa(id);
              setAba("dashboard");
            }}
            onEditarMarca={(id) => {
              selecionarEmpresa(id);
              setAba("marca");
            }}
            onNovaEmpresa={() => setModalEmpresa(true)}
            onRemover={removerEmpresa}
          />
        )}

        {aba === "configuracoes" && (
          <Configuracoes
            empresa={empresaAtiva}
            empresas={empresas}
            propostas={propostasDaEmpresa}
            todasPropostas={propostas}
            clientes={clientesDaEmpresa}
            servicos={servicosDaEmpresa}
            modelos={modelosDaEmpresa}
            logs={logsDaEmpresa}
            membros={membrosDaEmpresa}
            perfil={perfil}
            assinatura={assinatura}
            contaCriadaEm={sessao?.user?.created_at}
            usuarioEmail={sessao?.user?.email}
            modoNuvem={modoNuvem}
            onSalvarPerfil={salvarPerfil}
            onAtualizarAssinatura={setAssinatura}
            onPreviewEmpresa={previewLocalEmpresa}
            onSalvarEmpresa={atualizarEmpresa}
            onAplicarIdentidadePropostas={aplicarIdentidadeNasPropostas}
            onSelecionarEmpresa={selecionarEmpresa}
            onNovaEmpresa={() => setModalEmpresa(true)}
            onRemoverEmpresa={removerEmpresa}
            onConvidarMembro={convidarMembro}
            onAtualizarMembro={atualizarMembro}
            onRemoverMembro={removerMembro}
            onSair={() => void sairDaConta()}
            conta={{
              propostas: propostas.length,
              clientes: clientes.length,
              servicos: servicos.length,
              modelos: modelosProprios.length,
              membros: membros.length,
              usoIaMes: logs.filter(
                (l) =>
                  l.entidade === "ia" &&
                  new Date(l.criado_em).getTime() >=
                    new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime(),
              ).length,
              dados: { clientes, servicos, modelos: modelosProprios, logs, membros },
            }}
          />
        )}

        {aba === "ajuda" && <CentralAjuda onIrParaAba={setAba} />}

        {aba === "fundador" && ehFundador && <PainelFundador />}
      </LayoutWorkspace>
      </Suspense>

      <BotaoSuporteFlutuante
        oculto={perfil.ocultarBotaoFlutuante}
        onIrParaAba={setAba}
        onOcultar={() => void salvarPerfil({ ocultarBotaoFlutuante: true })}
      />

      <NovaEmpresaModal
        aberto={modalEmpresa}
        onFechar={() => setModalEmpresa(false)}
        onCriar={criarEmpresa}
      />

      {onboardingAberto && (
        <OnboardingModal
          aberto
          emailUsuario={sessao?.user?.email}
          onConcluir={concluirOnboarding}
          onPular={() => setOnboardingAberto(false)}
        />
      )}

      <NovaPropostaModal
        aberto={modalNovaProposta || Boolean(clienteParaProposta)}
        empresa={empresaAtiva}
        modelosProprios={modelosDaEmpresa}
        clienteInicial={clienteParaProposta}
        onFechar={() => {
          setModalNovaProposta(false);
          setClienteParaProposta(null);
        }}
        onEscolherBase={(m) => {
          const cli = clienteParaProposta;
          setModalNovaProposta(false);
          setClienteParaProposta(null);
          nova(m, cli);
        }}
        onEscolherProprio={(m) => {
          const cli = clienteParaProposta;
          setModalNovaProposta(false);
          setClienteParaProposta(null);
          novaDeModeloProprio(m, cli);
        }}
        onRemoverProprio={removerModeloProprio}
      />
    </>
  );
}
