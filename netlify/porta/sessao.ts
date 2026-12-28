/** Sessão sem banco de dados: o cookie diz até quando vale e leva uma assinatura que só o site sabe fazer. */
export const COOKIE = "codex_sessao";
export const DURACAO = 7 * 24 * 60 * 60; // em segundos

export interface Credenciais {
  email: string;
  senha: string;
  segredo: string;
}

const bytes = (texto: string) => new TextEncoder().encode(texto);
const paraTexto = (dados: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(dados)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

async function assinar(chave: string, texto: string): Promise<string> {
  const pronta = await crypto.subtle.importKey("raw", bytes(chave), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return paraTexto(await crypto.subtle.sign("HMAC", pronta, bytes(texto)));
}

/** Compara sem parar na primeira diferença, para o tempo de resposta não dar pistas. */
function iguais(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diferenca = 0;
  for (let i = 0; i < a.length; i++) diferenca |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferenca === 0;
}

/** As credenciais entram na chave: trocar a senha encerra as sessões abertas. */
const chaveDe = ({ email, senha, segredo }: Credenciais) => JSON.stringify([segredo, email, senha]);

export async function criarSessao(credenciais: Credenciais, agora: number): Promise<string> {
  const validade = String(Math.floor(agora / 1000) + DURACAO);
  return `${validade}.${await assinar(chaveDe(credenciais), validade)}`;
}

export async function sessaoValida(credenciais: Credenciais, cookies: string | null, agora: number): Promise<boolean> {
  const sessao = cookies?.split("; ").find((par) => par.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [validade, assinatura] = sessao?.split(".") ?? [];
  if (!validade || !assinatura || !(Number(validade) > agora / 1000)) return false;
  return iguais(assinatura, await assinar(chaveDe(credenciais), validade));
}

export async function acessoConfere(credenciais: Credenciais, email: string, senha: string): Promise<boolean> {
  const { segredo } = credenciais;
  const [recebido, esperado] = await Promise.all([
    assinar(segredo, JSON.stringify([email.trim().toLowerCase(), senha])),
    assinar(segredo, JSON.stringify([credenciais.email.toLowerCase(), credenciais.senha])),
  ]);
  return iguais(recebido, esperado);
}

/** Só caminhos do próprio site, para o login não virar atalho para outro endereço. */
export function destinoSeguro(destino: string | null | undefined): string {
  if (!destino?.startsWith("/")) return "/";
  const url = new URL(destino, "https://codex.invalid");
  return url.host === "codex.invalid" ? url.pathname + url.search : "/";
}
