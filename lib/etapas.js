// Colunas fixas do board (macro-status do card), na ordem de exibição.
// Fonte única: o model importa daqui — UI e banco nunca dessincronizam.
export const ETAPAS = [
  "interessado",
  "aplicado",
  "em_processo",
  "oferta",
  "encerrado",
];

// Nome de exibição de cada etapa (títulos das colunas e eventos automáticos).
export const ETAPAS_LEGIVEIS = {
  interessado: "Interessado",
  aplicado: "Aplicado",
  em_processo: "Em processo",
  oferta: "Oferta",
  encerrado: "Encerrado",
};
