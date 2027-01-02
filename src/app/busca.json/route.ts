import { searchIndex } from "@/content/catalog";

/** Gerado no build. Só o que aparece nos resultados: a busca já responde com isto. */
export const dynamic = "force-static";

export function GET() {
  return Response.json(searchIndex.map(({ href, title, kind, domain }) => ({ href, title, kind, domain })));
}
