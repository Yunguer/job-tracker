import montaRobots from "lib/robots.js";

// Rota, não arquivo estático: precisa ler VERCEL_ENV em runtime para servir
// conteúdo diferente em preview e produção.
export async function getServerSideProps({ res }) {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.write(montaRobots(process.env.VERCEL_ENV));
  res.end();
  return { props: {} };
}

export default function Robots() {
  return null;
}
