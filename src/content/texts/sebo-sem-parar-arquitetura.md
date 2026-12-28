> [!definicao]
>
> Em **portas e adaptadores**, o centro do sistema descreve **do que precisa** (a porta), e as bordas dizem **como aquilo é feito** (o adaptador). Em uma modernização isso vale em dobro: o banco velho vira só mais um adaptador, e um dia ele vai embora.

> [!analogia] O engate do reboque
>
> O reboque não quer saber a marca do carro. Ele pede uma bola de engate de um tamanho certo. Hoje quem puxa é uma caminhonete de trinta anos, que fuma. No mês que vem será outra, nova. O reboque, com a carga dentro, **nem precisa ser descarregado** para a troca.

```animacao
engate-do-reboque-sebo
```

## O centro: contas, e mais nada

```ts src/dominio/dinheiro.ts
// Dinheiro é um número inteiro de centavos. Reais com vírgula só na entrada e na saída.
export type Centavos = number & { readonly marca: "centavos" };

export const centavos = (n: number): Centavos => {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError(`Valor inválido: ${n}`);
  return n as Centavos;
};
export const deReais = (reais: number): Centavos => centavos(Math.round(reais * 100));
export const emReais = (valor: Centavos): number => valor / 100;
```

`number & { readonly marca: "centavos" }` é um número comum com uma **etiqueta que só o TypeScript enxerga**. Quem tentar somar reais onde se esperam centavos ouve a reclamação enquanto digita. Dinheiro em número inteiro evita a velha surpresa de `0.1 + 0.2` não dar `0.3`.

```ts src/dominio/cotacao.ts
import { centavos, type Centavos } from "./dinheiro.ts";

export type Livro = { codigo: number; titulo: string; preco: Centavos; gramas: number | null; disponivel: boolean };
export type Cotacao = { valor: Centavos; frete: Centavos };

const SUDESTE_E_SUL: Record<string, number> = { SP: 1200, RJ: 1400, MG: 1400, ES: 1400, PR: 1600, SC: 1600, RS: 1800 };
const NORTE: Record<string, number> = { AM: 3200, PA: 3000, AC: 3400, RO: 3200, RR: 3400, AP: 3400, TO: 2800 };
const DEMAIS = 2200;
const POR_MEIO_QUILO = 350;
const FRETE_GRATIS_ACIMA_DE = 15000;
const PEDIDOS_PARA_SER_DA_CASA = 3;
export const PESO_DE_QUEM_NAO_FOI_PESADO = 600; // regra achada na comparação com o sistema antigo

export function cotar(livro: Livro, uf: string, pedidosAnteriores: number): Cotacao {
  const daCasa = pedidosAnteriores > PEDIDOS_PARA_SER_DA_CASA;
  const valor = centavos(daCasa ? Math.round((livro.preco * 90) / 100) : livro.preco);
  if (valor > FRETE_GRATIS_ACIMA_DE && !(uf in NORTE)) return { valor, frete: centavos(0) };
  const gramas = livro.gramas ?? PESO_DE_QUEM_NAO_FOI_PESADO;
  const base = NORTE[uf] ?? SUDESTE_E_SUL[uf] ?? DEMAIS;
  return { valor, frete: centavos(base + Math.floor(gramas / 500) * POR_MEIO_QUILO) };
}
```

São as mesmas regras da função `calc` antiga, agora com nomes. `n > 3` virou `PEDIDOS_PARA_SER_DA_CASA`. Quem lê entende a regra da loja sem conhecer programação.

## As portas: o que a venda precisa

```ts src/aplicacao/portas.ts
import type { Cotacao, Livro } from "../dominio/cotacao.ts";

export type Pedido = { cliente: string; codigo: number; uf: string; cotacao: Cotacao; quando: Date };
export type Evento = { tipo: "pedido-fechado"; pedido: number; cliente: string; titulo: string };

export interface Estante {
  procurar(texto: string): Livro[];
  livro(codigo: number): Livro | null;
}
export interface Pedidos {
  quantosDe(cliente: string): number;
  // Tudo ou nada: separa o livro, grava o pedido e deixa o aviso na caixa de saída.
  // Devolve null se outra pessoa levou o livro.
  fechar(pedido: Pedido, evento: (numero: number) => Evento): number | null;
}
export interface Correio {
  avisar(evento: Evento, chave: string): Promise<void>;
}
export interface Relogio { agora(): Date }
```

