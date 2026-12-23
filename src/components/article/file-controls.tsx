"use client";

import { ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { useEffect, useState } from "react";

/** Abre a ficha indicada no endereço e oferece um botão para abrir ou fechar todas. */
export function FileControls() {
  const [allOpen, setAllOpen] = useState(false);

  useEffect(() => {
    const openTarget = () => {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target instanceof HTMLDetailsElement) target.open = true;
    };
    openTarget();
    addEventListener("hashchange", openTarget);
    return () => removeEventListener("hashchange", openTarget);
  }, []);

  function toggle() {
    document.querySelectorAll<HTMLDetailsElement>("details.ficha").forEach((file) => {
      file.open = !allOpen;
    });
    setAllOpen(!allOpen);
  }

  const Icon = allOpen ? ChevronsDownUp : ChevronsUpDown;
  return (
    <button type="button" onClick={toggle} className="botao">
      <Icon size={17} aria-hidden="true" />
      {allOpen ? "Fechar todas as fichas" : "Abrir todas as fichas"}
    </button>
  );
}
