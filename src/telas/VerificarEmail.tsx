import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, LogOut, MailCheck, RefreshCw, ShieldCheck } from "lucide-react";
import {
  confirmarCodigoVerificacaoEmail,
  enviarCodigoVerificacaoEmail,
} from "../lib/seguranca";
import { LogoPropostaFlow } from "../components/LogoPropostaFlow";

type Props = {
  email: string;
  onVerificado: () => void;
  onSair: () => void;
};

export function VerificarEmail({ email, onVerificado, onSair }: Props) {
  const [digitos, setDigitos] = useState<string[]>(["", "", "", "", "", ""]);
  const [enviando, setEnviando] = useState(false);
  const [validando, setValidando] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const disparouInicial = useRef(false);

  const dispararEnvio = async () => {
    setErro("");
    setAviso("");
    setEnviando(true);
    const res = await enviarCodigoVerificacaoEmail();
    setEnviando(false);
    if (res.ok) {
      setAviso(`Código de 6 dígitos enviado para ${email}. Verifique também a pasta Spam/Promoções.`);
      setCooldown(45);
    } else {
      setErro(res.erro || "Não foi possível enviar o código.");
    }
  };

  useEffect(() => {
    if (disparouInicial.current) return;
    disparouInicial.current = true;
    void dispararEnvio();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const atualizarDigito = (idx: number, valor: string) => {
    const apenasNum = valor.replace(/\D/g, "").slice(-1);
    const copia = [...digitos];
    copia[idx] = apenasNum;
    setDigitos(copia);
    if (apenasNum && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const aoColar = (ev: React.ClipboardEvent<HTMLInputElement>) => {
    const colado = ev.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!colado) return;
    ev.preventDefault();
    const novo = ["", "", "", "", "", ""];
    for (let i = 0; i < colado.length; i++) novo[i] = colado[i];
    setDigitos(novo);
    inputsRef.current[Math.min(5, colado.length)]?.focus();
  };

  const aoTeclar = (idx: number, ev: React.KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === "Backspace" && !digitos[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const submeter = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const codigo = digitos.join("");
    if (codigo.length !== 6) {
      setErro("Digite os 6 números enviados para o seu e-mail.");
      return;
    }
    setErro("");
    setValidando(true);
    const res = await confirmarCodigoVerificacaoEmail(codigo);
    setValidando(false);
    if (res.ok) {
      onVerificado();
    } else {
      setErro(res.erro || "Código inválido.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f5f7] p-4 text-[#09090b]">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between bg-[#0A1124] px-6 py-4">
          <LogoPropostaFlow variante="horizontal" fundo="escuro" className="h-7 w-auto" />
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-400">
            <ShieldCheck size={12} /> Acesso protegido
          </span>
        </div>

        <form onSubmit={submeter} className="space-y-5 p-6 sm:p-7">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-600/10 text-blue-600">
              <MailCheck size={24} />
            </div>
            <h1 className="mt-3 text-xl font-semibold tracking-tight text-slate-950">
              Confirme seu e-mail para continuar
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Para garantir que sua conta é real e manter o isolamento total dos dados, digite o
              código de 6 dígitos enviado para <strong className="text-slate-900">{email}</strong>.
            </p>
          </div>

          {aviso && (
            <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700">
              {aviso}
            </div>
          )}

          {erro && (
            <div className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700">
              {erro}
            </div>
          )}

          <div className="flex justify-center gap-2 sm:gap-2.5">
            {digitos.map((d, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputsRef.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={idx === 0 ? "one-time-code" : "off"}
                maxLength={1}
                value={d}
                onPaste={aoColar}
                onChange={(e) => atualizarDigito(idx, e.target.value)}
                onKeyDown={(e) => aoTeclar(idx, e)}
                aria-label={`Dígito ${idx + 1}`}
                className="h-12 w-11 rounded-lg border border-slate-300 bg-slate-50 text-center font-mono text-xl font-bold text-slate-950 focus:border-[#2563eb] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20 sm:h-13 sm:w-12"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={validando || digitos.join("").length < 6}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#2563eb] text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-55"
          >
            {validando ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Validando código...
              </>
            ) : (
              <>
                <CheckCircle2 size={16} /> Confirmar e liberar acesso
              </>
            )}
          </button>

          <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-xs">
            <button
              type="button"
              disabled={enviando || cooldown > 0}
              onClick={() => void dispararEnvio()}
              className="inline-flex items-center gap-1.5 font-medium text-[#2563eb] hover:underline disabled:text-slate-400 disabled:no-underline"
            >
              <RefreshCw size={13} className={enviando ? "animate-spin" : ""} />
              <span>
                {cooldown > 0
                  ? `Reenviar em ${cooldown}s`
                  : enviando
                    ? "Enviando..."
                    : "Reenviar código"}
              </span>
            </button>

            <button
              type="button"
              onClick={onSair}
              className="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-slate-900"
            >
              <LogOut size={13} />
              <span>Trocar conta</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
