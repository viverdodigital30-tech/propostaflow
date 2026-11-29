import type React from "react";
import type { TemaId } from "./tipos";

export const TEMAS: Record<
  TemaId,
  { nome: string; descricao: string; modo: "claro" | "escuro"; corPadrao: string; vars: Record<string, string> }
> = {
  "light-editorial": {
    nome: "Claro estúdio",
    descricao: "Fundo branco puro e superfícies neutras de alto contraste.",
    modo: "claro",
    corPadrao: "#111827",
    vars: {
      "--app-bg": "#ffffff",
      "--sidebar-bg": "#fafafa",
      "--paper": "#ffffff",
      "--paper-2": "#f4f4f5",
      "--canvas-bg": "#f2f3f5",
      "--canvas-dot": "rgba(17, 24, 39, 0.08)",
      "--ink": "#09090b",
      "--ink-dim": "#63666f",
      "--accent": "#1d4ed8",
      "--accent-soft": "rgba(29, 78, 216, 0.08)",
      "--border-soft": "rgba(9, 9, 11, 0.09)",
      "--border-strong": "rgba(9, 9, 11, 0.16)",
      "--on-accent": "#ffffff",
    },
  },
  "light-emerald": {
    nome: "Claro papel",
    descricao: "Tom marfim suave inspirado em papelaria executiva.",
    modo: "claro",
    corPadrao: "#0f766e",
    vars: {
      "--app-bg": "#fbfaf8",
      "--sidebar-bg": "#f5f4f0",
      "--paper": "#ffffff",
      "--paper-2": "#f1f0eb",
      "--canvas-bg": "#eeece6",
      "--canvas-dot": "rgba(28, 25, 23, 0.08)",
      "--ink": "#18181b",
      "--ink-dim": "#615e57",
      "--accent": "#0f766e",
      "--accent-soft": "rgba(15, 118, 110, 0.09)",
      "--border-soft": "rgba(24, 24, 27, 0.09)",
      "--border-strong": "rgba(24, 24, 27, 0.16)",
      "--on-accent": "#ffffff",
    },
  },
  "dark-gold": {
    nome: "Escuro grafite",
    descricao: "Superfícies carbono minimalistas para leitura confortável.",
    modo: "escuro",
    corPadrao: "#d9a94a",
    vars: {
      "--app-bg": "#09090b",
      "--sidebar-bg": "#0e0e11",
      "--paper": "#121216",
      "--paper-2": "#1a1a20",
      "--canvas-bg": "#070709",
      "--canvas-dot": "rgba(255, 255, 255, 0.08)",
      "--ink": "#f4f4f5",
      "--ink-dim": "#9ca3af",
      "--accent": "#d9a94a",
      "--accent-soft": "rgba(217, 169, 74, 0.14)",
      "--border-soft": "rgba(255, 255, 255, 0.09)",
      "--border-strong": "rgba(255, 255, 255, 0.17)",
      "--on-accent": "#09090b",
    },
  },
  "dark-indigo": {
    nome: "Escuro obsessivo",
    descricao: "Azul noturno profundo com contraste nítido.",
    modo: "escuro",
    corPadrao: "#6366f1",
    vars: {
      "--app-bg": "#080a10",
      "--sidebar-bg": "#0c0f18",
      "--paper": "#101420",
      "--paper-2": "#171d2e",
      "--canvas-bg": "#06080d",
      "--canvas-dot": "rgba(226, 232, 240, 0.08)",
      "--ink": "#f1f5f9",
      "--ink-dim": "#94a3b8",
      "--accent": "#6366f1",
      "--accent-soft": "rgba(99, 102, 241, 0.15)",
      "--border-soft": "rgba(226, 232, 240, 0.09)",
      "--border-strong": "rgba(226, 232, 240, 0.17)",
      "--on-accent": "#ffffff",
    },
  },
};

export const CORES_MARCA = [
  { nome: "Preto executivo", hex: "#18181b" },
  { nome: "Azul cobalto", hex: "#1d4ed8" },
  { nome: "Verde floresta", hex: "#0f766e" },
  { nome: "Ouro envelhecido", hex: "#a16207" },
  { nome: "Índigo", hex: "#4f46e5" },
  { nome: "Terracota", hex: "#b45309" },
  { nome: "Borgonha", hex: "#881337" },
  { nome: "Esmeralda", hex: "#15803d" },
];

export function hexValido(cor?: string): cor is string {
  return Boolean(cor && /^#[0-9a-fA-F]{6}$/.test(cor.trim()));
}

function rgbDeHex(hex: string): [number, number, number] {
  const limpo = hex.replace("#", "");
  return [
    parseInt(limpo.slice(0, 2), 16),
    parseInt(limpo.slice(2, 4), 16),
    parseInt(limpo.slice(4, 6), 16),
  ];
}

function luminanciaHex(hex: string): number {
  const [r, g, b] = rgbDeHex(hex).map((canal) => {
    const s = canal / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function clarearParaEscuro(hex: string): string {
  if (!hexValido(hex)) return "#818cf8";
  if (luminanciaHex(hex) >= 0.28) return hex;
  const [r, g, b] = rgbDeHex(hex);
  const misturar = (c: number) => Math.min(255, Math.round(c + (255 - c) * 0.42));
  const paraHex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${paraHex(misturar(r))}${paraHex(misturar(g))}${paraHex(misturar(b))}`;
}

export function textoSobreCor(hex: string): "#09090b" | "#ffffff" {
  if (!hexValido(hex)) return "#ffffff";
  return luminanciaHex(hex) > 0.38 ? "#09090b" : "#ffffff";
}

export function corSuave(hex: string, opacidade: number): string {
  if (!hexValido(hex)) return `rgba(29, 78, 216, ${opacidade})`;
  const [r, g, b] = rgbDeHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${opacidade})`;
}

export function varsDoTema(id: TemaId, corMarca?: string): React.CSSProperties {
  const tema = TEMAS[id] ?? TEMAS["light-editorial"];
  const accent = hexValido(corMarca) ? corMarca.trim() : tema.vars["--accent"];
  const accentText = tema.modo === "escuro" ? clarearParaEscuro(accent) : accent;
  const softAlpha = tema.modo === "escuro" ? 0.16 : 0.08;
  return {
    ...tema.vars,
    "--accent": accent,
    "--accent-text": accentText,
    "--accent-soft": corSuave(accent, softAlpha),
    "--on-accent": textoSobreCor(accent),
  } as React.CSSProperties;
}
