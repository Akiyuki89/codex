import type { Credenciais } from "./sessao.ts";

declare const Netlify: { env: { get(nome: string): string | undefined } };

/** As credenciais ficam nas variáveis de ambiente da Netlify, nunca no repositório. */
export function lerCredenciais(): Credenciais | undefined {
  const [email, senha, segredo] = ["CODEX_EMAIL", "CODEX_SENHA", "CODEX_SEGREDO"].map((nome) => Netlify.env.get(nome));
  return email && senha && segredo ? { email, senha, segredo } : undefined;
}
