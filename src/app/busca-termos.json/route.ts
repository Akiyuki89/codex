import { searchIndex } from "@/content/catalog";

/** Outros nomes e palavras-chave, na ordem de `/busca.json`. É o grosso do peso, e chega depois. */
export const dynamic = "force-static";

export function GET() {
  return Response.json(searchIndex.map(({ aliases, keywords }) => [aliases, keywords]));
}
