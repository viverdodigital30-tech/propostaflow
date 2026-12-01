import { supabase, supabaseAtivo } from "./lib/supabase";

const ORIGEM_DO_BUILDER: string | null =
  "https://app.nucleodeia.com/estudio/novo?aula=f008bdbb-db68-435d-bcad-13d55f9cccfa";
const PREFIXO =
  "nucleo:v2:origem:https%3A%2F%2Fapp.nucleodeia.com%2Festudio%2Fnovo%3Faula%3Df008bdbb-db68-435d-bcad-13d55f9cccfa:";

const TABELAS_REMOTAS = new Set([
  "empresas",
  "clientes",
  "servicos",
  "modelos",
  "propostas",
  "logs_atividade",
  "membros_equipe",
  "perfis_conta",
]);

const agora = () => new Date().toISOString();
const novoId = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);

function conferir(colecao: string) {
  if (!/^[a-z0-9_]{1,40}$/.test(colecao)) {
    throw new Error('Nome de coleção inválido: "' + colecao + '".');
  }
}

function paraSnake(chave: string): string {
  return chave.replace(/[A-Z]/g, (letra) => "_" + letra.toLowerCase());
}

function paraCamel(chave: string): string {
  if (chave === "criado_em" || chave === "atualizado_em" || chave === "emitida_em") return chave;
  return chave.replace(/_([a-z])/g, (_, letra) => letra.toUpperCase());
}

function linhaParaObjeto(linha: Record<string, any>): Record<string, any> {
  const saida: Record<string, any> = {};
  for (const [k, v] of Object.entries(linha)) {
    if (k === "owner_id") continue;
    const chave = paraCamel(k);
    saida[chave] =
      chave === "preco" || chave === "desconto" || chave === "visualizacoes"
        ? Number(v ?? 0)
        : v;
  }
  return saida;
}

function objetoParaLinha(obj: Record<string, any>): Record<string, any> {
  const saida: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (v === undefined) continue;
    saida[paraSnake(k)] = v;
  }
  return saida;
}

function lerLocal(colecao: string): any[] {
  try {
    const salvo = localStorage.getItem(PREFIXO + colecao);
    if (salvo === null) return [];
    const lista = JSON.parse(salvo);
    if (
      !Array.isArray(lista) ||
      lista.some(
        (item) =>
          !item || typeof item !== "object" || Array.isArray(item) || typeof item.id !== "string" || !item.id,
      )
    ) {
      throw new Error("Formato inválido");
    }
    return lista;
  } catch {
    throw new Error(
      "Não foi possível ler os dados deste sistema no navegador. Os dados existentes foram preservados.",
    );
  }
}

function gravarLocal(colecao: string, lista: any[]) {
  try {
    localStorage.setItem(PREFIXO + colecao, JSON.stringify(lista));
  } catch {
    throw new Error("O navegador não tem mais espaço para guardar os dados deste sistema.");
  }
}

function usarRemoto(colecao: string) {
  return Boolean(supabaseAtivo && supabase && TABELAS_REMOTAS.has(colecao));
}

export const modoNuvem = supabaseAtivo;

