import { SidebarNav } from "./sidebar-nav";

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-(--largura-trilho) shrink-0 overflow-y-auto border-r border-linha bg-lateral [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:block xl:w-(--largura-lateral)">
      <SidebarNav collapsible />
    </aside>
  );
}
