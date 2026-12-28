import { describe, expect, it } from "vitest";
import { acessoConfere, COOKIE, criarSessao, destinoSeguro, DURACAO, sessaoValida } from "./sessao.ts";
import { criarContador } from "./tentativas.ts";

const credenciais = { email: "codex@codex.com", senha: "senha-de-teste", segredo: "segredo-de-teste" };
const cookie = async (agora: number) => `outro=1; ${COOKIE}=${await criarSessao(credenciais, agora)}`;

describe("sessão", () => {
  it("vale até o prazo e nem um segundo a mais", async () => {
    const cookies = await cookie(0);
    expect(await sessaoValida(credenciais, cookies, (DURACAO - 1) * 1000)).toBe(true);
    expect(await sessaoValida(credenciais, cookies, DURACAO * 1000)).toBe(false);
  });

  it("recusa prazo adulterado, assinatura vazia e cookie ausente", async () => {
    const [, assinatura] = (await criarSessao(credenciais, 0)).split(".");
    for (const falso of [`${COOKIE}=99999999999.${assinatura}`, `${COOKIE}=99999999999.`, `${COOKIE}=`, "", null]) {
      expect(await sessaoValida(credenciais, falso, 0)).toBe(false);
    }
  });

  it("cai quando a senha muda", async () => {
    expect(await sessaoValida({ ...credenciais, senha: "nova" }, await cookie(0), 0)).toBe(false);
  });
});

it("confere e-mail e senha", async () => {
  expect(await acessoConfere(credenciais, " Codex@codex.com ", "senha-de-teste")).toBe(true);
  expect(await acessoConfere(credenciais, "codex@codex.com", "Senha-de-teste")).toBe(false);
  expect(await acessoConfere(credenciais, "outra@codex.com", "senha-de-teste")).toBe(false);
  expect(await acessoConfere(credenciais, "", "")).toBe(false);
});

it("só volta para páginas do próprio site", () => {
  expect(destinoSeguro("/conceitos/http?a=1")).toBe("/conceitos/http?a=1");
  for (const fora of ["https://exemplo.com", "//exemplo.com", "/\\exemplo.com", "javascript:alert(1)", "", null]) expect(destinoSeguro(fora)).toBe("/");
});

it("bloqueia o IP na quinta tentativa e libera depois da janela", () => {
  const contador = criarContador(5, 180_000);
  for (let i = 0; i < 4; i++) contador.contar("a", 0);
  expect(contador.espera("a", 1)).toBe(0);
  contador.contar("a", 0);
  expect(contador.espera("a", 1000)).toBe(179);
  expect(contador.espera("b", 1000)).toBe(0);
  expect(contador.espera("a", 180_000)).toBe(0);
});