export const db = {
  observar(callback: () => void) {
    const mudou = (ev: StorageEvent) => {
      if (!ev.key || ev.key.startsWith(PREFIXO)) callback();
    };
    addEventListener("storage", mudou);
    return () => removeEventListener("storage", mudou);
  },
  colecao<T extends { id: string; criado_em?: string; atualizado_em?: string } = any>(nome: string) {
    return {
      listar: async (): Promise<T[]> => {
        conferir(nome);
        if (usarRemoto(nome) && supabase) {
          const { data, error } = await supabase
            .from(nome)
            .select("*")
            .order("atualizado_em", { ascending: false });
          if (error) throw new Error(error.message);
          return (data ?? []).map(linhaParaObjeto) as T[];
        }
        return lerLocal(nome) as T[];
      },
      obter: async (id: string): Promise<T | null> => {
        conferir(nome);
        if (usarRemoto(nome) && supabase) {
          const { data, error } = await supabase.from(nome).select("*").eq("id", id).maybeSingle();
          if (error) throw new Error(error.message);
          return data ? (linhaParaObjeto(data) as T) : null;
        }
        return (lerLocal(nome).find((x) => x.id === id) as T) ?? null;
      },
      criar: async (dados: Omit<T, "id" | "criado_em" | "atualizado_em">): Promise<T> => {
        conferir(nome);
        if (usarRemoto(nome) && supabase) {
          const payload = {
            ...objetoParaLinha(dados as Record<string, any>),
            criado_em: agora(),
            atualizado_em: agora(),
          };
          const { data, error } = await supabase.from(nome).insert(payload).select("*").single();
          if (error) throw new Error(error.message);
          return linhaParaObjeto(data) as T;
        }
        const lista = lerLocal(nome);
        const item = { ...(dados || {}), id: novoId(), criado_em: agora(), atualizado_em: agora() };
        lista.unshift(item);
        gravarLocal(nome, lista);
        return item as T;
      },
      criarLote: async (itens: Omit<T, "id" | "criado_em" | "atualizado_em">[]): Promise<T[]> => {
        conferir(nome);
        if (itens.length === 0) return [];
        const ts = agora();
        if (usarRemoto(nome) && supabase) {
          const payloads = itens.map((dados) => ({
            ...objetoParaLinha(dados as Record<string, any>),
            criado_em: ts,
            atualizado_em: ts,
          }));
          const { data, error } = await supabase.from(nome).insert(payloads).select("*");
          if (error) throw new Error(error.message);
          return (data ?? []).map(linhaParaObjeto) as T[];
        }
        const lista = lerLocal(nome);
        const criados = itens.map((dados) => ({
          ...(dados || {}),
          id: novoId(),
          criado_em: ts,
          atualizado_em: ts,
        })) as T[];
        gravarLocal(nome, [...criados, ...lista]);
        return criados;
      },
      atualizar: async (
        id: string,
        dados: Partial<Omit<T, "id" | "criado_em" | "atualizado_em">>,
      ): Promise<T> => {
        conferir(nome);
        if (usarRemoto(nome) && supabase) {
          const payload = {
            ...objetoParaLinha(dados as Record<string, any>),
            atualizado_em: agora(),
          };
          const { data, error } = await supabase
            .from(nome)
            .update(payload)
            .eq("id", id)
            .select("*")
            .single();
          if (error) throw new Error(error.message);
          return linhaParaObjeto(data) as T;
        }
        const lista = lerLocal(nome);
        const i = lista.findIndex((x) => x.id === id);
        if (i < 0) throw new Error("Esse item não existe mais.");
        lista[i] = {
          ...lista[i],
          ...(dados || {}),
          id: lista[i].id,
          criado_em: lista[i].criado_em,
          atualizado_em: agora(),
        };
        gravarLocal(nome, lista);
        return lista[i] as T;
      },
      remover: async (id: string): Promise<void> => {
        conferir(nome);
        if (usarRemoto(nome) && supabase) {
          const { error } = await supabase.from(nome).delete().eq("id", id);
          if (error) throw new Error(error.message);
          return;
        }
        const lista = lerLocal(nome);
        const i = lista.findIndex((x) => x.id === id);
        if (i < 0) throw new Error("Esse item não existe mais.");
        lista.splice(i, 1);
        gravarLocal(nome, lista);
      },
    };
  },
};

export const arquivos = {
  async enviar(arquivo: Blob): Promise<{ id: string; url: string }> {
    const tipo = String(arquivo?.type || "");
    if (!arquivo || tipo.indexOf("image/") !== 0 || tipo.indexOf("svg") >= 0) {
      throw new Error("Só é possível enviar imagens JPG, PNG, WebP ou GIF.");
    }

    if (supabaseAtivo && supabase) {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (userId) {
        const ext = tipo.split("/")[1]?.replace("jpeg", "jpg") || "png";
        const id = novoId();
        const caminho = `${userId}/${id}.${ext}`;
        const { error } = await supabase.storage
          .from("logos")
          .upload(caminho, arquivo, { contentType: tipo, upsert: true });
        if (error) throw new Error("Não foi possível enviar o logotipo para a nuvem.");
        const { data } = supabase.storage.from("logos").getPublicUrl(caminho);
        return { id: caminho, url: data.publicUrl };
      }
    }

    const url = await new Promise<string>((pronto, falhou) => {
      const leitor = new FileReader();
      leitor.onload = () => pronto(String(leitor.result));
      leitor.onerror = () => falhou(new Error("Não foi possível abrir essa imagem."));
      leitor.readAsDataURL(arquivo);
    });
    return { id: novoId(), url };
  },
  async apagar(id: string) {
    if (supabaseAtivo && supabase && id.includes("/")) {
      await supabase.storage.from("logos").remove([id]);
    }
  },
};

const SO_NO_BUILDER = "Conecte um provedor ou backend para ativar este recurso.";
export const compartilhados = { colecao: db.colecao, observar: db.observar };
export const evoluir = {
  conectar(_conector: string) {
    window.open("https://app.nucleodeia.com/estudio?aba=conectores", "_blank", "noopener,noreferrer");
  },
  personalizar(pedido: string) {
    if (typeof pedido !== "string" || !pedido.trim() || pedido.length > 2000) return;
    const destino = new URL(ORIGEM_DO_BUILDER || "https://app.nucleodeia.com/estudio");
    if (ORIGEM_DO_BUILDER) destino.searchParams.set("sugestao", pedido.trim());
    window.open(destino.toString(), "_blank", "noopener,noreferrer");
  },
};
export const conexoes = {
  async chamar(): Promise<any> {
    throw new Error(SO_NO_BUILDER);
  },
};
export const ia = {
  async perguntar(): Promise<any> {
    throw new Error(SO_NO_BUILDER);
  },
};