Quatro descrições, sem nenhuma linha que execute. Veja o cuidado em `fechar`: a porta não oferece “marcar vendido”, “gravar pedido” e “guardar aviso” separados. Oferece **uma ação que faz as três ou nenhuma**. Se fossem três, alguém esqueceria uma.

## O caso de uso

```ts src/aplicacao/loja.ts
import { cotar, type Cotacao, type Livro } from "../dominio/cotacao.ts";
import type { Estante, Pedidos, Relogio } from "./portas.ts";

export class NaoEncontrado extends Error {}
export class JaVendido extends Error {}

export function loja({ estante, pedidos, relogio }: { estante: Estante; pedidos: Pedidos; relogio: Relogio }) {
  const achar = (codigo: number): Livro => {
    const livro = estante.livro(codigo);
    if (!livro) throw new NaoEncontrado("livro não encontrado");
    return livro;
  };
  return {
    procurar: (texto: string) => estante.procurar(texto),
    cotar: (codigo: number, uf: string, cliente: string): Cotacao => cotar(achar(codigo), uf, pedidos.quantosDe(cliente)),
    comprar(codigo: number, uf: string, cliente: string): Cotacao & { pedido: number } {
      const livro = achar(codigo);
      if (!livro.disponivel) throw new JaVendido("livro já vendido");
      const cotacao = cotar(livro, uf, pedidos.quantosDe(cliente));
      const pedido = pedidos.fechar({ cliente, codigo, uf, cotacao, quando: relogio.agora() },
        (numero) => ({ tipo: "pedido-fechado", pedido: numero, cliente, titulo: livro.titulo }));
      if (pedido === null) throw new JaVendido("livro já vendido");
      return { pedido, ...cotacao };
    },
  };
}
export type Loja = ReturnType<typeof loja>;
```

Leia `comprar` em voz alta: ache o livro, veja se está disponível, faça a cotação, feche o pedido. Não aparece SQL, nem HTTP, nem a palavra “antigo”. A disponibilidade é conferida duas vezes: a primeira é uma gentileza, para responder rápido. A que vale é a de dentro de `fechar`.

## As bordas

```ts src/http/servidor.ts
import { createServer, type Server } from "node:http";
import { JaVendido, type Loja, NaoEncontrado } from "../aplicacao/loja.ts";
import type { Cotacao } from "../dominio/cotacao.ts";
import { emReais } from "../dominio/dinheiro.ts";

const mostrar = ({ valor, frete }: Cotacao) => ({ valor: emReais(valor), frete: emReais(frete) });

// As mesmas rotas e o mesmo formato da loja antiga: para quem está de fora, nada mudou.
export function servidor(loja: Loja): Server {
  return createServer(async (pedido, resposta) => {
    const url = new URL(pedido.url ?? "/", "http://loja"), q = url.searchParams;
    const responder = (corpo: unknown, status = 200) =>
      resposta.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(corpo));
    try {
      if (url.pathname === "/livros")
        return responder(loja.procurar(q.get("busca") ?? "").map((l) => ({ codigo: l.codigo, titulo: l.titulo, valor: emReais(l.preco) })));
      if (url.pathname === "/frete")
        return responder(mostrar(loja.cotar(Number(q.get("codigo")), q.get("uf") ?? "", q.get("cliente") ?? "")));
      if (url.pathname === "/comprar" && pedido.method === "POST") {
        const { codigo, uf, cliente } = JSON.parse(Buffer.concat(await pedido.toArray()).toString());
        if (!Number.isInteger(codigo) || !/^[A-Z]{2}$/.test(uf) || !cliente) return responder({ erro: "pedido incompleto" }, 400);
        const { pedido: numero, ...cotacao } = loja.comprar(codigo, uf, String(cliente));
        return responder({ pedido: numero, ...mostrar(cotacao) }, 201);
      }
      responder({ erro: "não existe" }, 404);
    } catch (erro) {
      if (erro instanceof NaoEncontrado) return responder({ erro: erro.message }, 404);
      if (erro instanceof JaVendido) return responder({ erro: erro.message }, 409);
      console.error(erro);
      responder({ erro: "erro interno" }, 500);
    }
  });
}
```

