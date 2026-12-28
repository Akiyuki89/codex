import { Breadcrumb } from "./breadcrumb";
import { Drawer } from "./drawer";
import { SearchBox } from "./search-box";

export function Topbar() {
  return (
    <header className="sticky top-0 z-30 flex h-(--altura-topo) items-center gap-4 border-b border-linha bg-fundo/95 px-(--margem) backdrop-blur">
      <Drawer />
      <div className="hidden min-w-0 flex-1 lg:block">
        <Breadcrumb />
      </div>
      <div className="min-w-0 flex-1 lg:flex-none">
        <SearchBox />
      </div>
      <div aria-hidden="true" className="leitura" />
    </header>
  );
}
