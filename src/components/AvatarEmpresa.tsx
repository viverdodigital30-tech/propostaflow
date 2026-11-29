import type { Empresa } from "../lib/tipos";
import { iniciaisDaEmpresa } from "../lib/empresas";
import { hexValido, textoSobreCor } from "../lib/temas";

type Props = {
  empresa: Pick<Empresa, "nome" | "logoUrl" | "corMarca">;
  tamanho?: "sm" | "md" | "lg";
};

const DIMENSOES = {
  sm: "h-8 w-8 text-xs rounded-lg",
  md: "h-10 w-10 text-sm rounded-lg",
  lg: "h-12 w-12 text-base rounded-xl",
} as const;

export function AvatarEmpresa({ empresa, tamanho = "md" }: Props) {
  const cor = hexValido(empresa.corMarca) ? empresa.corMarca : "#1d4ed8";
  if (empresa.logoUrl) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden border border-[var(--border-soft)] bg-white p-1 ${DIMENSOES[tamanho]}`}
      >
        <img
          src={empresa.logoUrl}
          alt={`Logo de ${empresa.nome}`}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center font-semibold tracking-tight ${DIMENSOES[tamanho]}`}
      style={{ backgroundColor: cor, color: textoSobreCor(cor) }}
      aria-hidden="true"
    >
      {iniciaisDaEmpresa(empresa.nome)}
    </span>
  );
}
