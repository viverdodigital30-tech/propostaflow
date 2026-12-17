import { useEffect, useState } from "react";
import {
  Bell,
  Building2,
  Check,
  Copy,
  CreditCard,
  Crown,
  Download,
  ExternalLink,
  Globe,
  KeyRound,
  Layers,
  Loader2,
  MapPin,
  MessageCircle,
  Palette,
  Plus,
  QrCode,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { arquivos } from "../nucleo";
import { supabase } from "../lib/supabase";
import { avaliarForcaSenha, excluirContaDefinitivamente, verificarSenhaVazada } from "../lib/seguranca";
import { extrairCoresDaLogo } from "../lib/extrairCores";
import { gerarSlug, nomeDoSegmento, SEGMENTOS } from "../lib/empresas";
import { CORES_MARCA, hexValido, TEMAS } from "../lib/temas";
import { brl, totalFinal } from "../lib/util";
import {
  cancelarAssinaturaSyncPay,
  contaPermiteDominioCustomizado,
  contaPermiteWhiteLabel,
  cotasDaAssinatura,
  criarCobrancaSyncPay,
  formatarCpfCnpj,
  formatarTelefoneBr,
  garantirPlanosSyncPay,
  gerarLinkWhatsApp,
  type PlanoPago,
  PRECOS_PLANOS,
  rotuloPlanoTopbar,
  sincronizarCobrancaSyncPay,
  validarCupomPromocional,
} from "../lib/assinatura";
import { rastrearCompraConfirmada, rastrearInicioCheckout } from "../lib/rastreamento";
import type {
  ArtigoMarca,
  AssinaturaConta,
  CicloAssinatura,
  Cliente,
  Empresa,
  EstiloCardMarca,
  EstiloFonte,
  FormaPagamentoSyncPay,
  LogAtividade,
  MembroEquipe,
  ModeloEmpresa,
  NovoMembroEquipe,
  PapelMembro,
  PerfilConta,
  PreferenciaCanalNotificacao,
  Proposta,
  SegmentoId,
  ServicoCatalogo,
  StatusMembro,
  TemaId,
} from "../lib/tipos";
import { AvatarEmpresa } from "../components/AvatarEmpresa";

export type SubAbaConfig =
  | "conta"
  | "seguranca"
  | "notificacoes"
  | "empresa"
  | "branding"
  | "whitelabel"
  | "workspaces"
  | "equipe"
  | "plano";

type Props = {
  abaInicial?: SubAbaConfig;
  modoBloqueio?: boolean;
  empresa: Empresa;
  empresas: Empresa[];
  propostas: Proposta[];
  todasPropostas: Proposta[];
  clientes: Cliente[];
  servicos: ServicoCatalogo[];
  modelos: ModeloEmpresa[];
  logs: LogAtividade[];
  membros: MembroEquipe[];
  perfil: PerfilConta;
  assinatura: AssinaturaConta;
  contaCriadaEm?: string;
  usuarioEmail?: string | null;
  modoNuvem: boolean;
  onSalvarPerfil: (dados: Partial<PerfilConta>) => Promise<void>;
  onAtualizarAssinatura: (assinatura: AssinaturaConta) => void;
  onPreviewEmpresa: (empresa: Empresa) => void;
  onSalvarEmpresa: (id: string, dados: Partial<Empresa>) => Promise<void>;
  onAplicarIdentidadePropostas: (empresa: Empresa) => Promise<number>;
  onSelecionarEmpresa: (id: string) => void;
  onNovaEmpresa: () => void;
  onRemoverEmpresa: (id: string) => void;
  onConvidarMembro: (dados: NovoMembroEquipe) => Promise<void>;
  onAtualizarMembro: (id: string, dados: Partial<MembroEquipe>) => Promise<void>;
  onRemoverMembro: (id: string) => void;
  onSair?: () => void;
  conta: {
    propostas: number;
    clientes: number;
    servicos: number;
    modelos: number;
    membros: number;
    usoIaMes: number;
    dados: {
      clientes: Cliente[];
      servicos: ServicoCatalogo[];
      modelos: ModeloEmpresa[];
      logs: LogAtividade[];
      membros: MembroEquipe[];
    };
  };
};

const EVENTOS_NOTIFICACAO: { id: string; titulo: string; descricao: string }[] = [
  {
    id: "proposta_aberta",
    titulo: "Proposta visualizada pelo cliente",
    descricao: "Aviso imediato quando o link público for aberto.",
  },
  {
    id: "aceite_digital",
    titulo: "Aceite digital confirmado",
    descricao: "Confirmação quando o cliente assinar digitalmente a proposta.",
  },
  {
    id: "aprovacao_interna",
    titulo: "Equipe e aprovações internas",
    descricao: "Solicitações de desconto e pareceres da gestão.",
  },
  {
    id: "convites_equipe",
    titulo: "Novos membros e acessos",
    descricao: "Entrada de convidados e alterações de permissão.",
  },
  {
    id: "cobranca_assinatura",
    titulo: "Cobranças e faturas",
    descricao: "Recibos, renovação de ciclo e comprovantes fiscais.",
  },
  {
    id: "alerta_cotas_80",
    titulo: "Alerta de limite operacional (80%)",
    descricao: "Aviso preventivo quando uma cota atingir 80% da capacidade.",
  },
];

const ROTULO_PAPEL: Record<PapelMembro, { nome: string; desc: string }> = {
  admin: { nome: "Administrador", desc: "Acesso total a configurações, equipe e cobrança." },
  gestor: { nome: "Gestor Comercial", desc: "Aprova propostas, vê insights e gerencia catálogo." },
  vendedor: { nome: "Vendedor", desc: "Cria e envia propostas, cadastra clientes." },
  leitor: { nome: "Visualizador", desc: "Consulta pipeline e relatórios sem editar." },
};

export function Configuracoes({
  abaInicial = "conta",
  modoBloqueio = false,
  empresa,
  empresas,
  propostas,
  todasPropostas,
  clientes,
  servicos,
  modelos,
  logs,
  membros,
  perfil,
  assinatura,
  contaCriadaEm,
  usuarioEmail,
  modoNuvem,
  onSalvarPerfil,
  onAtualizarAssinatura,
  onPreviewEmpresa,
  onSalvarEmpresa,
  onAplicarIdentidadePropostas,
  onSelecionarEmpresa,
  onNovaEmpresa,
  onRemoverEmpresa,
  onConvidarMembro,
  onAtualizarMembro,
  onRemoverMembro,
  onSair,
  conta,
}: Props) {
  const [subAba, setSubAba] = useState<SubAbaConfig>(abaInicial);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  // Estado Minha Conta
  const [nomeExibicao, setNomeExibicao] = useState(perfil.nomeExibicao);
  const [telConta, setTelConta] = useState(perfil.telefone);
  const [nascimento, setNascimento] = useState(perfil.dataNascimento);
  const [avatarUrl, setAvatarUrl] = useState(perfil.avatarUrl);
  const [ocultarFlutuante, setOcultarFlutuante] = useState(perfil.ocultarBotaoFlutuante);
  const [novidadesEmail, setNovidadesEmail] = useState(perfil.receberNovidadesEmail);
  const [resumoSemanal, setResumoSemanal] = useState(perfil.resumoSemanalEmail);

  // Segurança
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmaSenha, setConfirmaSenha] = useState("");
  const [novoEmail, setNovoEmail] = useState(usuarioEmail || "");
  const [confirmacaoExclusao, setConfirmacaoExclusao] = useState("");

  // Empresa & Branding
  const [empForm, setEmpForm] = useState<Empresa>(empresa);
  const [hexTexto, setHexTexto] = useState(empresa.corMarca);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [extraindoCores, setExtraindoCores] = useState(false);
  const [paletaSugerida, setPaletaSugerida] = useState<string[]>([]);

  // Equipe
  const [buscaMembro, setBuscaMembro] = useState("");
  const [filtroPapel, setFiltroPapel] = useState<string>("todos");
  const [filtroStatusMembro, setFiltroStatusMembro] = useState<string>("todos");
  const [modalConvite, setModalConvite] = useState(false);
  const [conviteNome, setConviteNome] = useState("");
  const [conviteEmail, setConviteEmail] = useState("");
  const [convitePapel, setConvitePapel] = useState<PapelMembro>("vendedor");

  // White Label & Plano (Sync Pay)
  const [dominioCustom, setDominioCustom] = useState(`propostas.${empresa.slug}.com.br`);
  const [codigoPromo, setCodigoPromo] = useState(perfil.codigoResgatado || "");
  const [cicloSelecionado, setCicloSelecionado] = useState<CicloAssinatura>(
    assinatura.ciclo || "anual",
  );
  const [modalCheckoutPlano, setModalCheckoutPlano] = useState<PlanoPago | null>(null);
  const [nomePagador, setNomePagador] = useState(
    perfil.nomeExibicao || empresa.nome || "",
  );
  const [cpfCnpjPagador, setCpfCnpjPagador] = useState(
    formatarCpfCnpj(assinatura.cpfCnpj || empresa.documento || ""),
  );
  const [telefonePagador, setTelefonePagador] = useState(
    formatarTelefoneBr(assinatura.telefone || perfil.telefone || empresa.telefoneComercial || ""),
  );
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamentoSyncPay>("PIX");
  const [pixAtivo, setPixAtivo] = useState<{
    code: string;
    qr: string;
    valor: number;
    planoNome: string;
  } | null>(null);
  const [pixCopiado, setPixCopiado] = useState(false);
  const [processandoCobranca, setProcessandoCobranca] = useState(false);
  const [sincronizandoFatura, setSincronizandoFatura] = useState(false);
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false);
  const [cupomDigitado, setCupomDigitado] = useState("");
  const [cupomAplicado, setCupomAplicado] = useState<{
    codigo: string;
    percentualDesconto: number;
    descricao: string;
  } | null>(null);
  const [validandoCupom, setValidandoCupom] = useState(false);
  const [erroCupom, setErroCupom] = useState("");

  useEffect(() => {
    setEmpForm(empresa);
    setHexTexto(empresa.corMarca);
    setDominioCustom(`propostas.${empresa.slug}.com.br`);
    setPaletaSugerida([]);
  }, [empresa.id]);

  useEffect(() => {
    setNomeExibicao(perfil.nomeExibicao);
    setTelConta(perfil.telefone);
    setNascimento(perfil.dataNascimento);
    setAvatarUrl(perfil.avatarUrl);
    setOcultarFlutuante(perfil.ocultarBotaoFlutuante);
    setNovidadesEmail(perfil.receberNovidadesEmail);
    setResumoSemanal(perfil.resumoSemanalEmail);
    setCodigoPromo(perfil.codigoResgatado || "");
  }, [perfil]);

  const notificarSucesso = (texto: string) => {
    setErro("");
    setAviso(texto);
    setTimeout(() => setAviso(""), 3800);
  };

  const salvarConta = async (ev: React.FormEvent) => {
    ev.preventDefault();
    try {
      setSalvando(true);
      await onSalvarPerfil({
        nomeExibicao: nomeExibicao.trim(),
        telefone: telConta.trim(),
        dataNascimento: nascimento,
        avatarUrl,
        ocultarBotaoFlutuante: ocultarFlutuante,
        receberNovidadesEmail: novidadesEmail,
        resumoSemanalEmail: resumoSemanal,
      });
      notificarSucesso("Preferências da conta salvas com sucesso.");
    } catch {
      setErro("Não foi possível salvar os dados da conta.");
    } finally {
      setSalvando(false);
    }
  };

  const uploadAvatar = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const { url } = await arquivos.enviar(file);
      setAvatarUrl(url);
      await onSalvarPerfil({ avatarUrl: url });
      notificarSucesso("Foto de perfil atualizada.");
    } catch (e: any) {
      setErro(e?.message || "Erro ao enviar imagem.");
    } finally {
      ev.target.value = "";
    }
  };

  const alterarSenha = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const forca = avaliarForcaSenha(novaSenha);
    if (!forca.valida) {
      setErro(forca.mensagemErro);
      return;
    }
    if (novaSenha !== confirmaSenha) {
      setErro("A confirmação da senha não confere.");
      return;
    }
    const vazada = await verificarSenhaVazada(novaSenha);
    if (vazada) {
      setErro(
        "Esta senha já apareceu em vazamentos públicos de dados. Escolha uma senha exclusiva.",
      );
      return;
    }
    if (!modoNuvem || !supabase) {
      notificarSucesso("Modo local ativo: autenticação gerenciada no navegador.");
      setNovaSenha("");
      setConfirmaSenha("");
      return;
    }
    try {
      setSalvando(true);
      const senhaSegura = novaSenha;
      setNovaSenha("");
      setConfirmaSenha("");
      const { error } = await supabase.auth.updateUser({ password: senhaSegura });
      if (error) throw error;
      notificarSucesso("Senha atualizada com hash irreversível Bcrypt.");
    } catch (e: any) {
      setErro(e?.message || "Não foi possível alterar a senha.");
    } finally {
      setSalvando(false);
    }
  };

  const alterarEmail = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!novoEmail.trim()) return;
    if (!modoNuvem || !supabase) {
      notificarSucesso("Modo local ativo: nenhum e-mail remoto vinculado.");
      return;
    }
    try {
      setSalvando(true);
      const { error } = await supabase.auth.updateUser({ email: novoEmail.trim() });
      if (error) throw error;
      notificarSucesso("Enviamos um link de confirmação para o novo e-mail.");
    } catch (e: any) {
      setErro(e?.message || "Não foi possível solicitar troca de e-mail.");
    } finally {
      setSalvando(false);
    }
  };

  const exportarDadosLgpd = () => {
    const pacote = {
      exportadoEm: new Date().toISOString(),
      plataforma: "PropostaFlow",
      usuarioEmail: usuarioEmail || "local",
      perfil,
      empresas,
      propostas: todasPropostas,
      clientes: conta.dados.clientes,
      catalogo: conta.dados.servicos,
      modelos: conta.dados.modelos,
      membros: conta.dados.membros,
      logsAtividade: conta.dados.logs,
    };
    const blob = new Blob([JSON.stringify(pacote, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `propostaflow-dados-lgpd-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notificarSucesso("Arquivo completo de portabilidade LGPD (JSON) baixado.");
  };

  const encerrarContaDefinitivamente = async () => {
    if (!window.confirm("Confirma a exclusão definitiva da conta e de todos os dados? Não há como desfazer.")) return;
    try {
      setSalvando(true);
      setErro("");
      if (modoNuvem) {
        const r = await excluirContaDefinitivamente();
        if (!r.ok) {
          setErro(r.erro || "Não foi possível excluir a conta agora.");
          return;
        }
      }
      localStorage.clear();
      if (onSair) onSair();
      else window.location.href = "/";
    } finally {
      setSalvando(false);
    }
  };

  const solicitarDominio = async () => {
    const dominio = dominioCustom.trim().toLowerCase();
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(dominio)) {
      setErro("Informe um domínio válido, por exemplo propostas.suaempresa.com.br.");
      return;
    }
    try {
      setSalvando(true);
      await onSalvarEmpresa(empresa.id, { dominioCustomizado: dominio });
      notificarSucesso(
        `Domínio ${dominio} registrado. Nossa equipe fará a ativação: crie um CNAME apontando para cname.vercel-dns.com e avise o suporte pelo WhatsApp.`,
      );
    } catch {
      setErro("Não foi possível registrar o domínio agora.");
    } finally {
      setSalvando(false);
    }
  };

  const lerCanalNotif = (eventoId: string): PreferenciaCanalNotificacao => {
    return (
      perfil.preferenciasNotificacao?.[eventoId] ?? {
        plataforma: true,
        email: true,
      }
    );
  };

  const alternarCanalNotif = async (
    eventoId: string,
    canal: keyof PreferenciaCanalNotificacao,
  ) => {
    const atualEvento = lerCanalNotif(eventoId);
    const proximoMapa = {
      ...(perfil.preferenciasNotificacao || {}),
      [eventoId]: {
        ...atualEvento,
        [canal]: !atualEvento[canal],
      },
    };
    await onSalvarPerfil({ preferenciasNotificacao: proximoMapa });
    notificarSucesso("Preferência de notificação atualizada.");
  };

  const atualizarCampoEmpresa = (patch: Partial<Empresa>) => {
    const proxima: Empresa = {
      ...empForm,
      ...patch,
      slug: patch.nome !== undefined ? gerarSlug(patch.nome) : empForm.slug,
      exemplo: false,
    };
    setEmpForm(proxima);
    onPreviewEmpresa(proxima);
  };

  const buscarCepViaCep = async () => {
    const limpo = (empForm.cep || "").replace(/\D/g, "");
    if (limpo.length !== 8) {
      setErro("Informe um CEP válido com 8 números.");
      return;
    }
    try {
      setBuscandoCep(true);
      setErro("");
      const resp = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
      const dados = await resp.json();
      if (dados.erro) {
        setErro("CEP não encontrado nos Correios.");
        return;
      }
      const ruaBairro = [dados.logradouro, dados.bairro].filter(Boolean).join(" - ");
      const cidadeUf = [dados.localidade, dados.uf].filter(Boolean).join(", ");
      atualizarCampoEmpresa({
        cep: `${limpo.slice(0, 5)}-${limpo.slice(5)}`,
        endereco: ruaBairro || empForm.endereco,
        cidade: cidadeUf || empForm.cidade,
      });
      notificarSucesso("Endereço preenchido automaticamente pelo CEP.");
    } catch {
      setErro("Não foi possível consultar o ViaCEP agora. Preencha manualmente.");
    } finally {
      setBuscandoCep(false);
    }
  };

  const salvarDadosEmpresa = async (ev?: React.FormEvent) => {
    ev?.preventDefault();
    try {
      setSalvando(true);
      const { id, criado_em, atualizado_em, ...resto } = empForm;
      await onSalvarEmpresa(id, resto);
      notificarSucesso(`Dados de ${empForm.nome} salvos com sucesso.`);
    } catch {
      setErro("Não foi possível salvar os dados da empresa.");
    } finally {
      setSalvando(false);
    }
  };

  const aplicarEmTodasPropostas = async () => {
    try {
      setSalvando(true);
      const { id, criado_em, atualizado_em, ...resto } = empForm;
      await onSalvarEmpresa(id, resto);
      const qtd = await onAplicarIdentidadePropostas(empForm);
      notificarSucesso(
        qtd === 0
          ? "Identidade salva. Nenhuma proposta existente para sincronizar."
          : `Identidade e rodapé aplicados em ${qtd} proposta(s).`,
      );
    } catch {
      setErro("Não foi possível sincronizar propostas.");
    } finally {
      setSalvando(false);
    }
  };

  const uploadLogoBranding = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const { url } = await arquivos.enviar(file);
      atualizarCampoEmpresa({ logoUrl: url });
      const cores = await extrairCoresDaLogo(url);
      if (cores.length > 0) setPaletaSugerida(cores);
      notificarSucesso("Logotipo carregado. Clique em Salvar para confirmar.");
    } catch (e: any) {
      setErro(e?.message || "Erro ao enviar logotipo.");
    } finally {
      ev.target.value = "";
    }
  };

  const obterCoresComIa = async () => {
    if (!empForm.logoUrl) {
      setErro("Envie primeiro o logotipo da empresa para extrair as cores.");
      return;
    }
    try {
      setExtraindoCores(true);
      setErro("");
      const cores = await extrairCoresDaLogo(empForm.logoUrl);
      if (cores.length === 0) {
        setErro("Não foi possível extrair cores desta imagem. Escolha uma cor abaixo.");
        return;
      }
      setPaletaSugerida(cores);
      setHexTexto(cores[0]);
      atualizarCampoEmpresa({ corMarca: cores[0] });
      notificarSucesso(`Paleta extraída da logo (${cores.length} tons identificados).`);
    } finally {
      setExtraindoCores(false);
    }
  };

  const enviarConviteMembro = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!conviteEmail.trim()) return;
    try {
      setSalvando(true);
      await onConvidarMembro({
        empresaId: empresa.id,
        nome: conviteNome.trim() || conviteEmail.split("@")[0],
        email: conviteEmail.trim().toLowerCase(),
        papel: convitePapel,
        status: "pendente",
      });
      setModalConvite(false);
      setConviteNome("");
      setConviteEmail("");
      setConvitePapel("vendedor");
      notificarSucesso("Convite registrado para a equipe.");
    } catch {
      setErro("Não foi possível registrar o convite.");
    } finally {
      setSalvando(false);
    }
  };

  const resgatarCodigo = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!codigoPromo.trim()) return;
    await onSalvarPerfil({ codigoResgatado: codigoPromo.trim().toUpperCase() });
    notificarSucesso(`Código "${codigoPromo.trim().toUpperCase()}" vinculado à conta.`);
  };

  const abrirCheckoutPlano = (plano: PlanoPago, cicloEscolhido?: CicloAssinatura) => {
    setErro("");
    setPixAtivo(null);
    setPixCopiado(false);
    setErroCupom("");
    setCupomDigitado("");
    setCupomAplicado(null);
    const cicloUsar = cicloEscolhido || cicloSelecionado;
    if (cicloEscolhido) {
      setCicloSelecionado(cicloEscolhido);
    }
    const precoInfo = PRECOS_PLANOS[plano];
    rastrearInicioCheckout({
      plano,
      ciclo: cicloUsar,
      valor: cicloUsar === "anual" ? precoInfo.anualTotal : precoInfo.mensal,
    });
    setNomePagador(perfil.nomeExibicao || empresa.nome || "");
    setCpfCnpjPagador(formatarCpfCnpj(assinatura.cpfCnpj || empresa.documento || ""));
    setTelefonePagador(
      formatarTelefoneBr(assinatura.telefone || perfil.telefone || empresa.telefoneComercial || ""),
    );
    setModalCheckoutPlano(plano);
  };

  useEffect(() => {
    if (subAba === "plano" && modoNuvem) {
      void garantirPlanosSyncPay();
    }
  }, [subAba, modoNuvem]);

  const reabrirPixPendente = () => {
    if (!assinatura.syncpayPixCode) return;
    setErro("");
    setPixCopiado(false);
    const planoRef: PlanoPago =
      assinatura.plano === "enterprise"
        ? "enterprise"
        : assinatura.plano === "pro"
          ? "pro"
          : "starter";
    setModalCheckoutPlano(planoRef);
    setPixAtivo({
      code: assinatura.syncpayPixCode,
      qr: assinatura.syncpayPixQr || "",
      valor: assinatura.valor,
      planoNome: PRECOS_PLANOS[planoRef].nome,
    });
  };

  const copiarCodigoPix = async (codigo: string) => {
    try {
      await navigator.clipboard.writeText(codigo);
      setPixCopiado(true);
      setTimeout(() => setPixCopiado(false), 2600);
    } catch {
      setErro("Não foi possível copiar automaticamente. Selecione o código acima.");
    }
  };

  const aplicarCupomCheckout = async () => {
    const cod = cupomDigitado.trim().toUpperCase();
    if (!cod) return;
    setErroCupom("");
    setValidandoCupom(true);
    try {
      const res = await validarCupomPromocional(cod);
      if (!res.ok || !res.cupom) {
        setCupomAplicado(null);
        setErroCupom(res.erro || "Cupom inválido ou expirado.");
        return;
      }
      setCupomAplicado(res.cupom);
    } finally {
      setValidandoCupom(false);
    }
  };

  const confirmarCobrancaSyncPay = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!modalCheckoutPlano) return;
    if (!modoNuvem) {
      setErro("Conecte sua conta na nuvem para emitir cobranças via Sync Pay.");
      return;
    }
    setErro("");
    setProcessandoCobranca(true);
    try {
      const res = await criarCobrancaSyncPay({
        plano: modalCheckoutPlano,
        ciclo: cicloSelecionado,
        cpfCnpj: cpfCnpjPagador,
        nome: nomePagador,
        telefone: telefonePagador,
        formaPagamento,
        codigoCupom: cupomAplicado?.codigo,
        contaCriadaEm,
      });
      if (!res.ok || !res.assinatura) {
        setErro(res.erro || "Não foi possível gerar a cobrança na Sync Pay.");
        return;
      }
      onAtualizarAssinatura(res.assinatura);

      if (res.modo === "pix" && res.pixCode) {
        const info = PRECOS_PLANOS[modalCheckoutPlano];
        setPixAtivo({
          code: res.pixCode,
          qr: res.pixQr || "",
          valor:
            res.valorCobrado ??
            (cicloSelecionado === "anual" ? info.anualTotal : info.mensal),
          planoNome: info.nome,
        });
        return;
      }

      setModalCheckoutPlano(null);
      notificarSucesso(
        "Link de assinatura Sync Pay gerado! Conclua o pagamento no checkout seguro para ativação automática.",
      );
      if (res.faturaUrl) {
        window.open(res.faturaUrl, "_blank", "noopener,noreferrer");
      }
    } finally {
      setProcessandoCobranca(false);
    }
  };

  const verificarPagamentoSyncPay = async (silencioso = false) => {
    if (!silencioso) {
      setErro("");
      setSincronizandoFatura(true);
    }
    try {
      const res = await sincronizarCobrancaSyncPay(contaCriadaEm);
      if (!res.ok || !res.assinatura) {
        if (!silencioso) {
          setErro(res.erro || "Não foi possível consultar o status na Sync Pay.");
        }
        return;
      }
      onAtualizarAssinatura(res.assinatura);
      if (res.pago || res.assinatura.status === "ativa") {
        if (res.assinatura.valor > 0) {
          rastrearCompraConfirmada({
            plano: res.assinatura.plano,
            ciclo: res.assinatura.ciclo,
            valor: res.assinatura.valor,
            referencia:
              res.assinatura.syncpayIdentifier ||
              res.assinatura.syncpaySubscriptionToken ||
              res.assinatura.id,
          });
        }
        setPixAtivo(null);
        setModalCheckoutPlano(null);
        notificarSucesso("Pagamento confirmado via Sync Pay! Seu plano e todas as cotas já estão ativos.");
      } else if (!silencioso) {
        notificarSucesso("Consulta concluída: a Sync Pay ainda aguarda a confirmação do pagamento.");
      }
    } finally {
      if (!silencioso) setSincronizandoFatura(false);
    }
  };

  useEffect(() => {
    if (!pixAtivo || !modoNuvem) return;
    const timer = window.setInterval(() => {
      void verificarPagamentoSyncPay(true);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [pixAtivo, modoNuvem]);

  const executarCancelamentoAssinatura = async () => {
    setErro("");
    setProcessandoCobranca(true);
    try {
      const res = await cancelarAssinaturaSyncPay(contaCriadaEm);
      if (!res.ok || !res.assinatura) {
        setErro(res.erro || "Não foi possível cancelar a assinatura agora.");
        return;
      }
      onAtualizarAssinatura(res.assinatura);
      setConfirmandoCancelamento(false);
      notificarSucesso(
        "Assinatura cancelada. Seus dados continuam salvos e você pode assinar um novo plano abaixo quando quiser.",
      );
    } finally {
      setProcessandoCobranca(false);
    }
  };

  const cotasAtuais = cotasDaAssinatura(assinatura);
  const podeWhiteLabel = contaPermiteWhiteLabel(assinatura);
  const podeDominio = contaPermiteDominioCustomizado(assinatura);

  const membrosFiltrados = membros.filter((m) => {
    if (filtroPapel !== "todos" && m.papel !== filtroPapel) return false;
    if (filtroStatusMembro !== "todos" && m.status !== filtroStatusMembro) return false;
    const q = buscaMembro.trim().toLowerCase();
    if (!q) return true;
    return m.nome.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
  });

  const estiloCardAtual: Required<EstiloCardMarca> = {
    raio: empForm.estiloCard?.raio ?? "medio",
    borda: empForm.estiloCard?.borda ?? "suave",
    sombra: empForm.estiloCard?.sombra ?? "sutil",
  };

  const menuPessoal: { id: SubAbaConfig; rotulo: string; Icone: typeof User }[] = modoBloqueio
    ? [{ id: "seguranca", rotulo: "Segurança & LGPD", Icone: Shield }]
    : [
        { id: "conta", rotulo: "Minha Conta", Icone: User },
        { id: "seguranca", rotulo: "Segurança & LGPD", Icone: Shield },
        { id: "notificacoes", rotulo: "Notificações", Icone: Bell },
      ];

  const menuOrganizacao: { id: SubAbaConfig; rotulo: string; Icone: typeof Building2 }[] =
    modoBloqueio
      ? [{ id: "plano", rotulo: "Plano & Cobrança", Icone: CreditCard }]
      : [
          { id: "empresa", rotulo: "Dados da Empresa", Icone: Building2 },
          { id: "branding", rotulo: "Branding", Icone: Palette },
          { id: "whitelabel", rotulo: "White Label", Icone: Globe },
          { id: "workspaces", rotulo: "Áreas de Trabalho", Icone: Layers },
          { id: "equipe", rotulo: "Equipe & Convites", Icone: Users },
          { id: "plano", rotulo: "Plano & Cobrança", Icone: CreditCard },
        ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-9">
      <header className="border-b border-[var(--border-soft)] pb-5">
        <h1 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
          Configurações
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-dim)]">
          Gerencie sua conta pessoal, segurança LGPD, branding, membros e plano de{" "}
          <strong className="font-medium text-[var(--ink)]">{empresa.nome}</strong>.
        </p>
      </header>

      {aviso && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-600">
          <Check size={14} />
          <span>{aviso}</span>
        </div>
      )}

      {erro && (
        <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600">
          {erro}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="w-full shrink-0 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-3 lg:w-60">
          <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-dim)]">
            Pessoal
          </p>
          <div className="space-y-0.5">
            {menuPessoal.map(({ id, rotulo, Icone }) => {
              const ativa = subAba === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubAba(id)}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-xs transition-colors ${
                    ativa
                      ? "bg-[var(--paper-2)] font-semibold text-[var(--ink)]"
                      : "text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icone size={15} style={ativa ? { color: "var(--accent-text)" } : undefined} />
                  <span>{rotulo}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-dim)]">
            Organização
          </p>
          <div className="space-y-0.5">
            {menuOrganizacao.map(({ id, rotulo, Icone }) => {
              const ativa = subAba === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubAba(id)}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-xs transition-colors ${
                    ativa
                      ? "bg-[var(--paper-2)] font-semibold text-[var(--ink)]"
                      : "text-[var(--ink-dim)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icone size={15} style={ativa ? { color: "var(--accent-text)" } : undefined} />
                  <span>{rotulo}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {subAba === "conta" && (
            <form
              onSubmit={salvarConta}
              className="space-y-6 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6"
            >
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">Minha Conta</h2>
                <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                  Informações pessoais do seu perfil e preferências de interface.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 border-y border-[var(--border-soft)] py-4">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Foto do perfil"
                    className="h-14 w-14 rounded-full border border-[var(--border-soft)] object-cover"
                  />
                ) : (
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-full text-base font-bold text-[var(--on-accent)]"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    {(nomeExibicao || usuarioEmail || "PF").slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]">
                      <Upload size={13} />
                      <span>{avatarUrl ? "Trocar foto" : "Enviar foto"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={uploadAvatar}
                        className="hidden"
                      />
                    </label>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            setAvatarUrl("");
                            await onSalvarPerfil({ avatarUrl: "" });
                            notificarSucesso("Foto de perfil removida.");
                          } catch {
                            setErro("Não foi possível remover a foto.");
                          }
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs font-medium text-[var(--ink-dim)] hover:border-red-500/40 hover:text-red-600"
                      >
                        <Trash2 size={12} />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--ink-dim)]">JPG, PNG ou WebP até 2 MB</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Nome completo</span>
                  <input
                    type="text"
                    value={nomeExibicao}
                    onChange={(e) => setNomeExibicao(e.target.value)}
                    placeholder="Seu nome"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">E-mail de acesso</span>
                  <input
                    type="email"
                    disabled
                    value={usuarioEmail || "Modo local sem login"}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 text-sm text-[var(--ink-dim)]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Telefone / WhatsApp</span>
                  <input
                    type="tel"
                    value={telConta}
                    onChange={(e) => setTelConta(e.target.value)}
                    placeholder="(11) 99999-9999"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Data de nascimento</span>
                  <input
                    type="date"
                    value={nascimento}
                    onChange={(e) => setNascimento(e.target.value)}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="space-y-3 border-t border-[var(--border-soft)] pt-4 text-xs">
                <label className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
                  <div>
                    <p className="font-medium text-[var(--ink)]">
                      Ocultar botão flutuante de ajuda e novidades
                    </p>
                    <p className="text-[var(--ink-dim)]">
                      Você ainda poderá abrir o painel rápido pelo atalho Ctrl + /
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={ocultarFlutuante}
                    onChange={(e) => setOcultarFlutuante(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
                  <div>
                    <p className="font-medium text-[var(--ink)]">Receber dicas e atualizações por e-mail</p>
                    <p className="text-[var(--ink-dim)]">Novos recursos e boas práticas comerciais</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={novidadesEmail}
                    onChange={(e) => setNovidadesEmail(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
                  <div>
                    <p className="font-medium text-[var(--ink)]">Resumo semanal de vendas</p>
                    <p className="text-[var(--ink-dim)]">Relatório toda segunda-feira com taxa de conversão</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={resumoSemanal}
                    onChange={(e) => setResumoSemanal(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={salvando}
                  className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90 disabled:opacity-60"
                >
                  {salvando ? "Salvando..." : "Salvar minha conta"}
                </button>
              </div>
            </form>
          )}

          {subAba === "seguranca" && (
            <div className="space-y-5">
              <section className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[var(--ink)]">Segurança de Acesso</h2>
                    <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                      Proteção de credenciais, sessão ativa e autenticação criptografada.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-600">
                    <Shield size={13} /> Sessão protegida por TLS + RLS
                  </span>
                </div>

                <form onSubmit={alterarEmail} className="mt-5 flex flex-col gap-3 border-t border-[var(--border-soft)] pt-5 sm:flex-row sm:items-end">
                  <label className="flex-1 space-y-1">
                    <span className="text-xs font-medium text-[var(--ink-dim)]">Alterar e-mail da conta</span>
                    <input
                      type="email"
                      value={novoEmail}
                      onChange={(e) => setNovoEmail(e.target.value)}
                      placeholder="novo@empresa.com.br"
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={salvando}
                    className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--border-strong)]"
                  >
                    Atualizar e-mail
                  </button>
                </form>

                <form onSubmit={alterarSenha} className="mt-5 grid gap-3 border-t border-[var(--border-soft)] pt-5 sm:grid-cols-3 sm:items-end">
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-[var(--ink-dim)]">Nova senha</span>
                    <input
                      type="password"
                      value={novaSenha}
                      onChange={(e) => setNovaSenha(e.target.value)}
                      placeholder="8+ caracteres, maiúscula, número e símbolo"
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-medium text-[var(--ink-dim)]">Confirmar nova senha</span>
                    <input
                      type="password"
                      value={confirmaSenha}
                      onChange={(e) => setConfirmaSenha(e.target.value)}
                      placeholder="Repita a senha"
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={salvando}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90"
                  >
                    <KeyRound size={13} />
                    <span>Alterar senha</span>
                  </button>
                </form>
              </section>

              <section className="rounded-xl border border-rose-500/30 bg-[var(--paper)] p-5 sm:p-6">
                <h3 className="text-sm font-semibold text-[var(--ink)]">
                  Privacidade, Portabilidade LGPD e Zona de Risco
                </h3>
                <p className="mt-1 text-xs text-[var(--ink-dim)]">
                  Exporte todos os seus dados estruturados em formato aberto JSON ou encerre sua sessão.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4">
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)]">Exportar meus dados (LGPD)</p>
                    <p className="text-xs text-[var(--ink-dim)]">
                      Inclui empresas, propostas, clientes, catálogo, modelos e logs de auditoria.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={exportarDadosLgpd}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--paper)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--paper-2)]"
                  >
                    <Download size={13} />
                    <span>Exportar JSON completo</span>
                  </button>
                </div>

                <div className="mt-4 rounded-lg border border-rose-500/25 bg-rose-500/5 p-4">
                  <p className="text-xs font-semibold text-rose-600">Encerramento de conta</p>
                  <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                    Digite <strong>EXCLUIR</strong> para apagar definitivamente sua conta, empresas, propostas, clientes e arquivos, e cancelar a assinatura. Esta ação não pode ser desfeita.
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={confirmacaoExclusao}
                      onChange={(e) => setConfirmacaoExclusao(e.target.value)}
                      placeholder="Digite EXCLUIR"
                      className="h-8 rounded-md border border-rose-500/30 bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={confirmacaoExclusao !== "EXCLUIR"}
                      onClick={() => void encerrarContaDefinitivamente()}
                      className="h-8 rounded-md bg-rose-600 px-3.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-40"
                    >
                      Excluir minha conta e todos os dados
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {subAba === "notificacoes" && (
            <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6">
              <h2 className="text-base font-semibold text-[var(--ink)]">Preferências de Notificações</h2>
              <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                Escolha como deseja ser avisado sobre cada evento comercial e administrativo.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-soft)] text-[var(--ink-dim)]">
                      <th className="pb-3 font-semibold">Evento</th>
                      <th className="pb-3 text-center font-semibold">Plataforma</th>
                      <th className="pb-3 text-center font-semibold">E-mail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {EVENTOS_NOTIFICACAO.map((ev) => {
                      const estadoCanal = lerCanalNotif(ev.id);
                      return (
                        <tr key={ev.id}>
                          <td className="py-3.5 pr-4">
                            <p className="font-medium text-[var(--ink)]">{ev.titulo}</p>
                            <p className="text-[11px] text-[var(--ink-dim)]">{ev.descricao}</p>
                          </td>
                          {(["plataforma", "email"] as const).map((canal) => (
                            <td key={canal} className="py-3.5 text-center">
                              <input
                                type="checkbox"
                                checked={estadoCanal[canal]}
                                onChange={() => void alternarCanalNotif(ev.id, canal)}
                                aria-label={`${ev.titulo} via ${canal}`}
                                className="h-4 w-4 cursor-pointer accent-[var(--accent)]"
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {subAba === "empresa" && (
            <form
              onSubmit={salvarDadosEmpresa}
              className="space-y-6 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6"
            >
              <div>
                <h2 className="text-base font-semibold text-[var(--ink)]">Dados da Empresa</h2>
                <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                  Informações comerciais exibidas no cabeçalho, assinatura e rodapé das propostas.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Nome da empresa</span>
                  <input
                    type="text"
                    required
                    value={empForm.nome}
                    onChange={(e) => atualizarCampoEmpresa({ nome: e.target.value })}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Segmento principal</span>
                  <select
                    value={empForm.segmento}
                    onChange={(e) => atualizarCampoEmpresa({ segmento: e.target.value as SegmentoId })}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    {SEGMENTOS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nome}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">CNPJ ou CPF</span>
                  <input
                    type="text"
                    value={empForm.documento}
                    onChange={(e) => atualizarCampoEmpresa({ documento: e.target.value })}
                    placeholder="00.000.000/0001-00"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Artigo da marca (concordância)</span>
                  <select
                    value={empForm.artigoMarca ?? "sem"}
                    onChange={(e) => atualizarCampoEmpresa({ artigoMarca: e.target.value as ArtigoMarca })}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="feminino">Feminino ("a {empForm.nome}")</option>
                    <option value="masculino">Masculino ("o {empForm.nome}")</option>
                    <option value="sem">Sem artigo ("{empForm.nome}")</option>
                  </select>
                </label>

                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Slogan ou posicionamento</span>
                  <input
                    type="text"
                    value={empForm.slogan}
                    onChange={(e) => atualizarCampoEmpresa({ slogan: e.target.value })}
                    placeholder="Ex.: Engenharia de software e automação comercial"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">E-mail comercial</span>
                  <input
                    type="email"
                    value={empForm.emailComercial ?? ""}
                    onChange={(e) => {
                      const emailComercial = e.target.value;
                      const tel = empForm.telefoneComercial || "";
                      atualizarCampoEmpresa({
                        emailComercial,
                        contato: [emailComercial, tel].filter(Boolean).join(" · ") || empForm.contato,
                      });
                    }}
                    placeholder="comercial@empresa.com.br"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Telefone / WhatsApp comercial</span>
                  <input
                    type="text"
                    value={empForm.telefoneComercial ?? ""}
                    onChange={(e) => {
                      const telefoneComercial = e.target.value;
                      const mail = empForm.emailComercial || "";
                      atualizarCampoEmpresa({
                        telefoneComercial,
                        contato: [mail, telefoneComercial].filter(Boolean).join(" · ") || empForm.contato,
                      });
                    }}
                    placeholder="(11) 98888-7777"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">Site institucional</span>
                  <input
                    type="url"
                    value={empForm.siteUrl ?? ""}
                    onChange={(e) => atualizarCampoEmpresa({ siteUrl: e.target.value })}
                    placeholder="https://suaempresa.com.br"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="space-y-3 border-t border-[var(--border-soft)] pt-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
                  <MapPin size={13} style={{ color: "var(--accent-text)" }} /> Endereço (busca automática ViaCEP)
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={empForm.cep ?? ""}
                      onChange={(e) => atualizarCampoEmpresa({ cep: e.target.value })}
                      placeholder="CEP 00000-000"
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={buscandoCep}
                      onClick={() => void buscarCepViaCep()}
                      className="h-9 shrink-0 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--border-strong)]"
                    >
                      {buscandoCep ? "..." : "Buscar"}
                    </button>
                  </div>

                  <input
                    type="text"
                    value={empForm.endereco ?? ""}
                    onChange={(e) => atualizarCampoEmpresa({ endereco: e.target.value })}
                    placeholder="Logradouro, número e bairro"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />

                  <input
                    type="text"
                    value={empForm.cidade}
                    onChange={(e) => atualizarCampoEmpresa({ cidade: e.target.value })}
                    placeholder="Cidade, UF"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3 border-t border-[var(--border-soft)] pt-4">
                <p className="text-xs font-semibold text-[var(--ink)]">Redes sociais e rodapé</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={empForm.redesSociais?.instagram ?? ""}
                    onChange={(e) =>
                      atualizarCampoEmpresa({
                        redesSociais: { ...empForm.redesSociais, instagram: e.target.value },
                      })
                    }
                    placeholder="Instagram (@suaempresa)"
                    className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={empForm.redesSociais?.linkedin ?? ""}
                    onChange={(e) =>
                      atualizarCampoEmpresa({
                        redesSociais: { ...empForm.redesSociais, linkedin: e.target.value },
                      })
                    }
                    placeholder="LinkedIn (linkedin.com/company/...)"
                    className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-dim)]">
                    Texto adicional de rodapé / copyright nas propostas
                  </span>
                  <input
                    type="text"
                    value={empForm.rodapeTexto ?? ""}
                    onChange={(e) => atualizarCampoEmpresa({ rodapeTexto: e.target.value })}
                    placeholder={`Ex.: © ${new Date().getFullYear()} ${empForm.nome}. Todos os direitos reservados · Proposta confidencial.`}
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
                <button
                  type="button"
                  disabled={salvando}
                  onClick={() => void aplicarEmTodasPropostas()}
                  className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--border-strong)]"
                >
                  Salvar e atualizar propostas ({propostas.length})
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90 disabled:opacity-60"
                >
                  {salvando ? "Salvando..." : "Salvar dados da empresa"}
                </button>
              </div>
            </form>
          )}

          {subAba === "branding" && (
            <div className="space-y-6 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[var(--ink)]">Branding & Identidade Visual</h2>
                  <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                    Logotipo, extração inteligente de cores, tipografia e acabamento visual dos cartões.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={salvando}
                  onClick={() => void salvarDadosEmpresa()}
                  className="h-9 rounded-md bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90"
                >
                  Salvar branding
                </button>
              </div>

              <label className="flex items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3.5 text-xs">
                <div>
                  <p className="font-semibold text-[var(--ink)]">
                    Ocultar selo "Gerado com PropostaFlow" nas propostas
                  </p>
                  <p className="text-[var(--ink-dim)]">
                    Remove a assinatura discreta da plataforma no final das propostas em PDF e link público. Disponível nos planos Pro e Enterprise.
                  </p>
                </div>
                <input
                  type="checkbox"
                  disabled={!podeWhiteLabel}
                  checked={Boolean(empForm.ocultarSelo) && podeWhiteLabel}
                  onChange={(e) => atualizarCampoEmpresa({ ocultarSelo: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border-soft)] p-4">
                <div className="flex items-center gap-3.5">
                  <AvatarEmpresa empresa={empForm} tamanho="lg" />
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)]">Logotipo da empresa</p>
                    <p className="text-[11px] text-[var(--ink-dim)]">
                      Use PNG transparente ou JPG de boa nitidez
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 text-xs font-medium text-[var(--ink)] hover:border-[var(--border-strong)]">
                    <Upload size={13} />
                    <span>Trocar logo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={uploadLogoBranding}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    disabled={extraindoCores}
                    onClick={() => void obterCoresComIa()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90 disabled:opacity-60"
                  >
                    {extraindoCores ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
                    <span>Obter Cores com IA</span>
                  </button>
                </div>
              </div>

              {paletaSugerida.length > 0 && (
                <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3 text-xs">
                  <p className="font-medium text-[var(--ink)]">Cores extraídas do seu logotipo:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {paletaSugerida.map((cor) => (
                      <button
                        key={cor}
                        type="button"
                        onClick={() => {
                          setHexTexto(cor);
                          atualizarCampoEmpresa({ corMarca: cor });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--paper)] px-2.5 py-1 font-mono text-[11px]"
                      >
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: cor }} />
                        {cor}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-medium text-[var(--ink-dim)]">Cor principal da marca</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {CORES_MARCA.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.nome}
                        onClick={() => {
                          setHexTexto(c.hex);
                          atualizarCampoEmpresa({ corMarca: c.hex });
                        }}
                        className={`h-7 w-7 rounded-full border-2 transition-transform ${
                          empForm.corMarca.toLowerCase() === c.hex.toLowerCase()
                            ? "scale-110 border-[var(--ink)]"
                            : "border-transparent"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <input
                      type="text"
                      value={hexTexto}
                      onChange={(e) => {
                        const v = e.target.value;
                        setHexTexto(v);
                        const limpo = v.startsWith("#") ? v : `#${v}`;
                        if (hexValido(limpo)) atualizarCampoEmpresa({ corMarca: limpo.toLowerCase() });
                      }}
                      className="h-8 w-24 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2 font-mono text-xs text-[var(--ink)]"
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-[var(--ink-dim)]">Tipografia editorial</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(
                      [
                        ["moderno", "Moderna (Inter)", "Limpa e corporativa"],
                        ["editorial", "Editorial (Newsreader)", "Clássica e executiva"],
                      ] as [EstiloFonte, string, string][]
                    ).map(([id, tit, desc]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => atualizarCampoEmpresa({ estiloFonte: id })}
                        className={`rounded-lg border p-2.5 text-left ${
                          empForm.estiloFonte === id
                            ? "border-[var(--accent)] bg-[var(--sidebar-bg)]"
                            : "border-[var(--border-soft)]"
                        }`}
                      >
                        <p className="font-semibold text-[var(--ink)]">{tit}</p>
                        <p className="text-[11px] text-[var(--ink-dim)]">{desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-[var(--ink-dim)]">Tema padrão das propostas</p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {(Object.keys(TEMAS) as TemaId[]).map((tid) => {
                    const t = TEMAS[tid];
                    const sel = empForm.temaPadrao === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => atualizarCampoEmpresa({ temaPadrao: tid })}
                        className={`rounded-lg border p-3 text-left text-xs ${
                          sel ? "border-[var(--accent)] ring-1 ring-[var(--accent)]" : "border-[var(--border-soft)]"
                        }`}
                      >
                        <p className="font-semibold text-[var(--ink)]">{t.nome}</p>
                        <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">{t.descricao}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 border-t border-[var(--border-soft)] pt-4 sm:grid-cols-3">
                <label className="space-y-1 text-xs">
                  <span className="font-medium text-[var(--ink-dim)]">Raio das bordas</span>
                  <select
                    value={estiloCardAtual.raio}
                    onChange={(e) =>
                      atualizarCampoEmpresa({
                        estiloCard: { ...estiloCardAtual, raio: e.target.value as EstiloCardMarca["raio"] },
                      })
                    }
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)]"
                  >
                    <option value="reto">Reto (4px)</option>
                    <option value="medio">Equilibrado (10px)</option>
                    <option value="amplo">Arredondado (16px)</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-medium text-[var(--ink-dim)]">Contorno dos blocos</span>
                  <select
                    value={estiloCardAtual.borda}
                    onChange={(e) =>
                      atualizarCampoEmpresa({
                        estiloCard: { ...estiloCardAtual, borda: e.target.value as EstiloCardMarca["borda"] },
                      })
                    }
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)]"
                  >
                    <option value="nenhuma">Sem borda</option>
                    <option value="suave">Borda suave</option>
                    <option value="marcada">Borda marcada</option>
                  </select>
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-medium text-[var(--ink-dim)]">Elevação / sombra</span>
                  <select
                    value={estiloCardAtual.sombra}
                    onChange={(e) =>
                      atualizarCampoEmpresa({
                        estiloCard: { ...estiloCardAtual, sombra: e.target.value as EstiloCardMarca["sombra"] },
                      })
                    }
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)]"
                  >
                    <option value="nenhuma">Plana</option>
                    <option value="sutil">Sombra sutil</option>
                    <option value="destaque">Sombra destacada</option>
                  </select>
                </label>
              </div>

              <div className="rounded-xl border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4">
                <p className="mb-2 text-[11px] font-medium text-[var(--ink-dim)]">Pré-visualização do cartão</p>
                <div
                  className={`bg-[var(--paper)] p-4 ${
                    estiloCardAtual.raio === "reto"
                      ? "rounded"
                      : estiloCardAtual.raio === "amplo"
                        ? "rounded-2xl"
                        : "rounded-xl"
                  } ${
                    estiloCardAtual.borda === "nenhuma"
                      ? ""
                      : estiloCardAtual.borda === "marcada"
                        ? "border-2 border-[var(--border-strong)]"
                        : "border border-[var(--border-soft)]"
                  } ${
                    estiloCardAtual.sombra === "nenhuma"
                      ? ""
                      : estiloCardAtual.sombra === "destaque"
                        ? "shadow-lg"
                        : "shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <AvatarEmpresa empresa={empForm} tamanho="sm" />
                      <div>
                        <p className="text-sm font-semibold text-[var(--ink)]">{empForm.nome}</p>
                        <p className="text-[11px] text-[var(--ink-dim)]">
                          {empForm.slogan || "Proposta Comercial Executiva"}
                        </p>
                      </div>
                    </div>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                      style={{ backgroundColor: empForm.corMarca }}
                    >
                      R$ 12.500,00
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {subAba === "whitelabel" && (
            <div className="space-y-5 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600">
                    <Crown size={12} /> Módulo Corporativo White Label
                  </span>
                  <h2 className="mt-2 text-lg font-semibold text-[var(--ink)]">
                    Sua própria plataforma, 100% sob seu domínio
                  </h2>
                  <p className="mt-1 text-xs text-[var(--ink-dim)]">
                    Apresente links públicos, certificados de aceite e notificações usando exclusivamente o endereço da sua empresa.
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-[var(--ink)]">Incluído no Enterprise</p>
                  <p className="text-[11px] text-[var(--ink-dim)]">Domínio próprio (CNAME) com suporte dedicado</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  [
                    "Domínio personalizado (CNAME + SSL)",
                    "Compartilhe links como propostas.suaempresa.com.br/p/codigo.",
                  ],
                  [
                    "Prévia neutra no WhatsApp",
                    "Miniatura Open Graph com título e marca exclusiva da sua empresa.",
                  ],
                  [
                    "Disparo SMTP próprio",
                    "Notificações e comprovantes enviados pelo seu próprio domínio de e-mail.",
                  ],
                  [
                    "Zero menção à plataforma",
                    "Certificado de aceite SHA-256 e rodapé limpos em todas as páginas.",
                  ],
                ].map(([tit, desc]) => (
                  <div
                    key={tit}
                    className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3.5 text-xs"
                  >
                    <p className="font-semibold text-[var(--ink)]">{tit}</p>
                    <p className="mt-1 text-[var(--ink-dim)]">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-[var(--border-soft)] p-4 text-xs">
                <label className="block font-medium text-[var(--ink)]">
                  Domínio personalizado de {empresa.nome}
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={dominioCustom}
                    onChange={(e) => setDominioCustom(e.target.value)}
                    className="h-9 flex-1 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 font-mono text-xs text-[var(--ink)]"
                  />
                  <button
                    type="button"
                    disabled={!podeDominio || salvando}
                    onClick={() => void solicitarDominio()}
                    className="h-9 rounded-md bg-[var(--accent)] px-4 font-semibold text-[var(--on-accent)] hover:opacity-90"
                  >
                    {podeDominio ? "Solicitar ativação" : "Exclusivo Enterprise"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {subAba === "workspaces" && (
            <div className="space-y-4 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-[var(--ink)]">Áreas de Trabalho</h2>
                    <span className="rounded-full border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-dim)] tabular-nums">
                      Áreas {empresas.length}/{cotasAtuais.empresas}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                    Separe marcas, CNPJs ou unidades de negócio com catálogos e clientes independentes.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onNovaEmpresa}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90"
                >
                  <Plus size={14} />
                  <span>Nova área</span>
                </button>
              </div>

              <div className="divide-y divide-[var(--border-soft)] rounded-lg border border-[var(--border-soft)]">
                {empresas.map((emp) => {
                  const ehAtiva = emp.id === empresa.id;
                  const propsEmp = todasPropostas.filter((p) => p.empresaId === emp.id);
                  const vol = propsEmp.reduce((a, p) => a + totalFinal(p), 0);
                  return (
                    <div
                      key={emp.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <AvatarEmpresa empresa={emp} tamanho="md" />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-[var(--ink)]">{emp.nome}</p>
                            {ehAtiva && (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                                Ativa
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[var(--ink-dim)] tabular-nums">
                            {nomeDoSegmento(emp.segmento)} · /{emp.slug} · {propsEmp.length} propostas ·{" "}
                            {brl(vol)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!ehAtiva && (
                          <button
                            type="button"
                            onClick={() => onSelecionarEmpresa(emp.id)}
                            className="h-8 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--border-strong)]"
                          >
                            Alternar
                          </button>
                        )}
                        {empresas.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Remover a área de trabalho "${emp.nome}"?`)) {
                                onRemoverEmpresa(emp.id);
                              }
                            }}
                            aria-label={`Remover ${emp.nome}`}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-dim)] hover:text-rose-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {subAba === "equipe" && (
            <div className="space-y-5 rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-[var(--ink)]">Equipe & Convites</h2>
                    <span className="rounded-full border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-dim)] tabular-nums">
                      Membros {conta.membros + 1}/{cotasAtuais.membros}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                    Controle quem pode criar propostas, aprovar descontos ou visualizar métricas em {empresa.nome}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModalConvite(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--on-accent)] hover:opacity-90"
                >
                  <UserPlus size={14} />
                  <span>Convidar</span>
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                <input
                  type="search"
                  value={buscaMembro}
                  onChange={(e) => setBuscaMembro(e.target.value)}
                  placeholder="Buscar por nome ou e-mail..."
                  className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
                <select
                  value={filtroPapel}
                  onChange={(e) => setFiltroPapel(e.target.value)}
                  className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)]"
                >
                  <option value="todos">Todos os papéis</option>
                  <option value="admin">Administrador</option>
                  <option value="gestor">Gestor Comercial</option>
                  <option value="vendedor">Vendedor</option>
                  <option value="leitor">Visualizador</option>
                </select>
                <select
                  value={filtroStatusMembro}
                  onChange={(e) => setFiltroStatusMembro(e.target.value)}
                  className="h-9 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)]"
                >
                  <option value="todos">Todos os status</option>
                  <option value="ativo">Ativo</option>
                  <option value="pendente">Convite pendente</option>
                  <option value="suspenso">Suspenso</option>
                </select>
              </div>

              <div className="divide-y divide-[var(--border-soft)] rounded-lg border border-[var(--border-soft)] text-xs">
                <div className="flex items-center justify-between p-3.5">
                  <div>
                    <p className="font-semibold text-[var(--ink)]">
                      {perfil.nomeExibicao || "Proprietário da Conta"} (Você)
                    </p>
                    <p className="text-[var(--ink-dim)]">{usuarioEmail || "Conta principal"}</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600">
                    Proprietário · Ativo
                  </span>
                </div>

                {membrosFiltrados.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-semibold text-[var(--ink)]">{m.nome}</p>
                      <p className="text-[var(--ink-dim)]">{m.email}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={m.papel}
                        onChange={(e) =>
                          void onAtualizarMembro(m.id, { papel: e.target.value as PapelMembro })
                        }
                        className="h-8 rounded border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2 text-xs text-[var(--ink)]"
                      >
                        {(Object.keys(ROTULO_PAPEL) as PapelMembro[]).map((p) => (
                          <option key={p} value={p}>
                            {ROTULO_PAPEL[p].nome}
                          </option>
                        ))}
                      </select>

                      <select
                        value={m.status}
                        onChange={(e) =>
                          void onAtualizarMembro(m.id, { status: e.target.value as StatusMembro })
                        }
                        className="h-8 rounded border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-2 text-xs text-[var(--ink)]"
                      >
                        <option value="ativo">Ativo</option>
                        <option value="pendente">Pendente</option>
                        <option value="suspenso">Suspenso</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onRemoverMembro(m.id)}
                        aria-label={`Remover ${m.nome}`}
                        className="flex h-8 w-8 items-center justify-center rounded text-[var(--ink-dim)] hover:text-rose-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {subAba === "plano" && (
            <div className="space-y-5">
              <section className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        assinatura.status === "atrasada"
                          ? "bg-rose-500/15 text-rose-600"
                          : assinatura.status === "pendente"
                            ? "bg-amber-500/15 text-amber-600"
                            : assinatura.plano === "pro" || assinatura.plano === "enterprise"
                              ? "bg-amber-500/15 text-amber-600"
                              : assinatura.plano === "starter"
                                ? "bg-sky-500/15 text-sky-600"
                                : "bg-[var(--paper-2)] text-[var(--ink-dim)]"
                      }`}
                    >
                      <Crown size={12} /> {rotuloPlanoTopbar(assinatura)}
                    </span>
                    <h2 className="mt-2 text-lg font-semibold text-[var(--ink)]">
                      Plano {cotasAtuais.nome} · {cotasAtuais.descricao}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--ink-dim)] tabular-nums">
                      {assinatura.status === "ativa" && assinatura.valor > 0
                        ? `Ciclo ${assinatura.ciclo} (${brl(assinatura.valor)})${
                            assinatura.proximoVencimento
                              ? ` · Próxima renovação: ${assinatura.proximoVencimento.split("-").reverse().join("/")}`
                              : ""
                          }`
                        : assinatura.status === "pendente"
                          ? `Cobrança Sync Pay gerada (${brl(assinatura.valor)}) · Conclua o pagamento para liberação automática.`
                          : assinatura.status === "trial" && (assinatura.diasRestantesTrial ?? 0) > 0
                            ? `Você está no período de avaliação gratuita com cotas Pro liberadas (${assinatura.diasRestantesTrial} dias restantes).`
                            : "Links públicos com aceite SHA-256, IA comercial, múltiplos workspaces e importação CSV."}
                    </p>
                  </div>
                  {perfil.codigoResgatado && (
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600">
                      Código ativo: {perfil.codigoResgatado}
                    </span>
                  )}
                </div>

                {(assinatura.syncpayPixCode ||
                  assinatura.ultimaFaturaUrl ||
                  assinatura.syncpayIdentifier ||
                  assinatura.syncpaySubscriptionToken) && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3.5 text-xs">
                    <div>
                      <p className="font-semibold text-[var(--ink)]">
                        {assinatura.status === "pendente" || assinatura.status === "atrasada"
                          ? "Pagamento Sync Pay aguardando confirmação"
                          : "Gestão da assinatura Sync Pay"}
                      </p>
                      <p className="text-[var(--ink-dim)]">
                        PIX Copia e Cola ou Cartão / PIX Automático com ativação em segundos via webhook Sync Pay.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {assinatura.syncpayPixCode && assinatura.status !== "ativa" && (
                        <button
                          type="button"
                          onClick={reabrirPixPendente}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
                        >
                          <QrCode size={13} />
                          <span>Ver QR Code PIX</span>
                        </button>
                      )}
                      {assinatura.ultimaFaturaUrl && (
                        <a
                          href={assinatura.ultimaFaturaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
                        >
                          <ExternalLink size={13} />
                          <span>Abrir checkout Sync Pay</span>
                        </a>
                      )}
                      {(assinatura.syncpayIdentifier || assinatura.syncpaySubscriptionToken) && (
                        <button
                          type="button"
                          disabled={sincronizandoFatura}
                          onClick={() => void verificarPagamentoSyncPay(false)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--paper)] px-3 text-xs font-semibold text-[var(--ink)] transition-colors duration-150 hover:bg-[var(--paper-2)] disabled:opacity-60"
                        >
                          <RefreshCw
                            size={12}
                            className={sincronizandoFatura ? "animate-spin" : ""}
                          />
                          <span>
                            {sincronizandoFatura ? "Consultando..." : "Já paguei · Verificar"}
                          </span>
                        </button>
                      )}
                      {(assinatura.syncpaySubscriptionToken || assinatura.status === "pendente") &&
                        assinatura.status !== "cancelada" && (
                          confirmandoCancelamento ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={processandoCobranca}
                                onClick={() => void executarCancelamentoAssinatura()}
                                className="h-8 rounded-md bg-rose-600 px-2.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                              >
                                Confirmar cancelamento
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmandoCancelamento(false)}
                                className="h-8 rounded-md px-2 text-xs text-[var(--ink-dim)] hover:text-[var(--ink)]"
                              >
                                Voltar
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmandoCancelamento(true)}
                              className="h-8 rounded-md px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-500/10"
                            >
                              Cancelar assinatura
                            </button>
                          )
                        )}
                    </div>
                  </div>
                )}

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    ["Propostas na conta", conta.propostas, cotasAtuais.propostas],
                    ["Modelos próprios", conta.modelos, cotasAtuais.modelos],
                    ["Produtos & Serviços", conta.servicos, cotasAtuais.catalogo],
                    ["Clientes cadastrados", conta.clientes, cotasAtuais.clientes],
                    ["Áreas de trabalho", empresas.length, cotasAtuais.empresas],
                    ["Membros da equipe", conta.membros + 1, cotasAtuais.membros],
                    [
                      "Links públicos ativos",
                      propostas.filter((p) => Boolean(p.publicoAtivo)).length,
                      cotasAtuais.propostas,
                    ],
                    [
                      "Aceites digitais SHA-256",
                      propostas.filter((p) => Boolean(p.aceitaEm)).length,
                      cotasAtuais.propostas,
                    ],
                    ["Limite mensal de IA", conta.usoIaMes, cotasAtuais.geracoesIa],
                  ].map(([rotulo, atual, max]) => {
                    const pct = Math.min(
                      100,
                      Math.round((Number(atual) / Math.max(1, Number(max))) * 100),
                    );
                    return (
                      <div
                        key={String(rotulo)}
                        className="rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3 text-xs tabular-nums"
                      >
                        <div className="flex items-center justify-between">
                          <span className="truncate text-[var(--ink-dim)]">{rotulo}</span>
                          <span className="font-semibold text-[var(--ink)]">
                            {rotulo === "Limite mensal de IA" ? `${atual}/${max} no mês` : `${atual}/${max}`}
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--paper-2)]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(Number(atual) > 0 ? 4 : 0, pct)}%`,
                              backgroundColor: pct >= 80 ? "#d97706" : "var(--accent)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-xl border border-[var(--border-soft)] bg-[var(--paper)] p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--ink)]">
                      Assinar ou alterar plano via Sync Pay
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--ink-dim)]">
                      PIX com QR Code direto na tela ou assinatura recorrente no Cartão de Crédito e PIX Automático.
                    </p>
                  </div>

                  <div className="inline-flex self-start rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setCicloSelecionado("mensal")}
                      className={`rounded-md px-3 py-1.5 font-medium transition-colors duration-150 ${
                        cicloSelecionado === "mensal"
                          ? "bg-[var(--paper)] font-semibold text-[var(--ink)] shadow-sm"
                          : "text-[var(--ink-dim)] hover:text-[var(--ink)]"
                      }`}
                    >
                      Mensal
                    </button>
                    <button
                      type="button"
                      onClick={() => setCicloSelecionado("anual")}
                      className={`rounded-md px-3 py-1.5 font-medium transition-colors duration-150 ${
                        cicloSelecionado === "anual"
                          ? "bg-[var(--paper)] font-semibold text-[var(--ink)] shadow-sm"
                          : "text-[var(--ink-dim)] hover:text-[var(--ink)]"
                      }`}
                    >
                      Anual · até -22%
                    </button>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-3">
                  {(["starter", "pro", "enterprise"] as const).map((idPlano) => {
                    const info = PRECOS_PLANOS[idPlano];
                    const precoMensalExibido =
                      cicloSelecionado === "anual" ? info.anualEquivalenteMensal : info.mensal;
                    const mensalJaAtivo =
                      assinatura.status === "ativa" &&
                      assinatura.valor > 0 &&
                      assinatura.plano === idPlano &&
                      assinatura.ciclo === "mensal" &&
                      Boolean(assinatura.syncpayIdentifier || assinatura.syncpaySubscriptionToken);
                    const anualJaAtivo =
                      assinatura.status === "ativa" &&
                      assinatura.valor > 0 &&
                      assinatura.plano === idPlano &&
                      assinatura.ciclo === "anual" &&
                      Boolean(assinatura.syncpayIdentifier || assinatura.syncpaySubscriptionToken);

                    return (
                      <div
                        key={idPlano}
                        className={`flex flex-col justify-between rounded-xl border p-5 ${
                          idPlano === "pro"
                            ? "border-[var(--accent)] bg-[var(--sidebar-bg)]"
                            : "border-[var(--border-soft)] bg-[var(--sidebar-bg)]"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[var(--ink)]">
                              Plano {info.nome}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                idPlano === "pro"
                                  ? "bg-amber-500/15 text-amber-600"
                                  : idPlano === "enterprise"
                                    ? "bg-emerald-500/15 text-emerald-600"
                                    : "bg-[var(--paper-2)] text-[var(--ink-dim)]"
                              }`}
                            >
                              {info.destaque}
                            </span>
                          </div>

                          <div className="mt-3 flex items-baseline gap-1 tabular-nums">
                            <span className="text-2xl font-bold text-[var(--ink)]">
                              {brl(precoMensalExibido)}
                            </span>
                            <span className="text-xs text-[var(--ink-dim)]">/mês</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[var(--ink-dim)] tabular-nums">
                            {cicloSelecionado === "anual"
                              ? `No anual (${brl(info.anualTotal)}/ano) · ou ${brl(info.mensal)}/mês no mensal`
                              : `Renovação mensal sem fidelidade · ou ${brl(info.anualEquivalenteMensal)}/mês no anual (${info.rotuloDescontoAnual})`}
                          </p>

                          <ul className="mt-4 space-y-2 text-xs text-[var(--ink)]">
                            {info.recursos.map((rec) => (
                              <li key={rec} className="flex items-start gap-2">
                                <Check
                                  size={14}
                                  className="mt-0.5 shrink-0"
                                  style={{ color: "var(--accent-text)" }}
                                />
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-5 space-y-2">
                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                            <button
                              type="button"
                              disabled={mensalJaAtivo}
                              onClick={() => abrirCheckoutPlano(idPlano, "mensal")}
                              className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-semibold tabular-nums transition-opacity duration-150 ${
                                mensalJaAtivo
                                  ? "cursor-default border border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
                                  : "border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] hover:opacity-90"
                              }`}
                            >
                              <span>
                                {mensalJaAtivo
                                  ? "Mensal ativo"
                                  : `Mensal · ${brl(info.mensal)}`}
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={anualJaAtivo}
                              onClick={() => abrirCheckoutPlano(idPlano, "anual")}
                              className={`inline-flex h-9 w-full items-center justify-center gap-1 rounded-md px-2.5 text-xs font-semibold tabular-nums transition-opacity duration-150 ${
                                anualJaAtivo
                                  ? "cursor-default border border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
                                  : "bg-[var(--accent)] text-[var(--on-accent)] hover:opacity-90"
                              }`}
                            >
                              <CreditCard size={12} className="shrink-0" />
                              <span>
                                {anualJaAtivo
                                  ? "Anual ativo"
                                  : `Anual · ${brl(info.anualEquivalenteMensal)}/mês`}
                              </span>
                            </button>
                          </div>

                          {idPlano === "enterprise" && (
                            <a
                              href={gerarLinkWhatsApp(
                                `Olá! Sou da empresa ${empresa.nome} e quero falar com um consultor sobre o Plano Enterprise do PropostaFlow.`,
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-600/10 px-3 text-xs font-semibold text-emerald-700 transition-colors duration-150 hover:bg-emerald-600/15"
                            >
                              <MessageCircle size={13} />
                              <span>Falar com consultor no WhatsApp</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>


            </div>
          )}
        </div>
      </div>

      {modalConvite && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalConvite(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
              <h2 className="text-base font-semibold">Convidar membro para {empresa.nome}</h2>
              <button
                type="button"
                onClick={() => setModalConvite(false)}
                className="text-[var(--ink-dim)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={enviarConviteMembro} className="space-y-4 p-5 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-[var(--ink-dim)]">Nome do colaborador</span>
                <input
                  type="text"
                  required
                  autoFocus
                  value={conviteNome}
                  onChange={(e) => setConviteNome(e.target.value)}
                  placeholder="Ex.: Mariana Costa"
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-[var(--ink-dim)]">E-mail corporativo</span>
                <input
                  type="email"
                  required
                  value={conviteEmail}
                  onChange={(e) => setConviteEmail(e.target.value)}
                  placeholder="mariana@empresa.com.br"
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="font-medium text-[var(--ink-dim)]">Papel de permissão</span>
                <select
                  value={convitePapel}
                  onChange={(e) => setConvitePapel(e.target.value as PapelMembro)}
                  className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)]"
                >
                  {(Object.keys(ROTULO_PAPEL) as PapelMembro[]).map((p) => (
                    <option key={p} value={p}>
                      {ROTULO_PAPEL[p].nome} - {ROTULO_PAPEL[p].desc}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex justify-end gap-2 border-t border-[var(--border-soft)] pt-4">
                <button
                  type="button"
                  onClick={() => setModalConvite(false)}
                  className="h-9 rounded-md px-3.5 font-medium text-[var(--ink-dim)] hover:bg-[var(--paper-2)]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="h-9 rounded-md bg-[var(--accent)] px-4 font-semibold text-[var(--on-accent)] hover:opacity-90"
                >
                  Enviar convite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalCheckoutPlano && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!processandoCobranca) {
              setPixAtivo(null);
              setModalCheckoutPlano(null);
            }
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--paper)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">
                  {pixAtivo
                    ? `Pague com PIX · Plano ${pixAtivo.planoNome}`
                    : `Assinar Plano ${PRECOS_PLANOS[modalCheckoutPlano].nome}`}
                </h2>
                <p className="text-xs text-[var(--ink-dim)] tabular-nums">
                  {pixAtivo
                    ? `Valor: ${brl(pixAtivo.valor)} · Liberação automática via Sync Pay`
                    : cicloSelecionado === "anual"
                      ? `${brl(PRECOS_PLANOS[modalCheckoutPlano].anualTotal)}/ano (${brl(
                          PRECOS_PLANOS[modalCheckoutPlano].anualEquivalenteMensal,
                        )}/mês)`
                      : `${brl(PRECOS_PLANOS[modalCheckoutPlano].mensal)}/mês`}
                </p>
              </div>
              <button
                type="button"
                disabled={processandoCobranca}
                onClick={() => {
                  setPixAtivo(null);
                  setModalCheckoutPlano(null);
                }}
                className="text-[var(--ink-dim)] hover:text-[var(--ink)]"
              >
                <X size={16} />
              </button>
            </div>

            {pixAtivo ? (
              <div className="space-y-4 p-5 text-xs">
                <div className="flex flex-col items-center rounded-xl border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-4 text-center">
                  {pixAtivo.qr ? (
                    <img
                      src={pixAtivo.qr}
                      alt="QR Code PIX Sync Pay"
                      className="h-48 w-48 rounded-lg border border-black/10 bg-white p-2 shadow-sm"
                    />
                  ) : (
                    <div className="flex h-36 w-36 items-center justify-center rounded-lg border border-[var(--border-soft)] bg-[var(--paper)]">
                      <QrCode size={48} className="text-[var(--ink-dim)]" />
                    </div>
                  )}
                  <p className="mt-3 font-semibold text-[var(--ink)]">
                    Escaneie o QR Code no aplicativo do seu banco
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--ink-dim)]">
                    Assim que o pagamento for concluído, esta tela reconhece e ativa seu plano automaticamente.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <span className="font-medium text-[var(--ink-dim)]">PIX Copia e Cola</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={pixAtivo.code}
                      onFocus={(e) => e.currentTarget.select()}
                      className="h-9 flex-1 rounded-md border border-[var(--border-soft)] bg-[var(--sidebar-bg)] px-3 font-mono text-[11px] text-[var(--ink)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void copiarCodigoPix(pixAtivo.code)}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent)] px-3.5 font-semibold text-[var(--on-accent)] transition-opacity duration-150 hover:opacity-90"
                    >
                      {pixCopiado ? <Check size={14} /> : <Copy size={14} />}
                      <span>{pixCopiado ? "Copiado!" : "Copiar PIX"}</span>
                    </button>
                  </div>
                </div>

                {erro && (
                  <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs font-medium text-rose-600">
                    {erro}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-dim)]">
                    <Loader2 size={12} className="animate-spin" />
                    Aguardando confirmação automática...
                  </span>
                  <button
                    type="button"
                    disabled={sincronizandoFatura}
                    onClick={() => void verificarPagamentoSyncPay(false)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--paper)] px-3.5 font-semibold text-[var(--ink)] hover:bg-[var(--paper-2)] disabled:opacity-60"
                  >
                    <RefreshCw size={13} className={sincronizandoFatura ? "animate-spin" : ""} />
                    <span>{sincronizandoFatura ? "Verificando..." : "Já paguei"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={confirmarCobrancaSyncPay} className="space-y-4 p-5 text-xs">
                <div className="space-y-1.5">
                  <span className="font-medium text-[var(--ink-dim)]">
                    Escolha a modalidade de pagamento (Mensal ou Anual)
                  </span>
                  <div className="grid grid-cols-2 gap-2 tabular-nums">
                    <button
                      type="button"
                      onClick={() => setCicloSelecionado("mensal")}
                      className={`flex flex-col items-start gap-0.5 rounded-lg border p-2.5 text-left transition-colors duration-150 ${
                        cicloSelecionado === "mensal"
                          ? "border-[var(--accent)] bg-[var(--sidebar-bg)]"
                          : "border-[var(--border-soft)] bg-[var(--paper)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span className="font-semibold text-[var(--ink)]">
                        Mensal · {brl(PRECOS_PLANOS[modalCheckoutPlano].mensal)}
                      </span>
                      <span className="text-[11px] text-[var(--ink-dim)]">
                        A cada 30 dias · Sem fidelidade
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCicloSelecionado("anual")}
                      className={`flex flex-col items-start gap-0.5 rounded-lg border p-2.5 text-left transition-colors duration-150 ${
                        cicloSelecionado === "anual"
                          ? "border-[var(--accent)] bg-[var(--sidebar-bg)]"
                          : "border-[var(--border-soft)] bg-[var(--paper)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span className="font-semibold text-[var(--ink)]">
                        Anual ({PRECOS_PLANOS[modalCheckoutPlano].rotuloDescontoAnual}) ·{" "}
                        {brl(PRECOS_PLANOS[modalCheckoutPlano].anualEquivalenteMensal)}/mês
                      </span>
                      <span className="text-[11px] text-[var(--ink-dim)]">
                        {brl(PRECOS_PLANOS[modalCheckoutPlano].anualTotal)} cobrado 1x ao ano
                      </span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="font-medium text-[var(--ink-dim)]">Como deseja pagar na Sync Pay?</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormaPagamento("PIX")}
                      className={`flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-colors duration-150 ${
                        formaPagamento === "PIX"
                          ? "border-[var(--accent)] bg-[var(--sidebar-bg)]"
                          : "border-[var(--border-soft)] bg-[var(--paper)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                        <QrCode size={14} style={{ color: "var(--accent-text)" }} />
                        PIX na Tela
                      </span>
                      <span className="text-[11px] text-[var(--ink-dim)]">
                        QR Code e Copia e Cola imediato
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFormaPagamento("RECORRENTE")}
                      className={`flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition-colors duration-150 ${
                        formaPagamento === "RECORRENTE"
                          ? "border-[var(--accent)] bg-[var(--sidebar-bg)]"
                          : "border-[var(--border-soft)] bg-[var(--paper)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                        <CreditCard size={14} style={{ color: "var(--accent-text)" }} />
                        Cartão / PIX Auto
                      </span>
                      <span className="text-[11px] text-[var(--ink-dim)]">
                        Assinatura recorrente Sync Pay
                      </span>
                    </button>
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="font-medium text-[var(--ink-dim)]">Nome ou Razão Social</span>
                  <input
                    type="text"
                    required
                    value={nomePagador}
                    onChange={(e) => setNomePagador(e.target.value)}
                    placeholder="Nome completo ou razão social"
                    className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="font-medium text-[var(--ink-dim)]">CPF ou CNPJ</span>
                    <input
                      type="text"
                      required
                      value={cpfCnpjPagador}
                      onChange={(e) => setCpfCnpjPagador(formatarCpfCnpj(e.target.value))}
                      placeholder="000.000.000-00"
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="font-medium text-[var(--ink-dim)]">WhatsApp / Telefone</span>
                    <input
                      type="text"
                      value={telefonePagador}
                      onChange={(e) => setTelefonePagador(formatarTelefoneBr(e.target.value))}
                      placeholder="(11) 99999-9999"
                      className="h-9 w-full rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-3 text-sm text-[var(--ink)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="space-y-1.5 rounded-lg border border-[var(--border-soft)] bg-[var(--sidebar-bg)] p-3">
                  <span className="font-medium text-[var(--ink-dim)]">
                    Cupom de desconto (opcional)
                  </span>
                  {cupomAplicado ? (
                    <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700">
                      <div>
                        <span className="font-mono font-bold">{cupomAplicado.codigo}</span>{" "}
                        aplicado (-{cupomAplicado.percentualDesconto}% OFF) · Total:{" "}
                        <strong className="tabular-nums">
                          {brl(
                            Math.max(
                              1,
                              Number(
                                (
                                  (cicloSelecionado === "anual"
                                    ? PRECOS_PLANOS[modalCheckoutPlano].anualTotal
                                    : PRECOS_PLANOS[modalCheckoutPlano].mensal) *
                                  (1 - cupomAplicado.percentualDesconto / 100)
                                ).toFixed(2),
                              ),
                            ),
                          )}
                        </strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCupomAplicado(null);
                          setCupomDigitado("");
                        }}
                        className="text-[11px] font-semibold underline"
                      >
                        Remover
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={cupomDigitado}
                        onChange={(e) => setCupomDigitado(e.target.value.toUpperCase())}
                        placeholder="Digite seu código promocional"
                        className="h-8 flex-1 rounded-md border border-[var(--border-soft)] bg-[var(--paper)] px-2.5 font-mono text-xs uppercase text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={validandoCupom || !cupomDigitado.trim()}
                        onClick={() => void aplicarCupomCheckout()}
                        className="inline-flex h-8 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--paper)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--paper-2)] disabled:opacity-50"
                      >
                        {validandoCupom ? "..." : "Aplicar"}
                      </button>
                    </div>
                  )}
                  {erroCupom && <p className="text-[11px] font-medium text-rose-600">{erroCupom}</p>}
                </div>

                {erro && (
                  <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs font-medium text-rose-600">
                    {erro}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-soft)] pt-4">
                  <span className="text-[11px] text-[var(--ink-dim)]">
                    Processado via Sync Pay · TLS 1.3
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={processandoCobranca}
                      onClick={() => setModalCheckoutPlano(null)}
                      className="h-9 rounded-md px-3 font-medium text-[var(--ink-dim)] hover:bg-[var(--paper-2)]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={processandoCobranca}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 font-semibold text-[var(--on-accent)] hover:opacity-90 disabled:opacity-60"
                    >
                      {processandoCobranca ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />
                          <span>Processando...</span>
                        </>
                      ) : formaPagamento === "PIX" ? (
                        <>
                          <QrCode size={14} />
                          <span>Gerar QR Code PIX</span>
                        </>
                      ) : (
                        <>
                          <ExternalLink size={14} />
                          <span>Ir para checkout Sync Pay</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
