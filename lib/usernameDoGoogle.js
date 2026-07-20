// Nome de exibição de quem entra com o Google: o primeiro nome do
// id_token. Sem ele (o escopo profile pode não vir), cai no prefixo do
// e-mail; sem e-mail utilizável, um genérico. Puro de propósito — o Jest
// não pode importar nada que puxe o arctic (ESM).
export default function usernameDoGoogle(claims) {
  const primeiroNome = (claims.given_name ?? "").trim().split(/\s+/)[0] ?? "";
  if (primeiroNome !== "") return primeiroNome.slice(0, 30);

  const prefixoDoEmail = (claims.email ?? "").split("@")[0].trim();
  if (prefixoDoEmail !== "") return prefixoDoEmail.slice(0, 30);

  return "usuario";
}
