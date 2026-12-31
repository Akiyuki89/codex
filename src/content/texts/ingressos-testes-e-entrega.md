> [!definicao]
>
> Falta provar que funciona e colocar no ar sem susto. Os testes seguem as [camadas do projeto](/conceitos/ingressos-arquitetura): muitos no miolo, onde são rápidos, e poucos na borda, onde são caros. Depois, uma esteira roda tudo antes de publicar.

> [!analogia] O paraquedista
>
> Ele confere o equipamento **no chão**, peça por peça, com calma. Depois um colega confere de novo. O salto é a última etapa, e há um **reserva** nas costas. Ninguém descobre a fivela solta a três mil metros. Teste, esteira e volta atrás são esses três cuidados.

```animacao
paraquedista-cloudflare
```

## Nível 1: as regras

Sem banco, sem rede, sem espera. O tempo é um número que o teste escolhe:

```js testes/dominio.spec.js
import { describe, expect, it } from "vitest";
import { confirmar, POR_PESSOA, PRAZO_MS, reservar, soltar } from "../src/dominio/assentos.js";
import { marcarEntrada, podeEntrar } from "../src/dominio/fila.js";

const sala = () => new Map(["A1", "A2", "A3", "A4", "A5"].map((codigo) => [codigo, { codigo, estado: "livre" }]));
const aplicar = (mapa, r) => r.mudancas.forEach((m) => mapa.set(m.codigo, m));

describe("assentos", () => {
  it("o assento é de quem chegou primeiro", () => {
    const mapa = sala();
    aplicar(mapa, reservar(mapa, { assentos: ["A1"], pessoa: "ana", pedido: "p1", agora: 0 }));
    expect(reservar(mapa, { assentos: ["A1"], pessoa: "beto", pedido: "p2", agora: 1 })).toEqual({ ok: false, motivo: "A1 já foi" });
  });

  it("a reserva vencida volta para todos, no milésimo certo", () => {
    const mapa = sala();
    aplicar(mapa, reservar(mapa, { assentos: ["A1"], pessoa: "ana", pedido: "p1", agora: 0 }));
    const beto = { assentos: ["A1"], pessoa: "beto", pedido: "p2" };
    expect(reservar(mapa, { ...beto, agora: PRAZO_MS - 1 }).ok).toBe(false);
    expect(reservar(mapa, { ...beto, agora: PRAZO_MS }).ok).toBe(true);
  });

  it("ou todos os lugares, ou nenhum", () => {
    const mapa = sala();
    aplicar(mapa, reservar(mapa, { assentos: ["A2"], pessoa: "ana", pedido: "p1", agora: 0 }));
    expect(reservar(mapa, { assentos: ["A1", "A2"], pessoa: "beto", pedido: "p2", agora: 0 }).mudancas).toBeUndefined();
  });

  it("respeita o limite por pessoa, somando pedidos", () => {
    const mapa = sala();
    aplicar(mapa, reservar(mapa, { assentos: ["A1", "A2", "A3"], pessoa: "ana", pedido: "p1", agora: 0 }));
    expect(reservar(mapa, { assentos: ["A4", "A5"], pessoa: "ana", pedido: "p2", agora: 0 }).motivo).toBe(`são ${POR_PESSOA} por pessoa`);
  });

  it("não solta o que já foi vendido", () => {
    const mapa = sala();
    aplicar(mapa, reservar(mapa, { assentos: ["A1"], pessoa: "ana", pedido: "p1", agora: 0 }));
    aplicar(mapa, confirmar(mapa, { pedido: "p1" }));
    expect(soltar(mapa, { pedido: "p1" }).mudancas).toEqual([]);
  });
});

describe("fila", () => {
  const ritmo = { porMinuto: 60, folga: 2 }; // um por segundo, com dois de folga

  it("os primeiros entram na hora; os outros, um por segundo", () => {
    let proxima = 0;
    const horas = Array.from({ length: 5 }, () => {
      const r = marcarEntrada(proxima, 100_000, ritmo);
      proxima = r.proxima;
      return (r.entra - 100_000) / 1000;
    });
    expect(horas).toEqual([0, 0, 0, 1, 2]);
  });

  it("noite calma não acumula entrada para depois", () => {
    const { proxima } = marcarEntrada(0, 9_000_000, ritmo);
    expect(proxima).toBe(9_000_000 - 1000);
  });

  it("o passe tem hora para começar e para acabar", () => {
    expect(podeEntrar({ entra: 1000 }, 999)).toBe(false);
    expect(podeEntrar({ entra: 1000 }, 1000)).toBe(true);
    expect(podeEntrar({ entra: 1000 }, 1000 + 10 * 60_000)).toBe(false);
  });
});
```

