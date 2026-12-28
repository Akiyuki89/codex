import { lerCredenciais } from "../porta/ambiente.ts";
import { paginaDeLogin } from "../porta/pagina.ts";
import { acessoConfere, COOKIE, criarSessao, destinoSeguro, DURACAO } from "../porta/sessao.ts";
import { criarContador, JANELA, LIMITE } from "../porta/tentativas.ts";

const contador = criarContador();

/** Recebe o formulário de login. */
export default async function entrar(request: Request, { ip }: { ip: string }): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== "POST") return Response.redirect(new URL("/", url), 303);

  const querJson = request.headers.get("accept") === "application/json";
  const recusar = (status: number, destino: string, aviso: string, espera = 0) => {
    const resposta = querJson ? Response.json({ aviso }, { status }) : paginaDeLogin({ destino, aviso, status });
    resposta.headers.set("cache-control", "no-store");
    if (espera) resposta.headers.set("retry-after", String(espera));
    return resposta;
  };

  const credenciais = lerCredenciais();
  if (!credenciais) return recusar(503, "/", "O login está fora do ar.");
  if (Number(request.headers.get("content-length")) > 4096) return recusar(413, "/", "Pedido grande demais.");

  const origem = request.headers.get("origin");
  if (origem && origem !== url.origin) return recusar(403, "/", "Entre pela página do CODEX.");

  const espera = contador.espera(ip, Date.now());
  if (espera) return recusar(429, "/", "Muitas tentativas. Espere alguns minutos e tente de novo.", espera);
  // Conta antes de conferir: muitos pedidos no mesmo instante também param no limite.
  contador.contar(ip, Date.now());

  const campos = new URLSearchParams(await request.text());
  const destino = destinoSeguro(campos.get("destino"));
  if (!(await acessoConfere(credenciais, campos.get("email") ?? "", campos.get("senha") ?? ""))) {
    return recusar(401, destino, "E-mail ou senha não conferem.");
  }

  contador.zerar(ip);
  const sessao = await criarSessao(credenciais, Date.now());
  const headers = {
    "cache-control": "no-store",
    "set-cookie": `${COOKIE}=${sessao}; Path=/; Max-Age=${DURACAO}; HttpOnly; Secure; SameSite=Lax`,
  };
  return querJson ? Response.json({ destino }, { headers }) : new Response(null, { status: 303, headers: { ...headers, location: destino } });
}

/** O limite da própria Netlify: vale para o site inteiro, em todos os servidores dela. */
export const config = {
  path: "/entrar",
  rateLimit: { windowLimit: LIMITE, windowSize: JANELA, aggregateBy: ["ip", "domain"] },
};
