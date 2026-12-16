import { useMemo, useState } from "react";
import { ArrowRight, Check, Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";
import {
  avaliarForcaSenha,
  confirmarRecuperacaoSenha,
  registrarContaSegura,
  solicitarRecuperacaoSenha,
  verificarSenhaVazada,
} from "../lib/seguranca";
import { LogoPropostaFlow } from "../components/LogoPropostaFlow";

type Modo = "entrar" | "criar" | "recuperar";

type Props = {
  modoInicial?: "entrar" | "criar";
  onVoltarLanding?: () => void;
};

export function Auth({ modoInicial = "entrar", onVoltarLanding }: Props) {
  const [modo, setModo] = useState<Modo>(modoInicial);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [codigoEnviado, setCodigoEnviado] = useState(false);
  const [codigoRec, setCodigoRec] = useState("");

  const forcaSenha = useMemo(() => avaliarForcaSenha(senha), [senha]);

  const enviar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!supabase) return;
    setErro("");
    setAviso("");

    if (!email.trim()) {
      setErro("Informe seu e-mail.");
      return;
    }

    try {
      setCarregando(true);
      if (modo === "recuperar") {
        if (!codigoEnviado) {
          const r = await solicitarRecuperacaoSenha(email.trim().toLowerCase());
          if (!r.ok) {
            setErro(r.erro || "Não foi possível enviar o código.");
            return;
          }
          setCodigoEnviado(true);
          setAviso("Se o e-mail estiver cadastrado, enviamos um código de 6 dígitos. Ele vale por 10 minutos.");
          return;
        }
        if (!forcaSenha.valida) {
          setErro(forcaSenha.mensagemErro);
          return;
        }
        if (await verificarSenhaVazada(senha)) {
          setErro("Esta senha já apareceu em vazamentos públicos. Escolha uma senha exclusiva.");
          return;
        }
        const r = await confirmarRecuperacaoSenha({
          email: email.trim().toLowerCase(),
          codigo: codigoRec,
          novaSenha: senha,
        });
        if (!r.ok) {
          setErro(r.erro || "Código inválido ou expirado.");
          return;
        }
        setSenha("");
        setCodigoRec("");
        setCodigoEnviado(false);
        setModo("entrar");
        setAviso("Senha redefinida com sucesso. Entre com a nova senha.");
        return;
      }

      if (modo === "criar") {
        if (!forcaSenha.valida) {
          setErro(forcaSenha.mensagemErro);
          return;
        }
        const vazada = await verificarSenhaVazada(senha);
        if (vazada) {
          setErro(
            "Esta senha já apareceu em vazamentos públicos de dados. Por segurança, escolha uma senha exclusiva.",
          );
          return;
        }

        const senhaDigitada = senha;
        const emailLimpo = email.trim().toLowerCase();
        const reg = await registrarContaSegura({ email: emailLimpo, senha: senhaDigitada, nome: nome.trim() });
        if (!reg.ok) {
          setErro(reg.erro || "Não foi possível criar a conta.");
          return;
        }
        setSenha("");
        const { error } = await supabase.auth.signInWithPassword({
          email: emailLimpo,
          password: senhaDigitada,
        });
        if (error) throw error;
        return;
      }

      if (senha.length < 6) {
        setErro("Informe sua senha de acesso.");
        return;
      }

      const senhaLogin = senha;
      setSenha("");

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: senhaLogin,
      });
      if (error) throw error;
    } catch (e: any) {
      const msg = String(e?.message || "");
      if (msg.includes("Invalid login credentials")) {
        setErro("E-mail ou senha incorretos.");
      } else if (msg.includes("User already registered")) {
        setErro("Já existe uma conta cadastrada com este e-mail.");
      } else {
        setErro(msg || "Não foi possível concluir a autenticação. Tente novamente.");
      }
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#fafafa] text-[#09090b]">
      <div className="hidden w-[44%] flex-col justify-between border-r border-black/10 bg-[#0A1124] p-12 text-[#f4f4f5] lg:flex">
        <div className="flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onVoltarLanding}
            className="flex items-center text-left"
            aria-label="Voltar para a página inicial"
          >
            <LogoPropostaFlow variante="horizontal" fundo="escuro" className="h-9 w-auto" />
          </button>
        </div>

        <div className="max-w-md space-y-4">
          <h1 className="font-editorial text-4xl font-medium leading-[1.12] tracking-tight text-white">
            Propostas comerciais com a identidade de cada empresa.
          </h1>
          <p className="text-sm leading-relaxed text-[#a1a1aa]">
            Centralize empresas, catálogo de serviços, clientes e propostas em PDF editorial com
            isolamento seguro na nuvem.
          </p>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-[#94a3b8]">
          <ShieldCheck size={14} className="text-[#38BDF8]" />
          Senhas protegidas com hash irreversível Bcrypt + verificação por código no e-mail + isolamento RLS
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm space-y-6">
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={onVoltarLanding}
              className="flex items-center text-left"
              aria-label="PropostaFlow"
            >
              <LogoPropostaFlow variante="horizontal" fundo="claro" className="h-8 w-auto" />
            </button>
          </div>

          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              {modo === "entrar" && "Entrar na plataforma"}
              {modo === "criar" && "Criar conta"}
              {modo === "recuperar" && "Recuperar senha"}
            </h2>
            <p className="mt-1 text-sm text-[#63666f]">
              {modo === "entrar" && "Acesse seus ambientes, catálogo e propostas."}
              {modo === "criar" && "Comece gratuitamente e configure sua primeira empresa."}
              {modo === "recuperar" && "Informe seu e-mail para receber um código de 6 dígitos."}
            </p>
          </div>

          <form onSubmit={enviar} className="space-y-4">
            {modo === "criar" && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#63666f]">Seu nome</span>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Mariana Souza"
                  className="h-10 w-full rounded-md border border-black/15 bg-white px-3 text-sm text-[#09090b] focus:border-[#09090b] focus:outline-none"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#63666f]">E-mail</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@suaempresa.com.br"
                className="h-10 w-full rounded-md border border-black/15 bg-white px-3 text-sm text-[#09090b] focus:border-[#09090b] focus:outline-none"
              />
            </label>

            {modo === "recuperar" && codigoEnviado && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#63666f]">Código de 6 dígitos</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={codigoRec}
                  onChange={(e) => setCodigoRec(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="h-10 w-full rounded-md border border-black/15 bg-white px-3 text-sm tracking-[0.3em] text-[#09090b] focus:border-[#09090b] focus:outline-none"
                />
              </label>
            )}

            {(modo === "entrar" || modo === "criar" || (modo === "recuperar" && codigoEnviado)) && (
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between">
                {modo === "criar" || modo === "recuperar" ? (
                  <span className="text-xs font-medium text-[#63666f]">
                    {modo === "recuperar" ? "Nova senha" : "Senha"}
                  </span>
                ) : (
                  <span className="text-xs font-medium text-[#63666f]">Senha</span>
                )}
                  {modo === "entrar" && (
                    <button
                      type="button"
                      onClick={() => {
                        setModo("recuperar");
                        setErro("");
                        setAviso("");
                      }}
                      className="text-xs text-[#63666f] hover:text-[#09090b] hover:underline"
                    >
                      Esqueci a senha
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={verSenha ? "text" : "password"}
                    required
                    autoComplete={modo === "criar" ? "new-password" : "current-password"}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder={
                      modo === "criar" ? "8+ caracteres, maiúscula, número e símbolo" : "Sua senha"
                    }
                    className="h-10 w-full rounded-md border border-black/15 bg-white pl-3 pr-10 text-sm text-[#09090b] focus:border-[#09090b] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={verSenha ? "Ocultar senha" : "Mostrar senha"}
                    onClick={() => setVerSenha((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#63666f] hover:text-[#09090b]"
                  >
                    {verSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {modo === "criar" && senha.length > 0 && (
                  <div className="space-y-2 pt-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#63666f]">Força da senha:</span>
                      <span className="font-semibold text-[#09090b]">{forcaSenha.nivel}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((nivel) => (
                        <div
                          key={nivel}
                          className={`h-1 rounded-full ${
                            forcaSenha.pontuacao >= nivel
                              ? forcaSenha.pontuacao >= 4
                                ? "bg-emerald-600"
                                : forcaSenha.pontuacao >= 3
                                  ? "bg-blue-600"
                                  : "bg-amber-500"
                              : "bg-black/10"
                          }`}
                        />
                      ))}
                    </div>
                    <ul className="grid grid-cols-2 gap-1 text-[#52525b]">
                      {[
                        [forcaSenha.requisitos.tamanhoMinimo, "8+ caracteres"],
                        [forcaSenha.requisitos.maiuscula, "Letra maiúscula"],
                        [forcaSenha.requisitos.minuscula, "Letra minúscula"],
                        [forcaSenha.requisitos.numero, "Número (0-9)"],
                        [forcaSenha.requisitos.simbolo, "Símbolo (@#$!)"],
                      ].map(([ok, rotulo]) => (
                        <li
                          key={String(rotulo)}
                          className={`flex items-center gap-1 ${ok ? "text-emerald-700" : ""}`}
                        >
                          <Check size={11} className={ok ? "opacity-100" : "opacity-30"} />
                          <span>{rotulo}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </label>
            )}

            {erro && (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {erro}
              </p>
            )}
            {aviso && (
              <p className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                {aviso}
              </p>
            )}

            <button
              type="submit"
              disabled={carregando}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#09090b] text-sm font-medium text-white transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
            >
              {carregando ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <span>
                    {modo === "entrar" && "Entrar"}
                    {modo === "criar" && "Criar conta"}
                    {modo === "recuperar" && (codigoEnviado ? "Redefinir senha" : "Enviar código")}
                  </span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          <div className="border-t border-black/10 pt-4 text-center text-xs text-[#63666f]">
            {modo === "entrar" ? (
              <>
                Ainda não tem conta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setModo("criar");
                    setErro("");
                    setAviso("");
                  }}
                  className="font-semibold text-[#09090b] hover:underline"
                >
                  Criar agora
                </button>
              </>
            ) : (
              <>
                Já possui conta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setModo("entrar");
                    setErro("");
                    setAviso("");
                  }}
                  className="font-semibold text-[#09090b] hover:underline"
                >
                  Voltar ao login
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