O segundo teste confere **o milésimo exato** em que a reserva vence. Com relógio de verdade, seriam doze minutos de espera por um resultado incerto.

## Nível 2: a história

O caso de uso recebe peças de brinquedo, que só anotam o que lhes pediram:

```js testes/casos.spec.js
import { expect, it } from "vitest";
import { comprar } from "../src/casos/comprar.js";

// peças de brinquedo: cada uma só anota o que pediram
function brinquedo(troca = {}) {
  const diario = [];
  const mapa = {
    reservar: async ({ assentos }) => (diario.push("reservou"), { ok: true, assentos }),
    soltar: async () => void diario.push("soltou"),
  };
  return {
    diario,
    catalogo: { sessao: async (id) => (id === "s1" ? { preco: 5000 } : null) },
    mapas: { da: () => mapa },
    pedidos: { criar: async () => void diario.push("anotou") },
    cobrancas: { abrir: async () => void diario.push("cobrou") },
    novoId: () => "p1",
    ...troca,
  };
}
const ana = { sessao: "s1", assentos: ["A1", "A2"], pessoa: "ana" };

it("reserva, anota e cobra, nessa ordem", async () => {
  const p = brinquedo();
  expect(await comprar(ana, p)).toEqual({ ok: true, pedido: "p1", total: 10000 });
  expect(p.diario).toEqual(["reservou", "anotou", "cobrou"]);
});

it("se a cobrança falha, devolve o lugar", async () => {
  const p = brinquedo({ cobrancas: { abrir: async () => { throw new Error("fora do ar"); } } });
  await expect(comprar(ana, p)).rejects.toThrow("fora do ar");
  expect(p.diario).toEqual(["reservou", "anotou", "soltou"]);
});

it("não reserva nada numa sessão que não existe", async () => {
  const p = brinquedo();
  expect((await comprar({ ...ana, sessao: "s9" }, p)).ok).toBe(false);
  expect(p.diario).toEqual([]);
});
```

O do meio é o mais valioso: **a cobrança falhou, o lugar voltou?** Provocar isso com uma empresa de pagamento real seria um sofrimento.

## Nível 3: no motor de verdade

Aqui o Vitest roda **dentro** do motor dos Workers, com Durable Object, D1 e Workflow locais:

```js testes/borda.spec.js
import { applyD1Migrations, introspectWorkflowInstance } from "cloudflare:test";
import { env } from "cloudflare:workers";
import { beforeAll, expect, it } from "vitest";
import { comprar } from "../src/casos/comprar.js";
import { pecas } from "../src/pecas.js";

beforeAll(() => applyD1Migrations(env.DB, env.MIGRACOES));

it("cem pessoas, um assento: um só vende", async () => {
  const mapa = env.MAPAS.getByName("corrida");
  const planta = { fileiras: 1, colunas: 1 };
  const r = await Promise.all(
    Array.from({ length: 100 }, (_, i) => mapa.reservar({ assentos: ["A1"], pessoa: `p${i}`, pedido: `n${i}`, planta })),
  );
  expect(r.filter((x) => x.ok)).toHaveLength(1);
});

const pedir = async (id, assento) => {
  const p = { ...pecas(env), novoId: () => id };
  return comprar({ sessao: "teatro-sex", assentos: [assento], pessoa: id }, p);
};

it("pagou: o pedido termina pago", async () => {
  await using cobranca = await introspectWorkflowInstance(env.COBRANCAS, "pago-1");
  await cobranca.modify(async (m) => {
    await m.mockStepResult({ name: "criar cobrança" }, "pix-de-teste");
    await m.mockEvent({ type: "pagamento", payload: {} });
  });
  await pedir("pago-1", "A1");
  await cobranca.waitForStatus("complete");
  expect((await pecas(env).pedidos.buscar("pago-1")).estado).toBe("pago");
});

it("não pagou: o lugar volta a ficar livre", async () => {
  await using cobranca = await introspectWorkflowInstance(env.COBRANCAS, "sumiu-1");
  await cobranca.modify(async (m) => {
    await m.mockStepResult({ name: "criar cobrança" }, "pix-de-teste");
    await m.forceEventTimeout({ name: "esperar o pagamento" });
  });
  await pedir("sumiu-1", "B1");
  await cobranca.waitForStatus("complete");
  expect((await pecas(env).pedidos.buscar("sumiu-1")).estado).toBe("vencido");
  expect((await pedir("outra", "B1")).ok).toBe(true);
});

it("a segunda tranca: o banco recusa ingresso repetido", async () => {
  const { pedidos } = pecas(env);
  const ingresso = { pedido: "pago-1", sessao: "teatro-sex", assento: "A1" };
  await env.DB.prepare("DELETE FROM ingresso").run();
  expect(await pedidos.gravarIngressos([{ ...ingresso, codigo: "x1" }])).toBe(1);
  expect(await pedidos.gravarIngressos([{ ...ingresso, codigo: "x2" }])).toBe(0);
});
```

