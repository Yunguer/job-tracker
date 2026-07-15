// Fetch de JSON da API: devolve o corpo; em erro, lança um Error com
// `status` e `body` ({ name, message, action, status_code }) para o
// componente decidir o que exibir. Também servirá de fetcher do SWR (M8).
export default async function fetcher(url, options) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const erro = new Error(body.message || "Erro na requisição.");
    erro.status = response.status;
    erro.body = body;
    throw erro;
  }

  return body;
}
