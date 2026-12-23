import { searchIndex } from "@/content/catalog";

/** Gerado no build. A busca só baixa este arquivo quando alguém vai usá-la. */
export const dynamic = "force-static";

export function GET() {
  return Response.json(searchIndex);
}
