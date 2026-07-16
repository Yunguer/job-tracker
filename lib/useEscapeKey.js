import { useEffect } from "react";

// Fecha menus/modais com Esc. `ativo` evita listener global quando o
// elemento está fechado (padrão dos menus do board).
export default function useEscapeKey(aoEscapar, ativo = true) {
  useEffect(() => {
    if (!ativo) return;

    function aoTeclar(evento) {
      if (evento.key === "Escape") aoEscapar();
    }

    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [aoEscapar, ativo]);
}
