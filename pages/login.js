import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import fetcher from "lib/fetcher.js";
import { FormularioAuth, Campo } from "components/FormularioAuth.js";
import Metadados from "components/Metadados.js";
import { redirecionaSeAutenticado } from "lib/autenticacao-ssr.js";

export async function getServerSideProps(context) {
  const resultado = await redirecionaSeAutenticado(context);
  if (resultado.redirect) return resultado;

  return {
    props: { ...resultado.props, erroOauth: context.query.erro === "oauth" },
  };
}

export default function Login({ erroOauth }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(
    erroOauth ? "Não foi possível entrar com o Google. Tente de novo." : "",
  );
  const [enviando, setEnviando] = useState(false);

  async function entrar(evento) {
    evento.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await fetcher("/api/v1/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: senha }),
      });
      router.push("/");
    } catch (e) {
      setErro(e.body?.message || "Não foi possível entrar.");
      setEnviando(false);
    }
  }

  return (
    <>
      <Metadados
        titulo="Entrar"
        descricao="Entre no Job Tracker e retome o acompanhamento das suas candidaturas de emprego."
        caminho="/login"
        indexavel
      />
      <FormularioAuth
        titulo="Entrar"
        subtitulo="Bem-vindo de volta às suas candidaturas."
        onSubmit={entrar}
        erro={erro}
        textoBotao={enviando ? "Entrando…" : "Entrar"}
        enviando={enviando}
        rodape={
          <>
            Ainda não tem conta?{" "}
            <Link href="/cadastro" className="text-acento hover:underline">
              Criar conta
            </Link>
          </>
        }
      >
        <Campo
          id="email"
          rotulo="E-mail"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
        />
        <Campo
          id="senha"
          rotulo="Senha"
          type="password"
          value={senha}
          onChange={setSenha}
          autoComplete="current-password"
        />
      </FormularioAuth>
    </>
  );
}
