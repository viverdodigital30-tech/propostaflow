import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "../lib/supabase";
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
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setAviso("Enviamos um link de redefinição para o seu e-mail.");
        return;
      }

      if (senha.length < 6) {
        setErro("A senha precisa ter pelo menos 6 caracteres.");
        return;
      }

      if (modo === "criar") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: senha,
          options: { data: { nome: nome.trim() } },
        });
        if (error) throw error;
        if (!data.session) {
          setAviso("Conta criada. Verifique sua caixa de entrada para confirmar o e-mail e entrar.");
          setModo("entrar");
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: senha,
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

        <p className="text-xs text-[#71717a]">Ambiente multi-empresa conectado ao Supabase</p>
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
              {modo === "recuperar" && "Informe seu e-mail para receber o link de recuperação."}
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

            {modo !== "recuperar" && (
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#63666f]">Senha</span>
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
                    placeholder="Mínimo 6 caracteres"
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
                    {modo === "recuperar" && "Enviar link"}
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
