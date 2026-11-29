import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { db, modoNuvem } from "./nucleo";
import { supabase } from "./lib/supabase";
import type {
  Cliente,
  Empresa,
  ModeloEmpresa,
  NovaEmpresa,
  NovoCliente,
  NovoModeloEmpresa,
  NovoServico,
  Proposta,
  ServicoCatalogo,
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
import { novoId } from "./lib/util";
import { LayoutWorkspace, type AbaWorkspace } from "./components/LayoutWorkspace";
import { NovaEmpresaModal } from "./components/NovaEmpresaModal";
import { NovaPropostaModal } from "./components/NovaPropostaModal";
import { Auth } from "./telas/Auth";
import { Landing } from "./telas/Landing";
import { PropostaPublica } from "./telas/PropostaPublica";
import { Home } from "./telas/Home";
import { Clientes } from "./telas/Clientes";
import { Catalogo } from "./telas/Catalogo";
import { Editor } from "./telas/Editor";
import { Marca } from "./telas/Marca";
import { Empresas } from "./telas/Empresas";

const colEmpresas = db.colecao<Empresa>("empresas");
const colPropostas = db.colecao<Proposta>("propostas");
const colClientes = db.colecao<Cliente>("clientes");
const colServicos = db.colecao<ServicoCatalogo>("servicos");
const colModelos = db.colecao<ModeloEmpresa>("modelos");

function lerTokenRotaPublica(pathname: string): string | null {
  const match = pathname.match(/^\/p\/([A-Za-z0-9_-]{8,64})\/?$/);
  return match ? match[1] : null;
}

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
    return <PropostaPublica token={tokenPublico} />;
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
    <AppPrivado
      modoAuthInicial={modoAuthInicial}
      onVoltarLanding={() => navegar("/")}
    />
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

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [empresaAtivaId, setEmpresaAtivaId] = useState<string | null>(null);
  const [propostas, setPropostas] = useState<Proposta[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [servicos, setServicos] = useState<ServicoCatalogo[]>([]);
  const [modelosProprios, setModelosProprios] = useState<ModeloEmpresa[]>([]);

  const [aba, setAba] = useState<AbaWorkspace>("propostas");
  const [aberta, setAberta] = useState<string | null>(null);
  const [modalEmpresa, setModalEmpresa] = useState(false);
  const [clienteParaProposta, setClienteParaProposta] = useState<Cliente | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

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
    const [listaEmpresas, listaPropostas, listaClientes, listaServicos, listaModelos] =
      await Promise.all([
        colEmpresas.listar(),
        colPropostas.listar(),
        colClientes.listar(),
        colServicos.listar(),
        colModelos.listar(),
      ]);
    setEmpresas(listaEmpresas);
    setPropostas(listaPropostas);
    setClientes(listaClientes);
    setServicos(listaServicos);
    setModelosProprios(listaModelos);
    return { listaEmpresas, listaPropostas, listaClientes, listaServicos, listaModelos };
  }, []);

  const chaveConta = modoNuvem ? sessao?.user?.id ?? null : "local";

  useEffect(() => {
    if (verificandoAuth) return;
    if (modoNuvem && !sessao) {
      setCarregando(false);
      return;
    }

    let cancelado = false;
    setCarregando(true);
    (async () => {
      try {
        let [listaEmpresas, listaPropostas, listaClientes, listaServicos, listaModelos] =
          await Promise.all([
            colEmpresas.listar(),
            colPropostas.listar(),
            colClientes.listar(),
            colServicos.listar(),
            colModelos.listar(),
          ]);

        if (listaEmpresas.length === 0) {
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
        setEmpresaAtivaId(inicialId);
        salvarEmpresaAtivaId(inicialId);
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
  }, [chaveConta, verificandoAuth]);

  const previewLocalEmpresa = useCallback((atualizada: Empresa) => {
    setEmpresas((antigas) => antigas.map((e) => (e.id === atualizada.id ? atualizada : e)));
  }, []);

  const atualizarEmpresa = useCallback(async (id: string, dados: Partial<Empresa>) => {
    const atualizada = await colEmpresas.atualizar(id, dados);
    setEmpresas((antigas) => antigas.map((e) => (e.id === id ? atualizada : e)));
  }, []);

  const agir = async (fn: () => Promise<void>) => {
    try {
      setErro("");
      await fn();
    } catch {
      setErro("Algo deu errado ao salvar. Tente novamente.");
    }
  };

  if (verificandoAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-sm text-[#63666f]">
        Verificando sessão...
      </main>
    );
  }

  if (modoNuvem && !sessao) {
    return <Auth modoInicial={modoAuthInicial} onVoltarLanding={onVoltarLanding} />;
  }

  const empresaAtiva = empresas.find((e) => e.id === empresaAtivaId) ?? empresas[0] ?? null;

  const selecionarEmpresa = (id: string) => {
    setEmpresaAtivaId(id);
    salvarEmpresaAtivaId(id);
    setAberta(null);
  };

  const sairDaConta = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAberta(null);
  };

  const criarEmpresa = async (dados: NovaEmpresa) => {
    const criada = await colEmpresas.criar(dados);
    await carregarTudo();
    setEmpresaAtivaId(criada.id);
    salvarEmpresaAtivaId(criada.id);
    setAberta(null);
    setAba("propostas");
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
      const criada = await colPropostas.criar(
        novaProposta(modelo, empresaAtiva, {
          sequencia,
          status: "rascunho",
          cliente: cliente ?? undefined,
        }),
      );
      await carregarTudo();
      setAberta(criada.id);
    });
  };

  const novaDeModeloProprio = (modelo: ModeloEmpresa, cliente?: Cliente | null) => {
    if (!empresaAtiva) return;
    const sequencia = propostas.filter((p) => p.empresaId === empresaAtiva.id).length + 1;
    void agir(async () => {
      const criada = await colPropostas.criar(
        novaPropostaDeModeloProprio(modelo, empresaAtiva, {
          sequencia,
          cliente: cliente ?? undefined,
        }),
      );
      await carregarTudo();
      setAberta(criada.id);
    });
  };

  const salvarComoModelo = async (dados: NovoModeloEmpresa) => {
    await colModelos.criar(dados);
    await carregarTudo();
  };

  const removerModeloProprio = (id: string) => {
    void agir(async () => {
      await colModelos.remover(id);
      await carregarTudo();
    });
  };

  const mudarStatus = (id: string, status: StatusProposta) => {
    void agir(async () => {
      const atualizada = await colPropostas.atualizar(id, { status });
      setPropostas((lista) => lista.map((p) => (p.id === id ? atualizada : p)));
    });
  };

  const duplicar = (origem: Proposta) => {
    const sequencia = propostas.filter((p) => p.empresaId === origem.empresaId).length + 1;
    void agir(async () => {
      const { id: _id, criado_em: _c, atualizado_em: _a, ...resto } = origem;
      const criada = await colPropostas.criar({
        ...resto,
        codigo: gerarCodigoProposta(sequencia),
        status: "rascunho",
        titulo: `${origem.titulo || "Proposta"} (cópia)`,
        emitida_em: new Date().toLocaleDateString("sv-SE"),
        itens: origem.itens.map((i) => ({ ...i, id: novoId() })),
        exemplo: false,
      });
      await carregarTudo();
      setAberta(criada.id);
    });
  };

  const apagar = (id: string) =>
    agir(async () => {
      await colPropostas.remover(id);
      await carregarTudo();
    });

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
    await colClientes.criar(dados);
    await carregarTudo();
  };

  const atualizarCliente = async (id: string, dados: Partial<Cliente>) => {
    await colClientes.atualizar(id, dados);
    await carregarTudo();
  };

  const removerCliente = (id: string) =>
    void agir(async () => {
      await colClientes.remover(id);
      await carregarTudo();
    });

  const criarServico = async (dados: NovoServico) => {
    await colServicos.criar(dados);
    await carregarTudo();
  };

  const atualizarServico = async (id: string, dados: Partial<ServicoCatalogo>) => {
    await colServicos.atualizar(id, dados);
    await carregarTudo();
  };

  const removerServico = (id: string) =>
    void agir(async () => {
      await colServicos.remover(id);
      await carregarTudo();
    });

  if (carregando || !empresaAtiva) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white text-sm text-[#63666f]">
        Carregando ambiente...
      </main>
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
            setAba("propostas");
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

  return (
    <>
      <LayoutWorkspace
        empresas={empresas}
        ativa={empresaAtiva}
        aba={aba}
        onMudarAba={setAba}
        onSelecionarEmpresa={selecionarEmpresa}
        onNovaEmpresa={() => setModalEmpresa(true)}
        usuarioEmail={sessao?.user?.email}
        modoNuvem={modoNuvem}
        onSair={() => void sairDaConta()}
        erro={erro}
      >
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

        {aba === "clientes" && (
          <Clientes
            empresa={empresaAtiva}
            clientes={clientesDaEmpresa}
            propostas={propostasDaEmpresa}
            onCriar={criarCliente}
            onAtualizar={atualizarCliente}
            onRemover={removerCliente}
            onNovaPropostaParaCliente={(c) => setClienteParaProposta(c)}
          />
        )}

        {aba === "catalogo" && (
          <Catalogo
            empresa={empresaAtiva}
            servicos={servicosDaEmpresa}
            onCriar={criarServico}
            onAtualizar={atualizarServico}
            onRemover={removerServico}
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
              setAba("propostas");
            }}
            onEditarMarca={(id) => {
              selecionarEmpresa(id);
              setAba("marca");
            }}
            onNovaEmpresa={() => setModalEmpresa(true)}
            onRemover={removerEmpresa}
          />
        )}
      </LayoutWorkspace>

      <NovaEmpresaModal
        aberto={modalEmpresa}
        onFechar={() => setModalEmpresa(false)}
        onCriar={criarEmpresa}
      />

      <NovaPropostaModal
        aberto={Boolean(clienteParaProposta)}
        empresa={empresaAtiva}
        modelosProprios={modelosDaEmpresa}
        clienteInicial={clienteParaProposta}
        onFechar={() => setClienteParaProposta(null)}
        onEscolherBase={(m) => {
          const cli = clienteParaProposta;
          setClienteParaProposta(null);
          nova(m, cli);
        }}
        onEscolherProprio={(m) => {
          const cli = clienteParaProposta;
          setClienteParaProposta(null);
          novaDeModeloProprio(m, cli);
        }}
        onRemoverProprio={removerModeloProprio}
      />
    </>
  );
}
