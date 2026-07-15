import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import fetcher from "lib/fetcher.js";
import { FormularioAuth, Campo } from "components/FormularioAuth.js";
import { redirecionaSeAutenticado } from "lib/autenticacao-ssr.js";

export async function getServerSideProps(context) {
  return await redirecionaSeAutenticado(context);
}

export default function Cadastro() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function cadastrar(evento) {
    evento.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await fetcher("/api/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password: senha }),
      });
      // Já entra logado após criar a conta.
      await fetcher("/api/v1/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: senha }),
      });
      router.push("/");
    } catch (e) {
      setErro(e.body?.message || "Não foi possível criar a conta.");
      setEnviando(false);
    }
  }

  return (
    <FormularioAuth
      titulo="Criar conta"
      subtitulo="Organize suas candidaturas em um só lugar."
      onSubmit={cadastrar}
      erro={erro}
      textoBotao={enviando ? "Criando…" : "Criar conta"}
      enviando={enviando}
      rodape={
        <>
          Já tem conta?{" "}
          <Link href="/login" className="text-blue-600 hover:underline">
            Entrar
          </Link>
        </>
      }
    >
      <Campo
        id="username"
        rotulo="Nome de usuário"
        type="text"
        value={username}
        onChange={setUsername}
        autoComplete="username"
      />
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
        autoComplete="new-password"
      />
    </FormularioAuth>
  );
}