O servidor **imita a loja antiga** de propósito: os mesmos endereços, os mesmos nomes de campo, os mesmos códigos de resposta. Modernizar por dentro e mudar o contrato por fora são duas obras. Faça uma de cada vez.

```ts src/main.ts
import { loja } from "./aplicacao/loja.ts";
import { servidor } from "./http/servidor.ts";
import { abrirBanco } from "./infra/banco.ts";
import { correioHttp } from "./infra/correio-http.ts";
import { entregador } from "./infra/entregador.ts";
import { estanteDoAntigo } from "./infra/estante-do-antigo.ts";
import { pedidosSqlite } from "./infra/pedidos-sqlite.ts";

const { BANCO = "loja.db", CORREIO = "", PORTA = "28802" } = process.env;
const banco = abrirBanco(BANCO), relogio = { agora: () => new Date() };
const http = servidor(loja({ estante: estanteDoAntigo(banco), pedidos: pedidosSqlite(banco), relogio }));
const avisos = entregador(banco, correioHttp(CORREIO), relogio);
http.listen(Number(PORTA), "127.0.0.1");
avisos.ligar();

process.on("SIGTERM", () => http.close(async () => { await avisos.desligar(); banco.close(); }));
```

O `main.ts` é o único lugar que conhece todo mundo. Ele escolhe os adaptadores e os entrega prontos. Trocar o banco velho por outro é mudar uma linha aqui e escrever um arquivo em `infra`.

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "noUncheckedIndexedAccess": true,
    "types": ["node"]
  },
  "include": ["src", "portaria", "migracao", "laboratorio", "medir", "testes"]
}
```

O Node.js executa o TypeScript apagando os tipos, **sem conferi-los**. Quem confere é o `tsc`, um pacote à parte. Rodamos com o TypeScript 7.1, e ele não encontrou erros.

## A regra que se defende sozinha

```ts testes/arquitetura.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const PODE: Record<string, string[]> = {
  "src/dominio": ["src/dominio"],
  "src/aplicacao": ["src/aplicacao", "src/dominio"],
};
for (const [pasta, permitidas] of Object.entries(PODE))
  test(`${pasta} só conhece ${permitidas.join(" e ")}`, () => {
    for (const arquivo of globSync(`${pasta}/**/*.ts`))
      for (const [, alvo] of readFileSync(arquivo, "utf8").matchAll(/from "(.+?)"/g)) {
        const destino = alvo!.startsWith(".") ? join(dirname(arquivo), alvo!) : alvo!;
        assert.ok(permitidas.some((p) => destino.startsWith(`${p}/`)), `${arquivo} importa ${alvo}`);
      }
  });

test("as palavras da loja antiga não passam da infraestrutura", () => {
  for (const arquivo of globSync("src/{dominio,aplicacao,http}/**/*.ts"))
    assert.doesNotMatch(readFileSync(arquivo, "utf8"), /\b(movto|prod|cod_prod|descr)\b/, arquivo);
});
```

O segundo teste é o mais útil durante uma migração. Ele procura `movto`, `prod` e `descr`, os nomes das tabelas velhas, fora da infraestrutura. Quando um deles aparece no domínio, o sistema novo começou a **virar o antigo com roupa nova**.

> [!nao] Uma interface para cada classe não é arquitetura.
>
> O erro comum é criar uma porta para tudo, até para a conta do frete. A porta se paga onde há uma troca provável ou algo difícil de testar: banco, e-mail, relógio. A conta do frete não tem outra versão. Ela é uma função, e uma função basta.

> [!atencao] Mais arquivos, centro livre
>
> São doze arquivos no lugar de um, e uma volta a mais para achar onde algo acontece. Para uma loja com quatro rotas, é bastante. O que se compra é testar a venda em 2 milésimos, sem servidor nem e-mail, e poder **jogar o banco velho fora** sem tocar no centro.