O `introspectWorkflowInstance` mexe no tempo do Workflow. O `mockEvent` finge que o aviso chegou, e o `forceEventTimeout` faz os dez minutos passarem num instante.

```js vitest.config.js
import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig(async () => ({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.jsonc" },
      miniflare: { bindings: { MIGRACOES: await readD1Migrations("./migrations") } },
    }),
  ],
  test: { include: ["testes/**/*.spec.js"] },
}));
```

```text npx vitest run
 ✓ testes/casos.spec.js > reserva, anota e cobra, nessa ordem
 ✓ testes/casos.spec.js > se a cobrança falha, devolve o lugar
 ✓ testes/casos.spec.js > não reserva nada numa sessão que não existe
 ✓ testes/dominio.spec.js > assentos > o assento é de quem chegou primeiro
 ✓ testes/dominio.spec.js > assentos > a reserva vencida volta para todos, no milésimo certo
 ✓ testes/dominio.spec.js > assentos > ou todos os lugares, ou nenhum
 ✓ testes/dominio.spec.js > assentos > respeita o limite por pessoa, somando pedidos
 ✓ testes/dominio.spec.js > assentos > não solta o que já foi vendido
 ✓ testes/dominio.spec.js > fila > os primeiros entram na hora; os outros, um por segundo
 ✓ testes/dominio.spec.js > fila > noite calma não acumula entrada para depois
 ✓ testes/dominio.spec.js > fila > o passe tem hora para começar e para acabar
 ✓ testes/borda.spec.js > cem pessoas, um assento: um só vende
 ✓ testes/borda.spec.js > pagou: o pedido termina pago
 ✓ testes/borda.spec.js > não pagou: o lugar volta a ficar livre
 ✓ testes/borda.spec.js > a segunda tranca: o banco recusa ingresso repetido
 Test Files  3 passed (3)
      Tests  15 passed (15)
```

## O teste pega mesmo?

Um teste que nunca falhou não provou nada. Estraguei uma linha de propósito: a memória aceita a venda **sem** conferir se o lugar está livre.

```text o mesmo comando, com a regra quebrada
 × testes/dominio.spec.js > assentos > o assento é de quem chegou primeiro
 × testes/dominio.spec.js > assentos > a reserva vencida volta para todos, no milésimo certo
 × testes/dominio.spec.js > assentos > ou todos os lugares, ou nenhum
 × testes/borda.spec.js > cem pessoas, um assento: um só vende
      Tests  4 failed | 11 passed (15)
```

O erro apareceu nos dois lados: na regra pura e na corrida de cem pessoas.

## A esteira

Montada a partir da documentação; não foi executada numa conta:

```yaml .github/workflows/entrega.yml
name: entrega
on:
  pull_request:
  push:
    branches: [main]

concurrency: entrega-${{ github.ref }}

jobs:
  conferir:
    runs-on: ubuntu-latest
    permissions: { contents: read }
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: node testes/regra.mjs
      - run: npx vitest run
      - run: npx wrangler deploy --dry-run

  publicar:
    needs: conferir
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: producao
    permissions: { contents: read }
    env:
      CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
      CLOUDFLARE_ACCOUNT_ID: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npx wrangler d1 migrations apply ingressos --remote
      - run: npx wrangler deploy
```

