import type { NavArea } from "@/content/navigation";
import type { SearchEntry } from "@/lib/search";
import { Breadcrumb } from "./breadcrumb";
import { Drawer } from "./drawer";
import { SearchBox } from "./search-box";

export function Topbar({ areas, entries }: { areas: NavArea[]; entries: SearchEntry[] }) {
  return (
    <header className="sticky top-0 z-30 flex h-[60px] items-center gap-4 border-b border-linha bg-fundo/95 px-(--margem) backdrop-blur md:h-(--altura-topo) md:pr-[21px] xl:pl-[34px]">
      <Drawer areas={areas} />
      <div className="hidden min-w-0 flex-1 lg:block">
        <Breadcrumb entries={entries} />
      </div>
      <div className="min-w-0 flex-1 lg:flex-none">
        <SearchBox entries={entries} />
      </div>
    </header>
  );
}
