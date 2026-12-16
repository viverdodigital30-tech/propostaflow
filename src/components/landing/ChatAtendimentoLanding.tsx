import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { gerarLinkWhatsApp, WHATSAPP_COMERCIAL_EXIBICAO } from "../../lib/assinatura";

type Props = {
  onCriarConta: () => void;
  onVerPlanos: () => void;
};

type MensagemChat = {
  id: string;
  autor: "bot" | "usuario";
  texto: string;
  acao?: "criar_conta" | "ver_planos" | "whatsapp_enterprise";
};

const PERGUNTAS_RAPIDAS = [
  "Planos e valores",
  "Como funciona o teste grátis?",
  "Validade jurídica SHA-256",
  "Plano Enterprise",
  "Formas de pagamento",
];

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function responderDuvida(pergunta: string): Omit<MensagemChat, "id" | "autor"> {
  const q = normalizar(pergunta);

  if (q.includes("enterprise") || q.includes("consultor") || q.includes("dominio") || q.includes("whitelabel") || q.includes("cname")) {
    return {
      texto:
        "O Plano Enterprise custa R$ 616,55/mês no ciclo mensal ou R$ 505,08/mês no plano anual (R$ 6.060,96/ano). Ele inclui White Label com domínio próprio, até 30 áreas de trabalho, 200 membros, 5.000 propostas e implantação assistida. Você pode falar agora com nosso consultor no WhatsApp ou contratar direto pelo painel.",
      acao: "whatsapp_enterprise",
    };
  }

  if (
    q.includes("plano") ||
    q.includes("valor") ||
    q.includes("preco") ||
    q.includes("mensal") ||
    q.includes("anual") ||
    q.includes("custa") ||
    q.includes("starter")
  ) {
    return {
      texto:
        "Todos os cadastros ganham 14 dias de teste grátis completo (sem cartão). Depois você escolhe o ciclo Mensal ou Anual entre: Starter (R$ 92,15/mês ou R$ 70,84/mês no anual), Pro (R$ 236,55/mês ou R$ 183,08/mês no anual) e Enterprise (R$ 616,55/mês ou R$ 505,08/mês no anual).",
      acao: "ver_planos",
    };
  }

  if (q.includes("teste") || q.includes("gratis") || q.includes("14") || q.includes("avaliacao")) {
    return {
      texto:
        "Você cria sua conta em menos de 1 minuto, sem cadastrar cartão de crédito, e testa todos os recursos profissionais por 14 dias. Após esse prazo, basta escolher um plano para continuar operando com todo o seu histórico preservado.",
      acao: "criar_conta",
    };
  }

  if (
    q.includes("juridic") ||
    q.includes("assinatura") ||
    q.includes("aceite") ||
    q.includes("sha") ||
    q.includes("lei") ||
    q.includes("validade") ||
    q.includes("contrato")
  ) {
    return {
      texto:
        "Sim! Quando seu cliente aprova a proposta pelo link exclusivo, geramos um certificado com data/hora oficial e Hash criptográfico SHA-256 conforme a MP 2.200-2/2001 e Lei 14.063/2020. Tanto você quanto o cliente recebem o comprovante por e-mail na hora.",
    };
  }

  if (
    q.includes("pagar") ||
    q.includes("pagamento") ||
    q.includes("pix") ||
    q.includes("cartao") ||
    q.includes("fatura") ||
    q.includes("cancel")
  ) {
    return {
      texto:
        "Aceitamos PIX com QR Code e Copia e Cola direto na tela (liberação automática em segundos) e assinatura recorrente processada com segurança pela Sync Pay. Você escolhe entre pagamento Mensal ou Anual.",
      acao: "ver_planos",
    };
  }

  if (
    q.includes("abriu") ||
    q.includes("leitura") ||
    q.includes("rastre") ||
    q.includes("visualiz") ||
    q.includes("alerta") ||
    q.includes("notifica")
  ) {
    return {
      texto:
        "Cada proposta possui um link único rastreado. Assim que o cliente abre o documento no celular ou computador, você recebe um alerta por e-mail em tempo real e acompanha quantas vezes ele leu no seu Pipeline.",
    };
  }

  if (q.includes("planilha") || q.includes("csv") || q.includes("excel") || q.includes("import")) {
    return {
      texto:
        "Você pode importar toda a sua base atual de Clientes e de Produtos & Serviços em segundos enviando uma planilha CSV, além de exportar propostas em PDF A4 executivo.",
    };
  }

  if (q.includes("segur") || q.includes("lgpd") || q.includes("senha") || q.includes("dados")) {
    return {
      texto:
        "Operamos com banco de dados em São Paulo, isolamento total entre contas (FORCE RLS), verificação de e-mail por código, criptografia Bcrypt nas senhas e exportação completa de dados LGPD em JSON.",
    };
  }

  return {
    texto: `Posso encaminhar sua dúvida diretamente para um especialista da nossa equipe no WhatsApp ${WHATSAPP_COMERCIAL_EXIBICAO}. Basta clicar no botão verde abaixo que sua pergunta já vai preenchida!`,
  };
}

