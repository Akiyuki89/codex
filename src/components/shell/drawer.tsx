"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { NavArea } from "@/content/navigation";
import { SidebarNav } from "./sidebar-nav";

/**
 * Usa <dialog> nativo: o navegador prende o foco, fecha com Escape e devolve
 * o foco ao botão que abriu.
 */
export function Drawer({ areas }: { areas: NavArea[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // O menu da gaveta repete o da lateral: só é montado na primeira vez que ela abre.
  const [mounted, setMounted] = useState(false);
  const close = () => dialog.current?.close();

  useEffect(() => {
    // Ao alargar a janela a lateral reaparece, então a gaveta perde a função.
    const wide = window.matchMedia("(min-width: 80rem)");
    const closeWhenWide = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", closeWhenWide);
    return () => wide.removeEventListener("change", closeWhenWide);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Abrir menu"
        aria-haspopup="dialog"
        onClick={() => {
          setMounted(true);
          dialog.current?.showModal();
        }}
        className="grid size-10 shrink-0 place-items-center rounded-lg border border-linha hover:border-verde xl:hidden"
      >
        <Menu size={20} aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu da biblioteca"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="gaveta fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(300px,86vw)] max-w-none overflow-y-auto border-r border-linha bg-lateral text-texto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={close}
          className="absolute top-6 right-3 grid size-10 place-items-center rounded-lg hover:bg-superficie-2"
        >
          <X size={20} aria-hidden="true" />
        </button>
        {mounted && <SidebarNav areas={areas} onNavigate={close} />}
      </dialog>
    </>
  );
}