O `environment: producao` permite exigir que uma pessoa aprove. O token tem só as permissões de Workers e D1 desta conta. Veja [tokens](/conceitos/tokens-de-api-da-cloudflare).

## O banco vai na frente

**Mudar uma coluna sem parar a venda**

```fluxo
Migração 1: acrescente a coluna nova, aceitando vazio
Publique o código que escreve nas duas
Preencha as linhas antigas
Publique o código que lê só a nova
Migração 2, dias depois: apague a velha
```

Durante a publicação, código velho e novo convivem. Se a migração **apaga** algo que o velho usa, ele quebra na hora. E o `rollback` devolve o código, nunca o banco.

## Quanto custa um show

Uma conta com os preços de dezembro de 2026, para uma abertura com 40 mil visitantes e 5 mil ingressos:

```js conta.mjs
const visitantes = 40_000;
const pedidosPorVisitante = 60;           // olhar o mapa por alguns minutos
const compras = 5_000 / 2;                // dois ingressos por compra
const uso = {
  "pedidos ao Worker": [visitantes * pedidosPorVisitante, 10e6],
  "chamadas aos objetos": [visitantes + compras * 3 + 200_000, 1e6],
  "linhas gravadas no D1": [compras * 12, 50e6],
  "passos de Workflow": [compras * 5, 500e3],
  "operações de fila": [compras * 3, 1e6],
};
for (const [nome, [usou, incluido]] of Object.entries(uso))
  console.log(nome.padEnd(22), String(usou.toLocaleString("pt-BR")).padStart(10), `${((usou / incluido) * 100).toFixed(1)}% do incluído`);
```

```text dentro da mensalidade de 5 dólares?
pedidos ao Worker       2.400.000 24.0% do incluído
chamadas aos objetos      247.500 24.8% do incluído
linhas gravadas no D1      30.000 0.1% do incluído
passos de Workflow         12.500 2.5% do incluído
operações de fila           7.500 0.8% do incluído
```

Cabe com folga. O plano **grátis** não serviria: são 100 mil pedidos por dia. O número de linhas por compra é uma estimativa que soma índices.

## A lista antes do primeiro ingresso

**Dinheiro**

- [ ] O webhook confere a assinatura como manda o seu meio de pagamento
- [ ] Um pagamento atrasado foi devolvido num teste, com valor pequeno
- [ ] Alguém recebe aviso quando `ingressos-falhos` ganha mensagem
- [ ] Todo dia, um relatório compara o recebido com o vendido

**Segurança**

- [ ] Segredos por `wrangler secret put`, diferentes em cada ambiente
- [ ] Turnstile com chaves próprias, e não as de teste
- [ ] `PAGAMENTO_URL` e `TURNSTILE_URL` apontam para os endereços reais
- [ ] O banco guarda só o necessário, como pede a [LGPD](/conceitos/lgpd-na-cloudflare)

**No dia**

- [ ] `POR_MINUTO` definido por medida, e não por palpite
- [ ] [Avisos](/conceitos/avisos-da-cloudflare) de erro e de gasto ligados
- [ ] Ninguém publica desde a véspera
- [ ] Duas pessoas sabem usar o `rollback`

## Para continuar

- Meia-entrada: uma regra nova em `dominio`, com teste.
- Ingresso em PDF: outro consumidor da fila, gravando no [R2](/conceitos/r2-da-cloudflare).
- Aviso por e-mail: um adaptador para o [Email Service](/conceitos/email-service-da-cloudflare).
- Mapa ao vivo: [WebSocket](/conceitos/websocket-em-workers) saindo do próprio objeto.

> [!nao] Teste local não vê tudo
>
> O simulador não tem distância, nem limite de processador, nem cache de verdade em vários pontos. Publique primeiro num [ambiente de testes](/conceitos/ambientes-em-workers), com domínio próprio, e repita a compra de ponta a ponta.

> [!atencao] O que você construiu
>
> Uma bilheteria em que duas pessoas não compram a mesma cadeira, ninguém paga à toa e a abertura não derruba nada. As ideias servem para consulta médica, quadra, mesa de restaurante e vaga de curso: tudo o que é **um só** e muita gente quer.
