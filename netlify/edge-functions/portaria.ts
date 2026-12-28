import { lerCredenciais } from "../porta/ambiente.ts";
import { paginaDeLogin } from "../porta/pagina.ts";
import { COOKIE, destinoSeguro, sessaoValida } from "../porta/sessao.ts";

/** Fica na frente do site inteiro. Sem sessão válida, ninguém recebe página, texto nem busca. */
export default async function portaria(request: Request): Promise<Response | undefined> {
  const credenciais = lerCredenciais();
  if (!credenciais) return paginaDeLogin({ destino: "/", aviso: "O login está fora do ar.", status: 503 });

  const { pathname, search } = new URL(request.url);
  if (pathname === "/sair") {
    return new Response(null, {
      status: 303,
      headers: { location: "/", "cache-control": "no-store", "set-cookie": `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` },
    });
  }
  if (await sessaoValida(credenciais, request.headers.get("cookie"), Date.now())) return;
  return paginaDeLogin({ destino: destinoSeguro(pathname + search) });
}

/** Estilos, fontes e scripts ficam de fora: não têm conteúdo e pesariam na cota da Netlify. */
export const config = { path: "/*", excludedPath: ["/entrar", "/icon.svg", "/_next/static/*"] };
