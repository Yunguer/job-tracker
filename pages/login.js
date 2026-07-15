import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import fetcher from "lib/fetcher.js";
import { FormularioAuth, Campo } from "components/FormularioAuth.js";
import { redirecionaSeAutenticado } from "lib/autenticacao-ssr.js";

export async function getServerSideProps(context) {
  return await redirecionaSeAutenticado(context);
}

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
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
          <Link href="/cadastro" className="text-blue-600 hover:underline">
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
  );
}
