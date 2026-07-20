// Quanto tempo faz que a vaga foi aplicada — a conta e a frase.
//
// Vivem juntos e num lugar só porque o card do board e o perfil precisam
// DIZER a mesma coisa sobre a mesma vaga: enquanto a lógica estava
// duplicada, o card falava "Aplicada hoje" e o perfil, "há 0 dias".
//
// A data chega como "YYYY-MM-DD" e é lida no fuso local (new Date(ano,
// mes, dia)) para casar com o formatDataAplicacao do model; data no
// futuro devolve null — ninguém espera resposta de algo que ainda não
// aconteceu.
export function diasDesdeAplicacao(dataISO) {
  if (!dataISO) return null;

  const [ano, mes, dia] = dataISO.split("-").map(Number);
  const aplicada = new Date(ano, mes - 1, dia);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const dias = Math.round((hoje - aplicada) / 86400000);
  return dias < 0 ? null : dias;
}

// Recebe só o número (nada de data) — por isso é seguro chamar no
// cliente: quem faz a conta de data é quem tem o fuso certo.
export function frasePorDias(dias) {
  if (dias === 0) return "hoje";
  if (dias === 1) return "há 1 dia";
  return `há ${dias} dias`;
}
