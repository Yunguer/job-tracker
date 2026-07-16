import { useEffect, useState } from "react";

// Tema claro/escuro: classe .dark no <html>, persistida em localStorage
// (chave "tema": "claro" | "escuro"). O script no _document aplica a classe
// antes da hidratação; aqui só lemos o estado atual e alternamos.
export default function useTema() {
  const [temaEscuro, setTemaEscuro] = useState(false);

  useEffect(() => {
    setTemaEscuro(document.documentElement.classList.contains("dark"));
  }, []);

  function alternarTema() {
    const novoEscuro = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", novoEscuro);
    localStorage.setItem("tema", novoEscuro ? "escuro" : "claro");
    setTemaEscuro(novoEscuro);
  }

  return { temaEscuro, alternarTema };
}
