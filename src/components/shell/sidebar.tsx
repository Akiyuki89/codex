import { SidebarNav } from "./sidebar-nav";

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-(--largura-trilho) shrink-0 overflow-y-auto border-r border-linha bg-lateral [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:block xl:w-(--largura-lateral)">
      <SidebarNav collapsible />
      {/* A barra de rolagem fica oculta: a sombra mostra que há mais itens abaixo. */}
      <div aria-hidden="true" className="pointer-events-none sticky bottom-0 -mt-8 h-8 bg-linear-to-t from-lateral" />
    </aside>
  );
}