export function ChatAtendimentoLanding({ onCriarConta, onVerPlanos }: Props) {
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const [ultimaPergunta, setUltimaPergunta] = useState("");
  const [mensagens, setMensagens] = useState<MensagemChat[]>([
    {
      id: "boas-vindas",
      autor: "bot",
      texto:
        "Olá! Sou o assistente virtual do PropostaFlow. Tire suas dúvidas aqui na hora ou fale direto com nosso time no WhatsApp.",
    },
  ]);

  const fimListaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (aberto) {
      fimListaRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [mensagens, aberto]);

  const enviarPergunta = (conteudo: string) => {
    const limpa = conteudo.trim();
    if (!limpa) return;

    setUltimaPergunta(limpa);
    setTexto("");

    const msgUsuario: MensagemChat = {
      id: `u-${Date.now()}`,
      autor: "usuario",
      texto: limpa,
    };

    const resposta = responderDuvida(limpa);
    const msgBot: MensagemChat = {
      id: `b-${Date.now() + 1}`,
      autor: "bot",
      ...resposta,
    };

    setMensagens((atuais) => [...atuais, msgUsuario, msgBot]);
  };

  const mensagemWhatsApp = ultimaPergunta
    ? `Olá! Vim pelo site do PropostaFlow e gostaria de ajuda com esta dúvida: "${ultimaPergunta}"`
    : "Olá! Vim pelo site do PropostaFlow e gostaria de falar com um especialista.";

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {aberto && (
        <div className="mb-3 flex w-[calc(100vw-2.5rem)] max-w-[350px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#0A1124] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500/20 text-sky-400">
                <Sparkles size={15} />
              </span>
              <div>
                <p className="text-xs font-bold leading-tight">Atendimento PropostaFlow</p>
                <p className="text-[11px] text-emerald-400">Assistente online · Resposta imediata</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAberto(false)}
              aria-label="Fechar atendimento"
              className="rounded-md p-1 text-slate-400 transition-colors duration-150 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          <div className="max-h-72 space-y-3 overflow-y-auto bg-slate-50/80 p-3.5 text-xs">
            {mensagens.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.autor === "usuario" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.autor === "usuario"
                      ? "rounded-br-sm bg-[#0284c7] font-medium text-white"
                      : "rounded-bl-sm border border-slate-200/90 bg-white text-slate-700 shadow-sm"
                  }`}
                >
                  <p>{m.texto}</p>

                  {m.acao === "criar_conta" && (
                    <button
                      type="button"
                      onClick={() => {
                        setAberto(false);
                        onCriarConta();
                      }}
                      className="mt-2 inline-flex items-center gap-1 font-bold text-[#0284c7] hover:underline"
                    >
                      <span>Criar conta gratuita agora</span>
                      <ArrowUpRight size={13} />
                    </button>
                  )}

                  {m.acao === "ver_planos" && (
                    <button
                      type="button"
                      onClick={() => {
                        setAberto(false);
                        onVerPlanos();
                      }}
                      className="mt-2 inline-flex items-center gap-1 font-bold text-[#0284c7] hover:underline"
                    >
                      <span>Ver tabela de planos</span>
                      <ArrowUpRight size={13} />
                    </button>
                  )}

                  {m.acao === "whatsapp_enterprise" && (
                    <a
                      href={gerarLinkWhatsApp(
                        "Olá! Quero falar com um consultor sobre o Plano Enterprise do PropostaFlow.",
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline"
                    >
                      <span>Falar com consultor Enterprise</span>
                      <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </div>
            ))}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {PERGUNTAS_RAPIDAS.map((sugestao) => (
                <button
                  key={sugestao}
                  type="button"
                  onClick={() => enviarPergunta(sugestao)}
                  className="rounded-full border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-medium text-[#0284c7] transition-colors duration-150 hover:bg-sky-50"
                >
                  {sugestao}
                </button>
              ))}
            </div>
            <div ref={fimListaRef} />
          </div>

          <form
            onSubmit={(ev) => {
              ev.preventDefault();
              enviarPergunta(texto);
            }}
            className="flex items-center gap-1.5 border-t border-slate-200 bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Digite sua dúvida..."
              className="h-8 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0284c7] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Enviar mensagem"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0284c7] text-white transition-opacity duration-150 hover:opacity-90"
            >
              <Send size={14} />
            </button>
          </form>

          <div className="border-t border-slate-100 bg-emerald-50/70 px-3 py-2">
            <a
              href={gerarLinkWhatsApp(mensagemWhatsApp)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white shadow-sm transition-colors duration-150 hover:bg-emerald-700"
            >
              <MessageCircle size={15} />
              <span>Chamar especialista no WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-label="Abrir atendimento e WhatsApp PropostaFlow"
        className="ml-auto flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3.5 text-xs font-bold text-white shadow-[0_14px_30px_-6px_rgba(5,150,105,0.55)] transition-transform duration-150 hover:scale-105"
      >
        <MessageCircle size={20} />
        <span className="hidden sm:inline">{aberto ? "Fechar chat" : "Dúvidas? Fale conosco"}</span>
      </button>
    </div>
  );
}
