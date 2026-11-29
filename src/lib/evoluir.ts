import { evoluir } from "../nucleo";

/** Abre a configuração; não autoriza nem executa chamadas por conta própria. */
export function abrirConector(id: string): void { evoluir.conectar(id); }

/** Prepara um rascunho para revisão, sem enviar ou consumir créditos. */
export function personalizarNoBuilder(pedido: string): void { evoluir.personalizar(pedido); }
