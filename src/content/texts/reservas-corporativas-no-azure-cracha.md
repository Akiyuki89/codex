> [!definicao]
>
> O **token** do Entra ID é um crachá digital: diz quem é a pessoa, de que empresa, para qual sistema e até quando vale, com uma **assinatura** que ninguém consegue imitar. O nosso programa confere essa assinatura com uma chave pública, sem perguntar a ninguém.

> [!analogia] A pulseira do parque
>
> Na bilheteria, você mostra o documento e ganha uma pulseira. Em cada brinquedo, o rapaz olha o lacre, a data e o nome do parque. Ele **não liga para a bilheteria** a cada criança. E uma pulseira legítima do parque vizinho não serve: o lacre é bom, e o parque é outro.

```animacao
pulseira-do-parque-salas-azure
```

## Conferir o crachá

```ts src/infra/portaria-entra.ts
import { createRemoteJWKSet, jwtVerify } from "jose";
import { CrachaInvalido, type Portaria } from "../aplicacao/portas.ts";

type Opcoes = { emissor: string; chaves: string; api: string; empresa: string };

export function portariaDoEntra({ emissor, chaves, api, empresa }: Opcoes): Portaria {
  // busca as chaves públicas uma vez, guarda, e volta a buscar quando o Entra as troca
  const publicas = createRemoteJWKSet(new URL(chaves));

  return {
    async identificar(cabecalho) {
      const cracha = cabecalho?.match(/^Bearer (.+)$/)?.[1];
      if (!cracha) throw new CrachaInvalido("falta o crachá");
      try {
        const { payload } = await jwtVerify(cracha, publicas, {
          algorithms: ["RS256"], // quem escolhe o algoritmo somos nós, e não o crachá
          issuer: emissor,
          audience: api,
          requiredClaims: ["oid", "tid", "exp"],
          clockTolerance: 60,
        });
        if (payload.tid !== empresa) throw new Error("outra empresa");
        const papeis = Array.isArray(payload.roles) ? payload.roles : [];
        return { id: String(payload.oid), nome: String(payload.name ?? ""), aprova: papeis.includes("Reservas.Aprovar") };
      } catch {
        // o motivo exato ajudaria quem está tentando adivinhar
        throw new CrachaInvalido("crachá recusado");
      }
    },
  };
}
```

São cinco conferências, e cada uma fecha uma porta:

| Conferência | Quem ela barra |
| --- | --- |
| `algorithms` | O crachá que diz “não preciso de assinatura” |
| Assinatura | Quem mudou o próprio papel no texto do crachá |
| `issuer` e `tid` | Um crachá verdadeiro, de **outra empresa** |
| `audience` | Um crachá verdadeiro, feito para **outro sistema** |
| `exp` | O crachá vencido |

As chaves públicas são baixadas uma vez e guardadas. Quando o Entra ID troca as chaves, a biblioteca `jose` percebe um número desconhecido e baixa de novo.

O `audience` esconde uma pegadinha. Nos tokens da versão 2.0, a documentação diz que ele é sempre o **client ID**, um número comprido, e não o endereço `api://…` que aparece no portal. Quem configura o endereço vê todo crachá bom ser recusado.

A pessoa é identificada por `oid`, um número que nunca muda. O e-mail muda quando alguém casa, e pode até ser dado a outra pessoa.

## As portas de entrada

```ts src/functions/http.ts
import { app, type HttpRequest, type HttpResponseInit, type InvocationContext } from "@azure/functions";
import * as df from "durable-functions";
import { CrachaInvalido, NaoEncontrada, SalaOcupada } from "../aplicacao/portas.ts";
import { cancelar, chegar, decidir, reservar, type Pecas } from "../aplicacao/reservas.ts";
import { NaoPode, ReservaInvalida, type Pessoa } from "../dominio/reserva.ts";
import { maestroDoDurable } from "../infra/maestro-durable.ts";
import { agenda, grade, pecasCom, portaria, regras } from "../montagem.ts";

type Tratar = (pedido: HttpRequest, quem: Pessoa, pecas: Pecas) => Promise<HttpResponseInit>;

const STATUS = [
  [CrachaInvalido, 401],
  [NaoPode, 403],
  [NaoEncontrada, 404],
  [SalaOcupada, 409],
  [ReservaInvalida, 400],
  [SyntaxError, 400],
] as const;

/** Toda rota passa por aqui: primeiro o crachá, depois o trabalho. */
const rota = (nome: string, metodo: "GET" | "POST", route: string, tratar: Tratar) =>
  app.http(nome, {
    methods: [metodo],
    route,
    authLevel: "anonymous", // sem chave do Functions: quem abre a porta é o crachá
    extraInputs: [df.input.durableClient()],
    async handler(pedido: HttpRequest, ctx: InvocationContext): Promise<HttpResponseInit> {
      try {
        const quem = await portaria.identificar(pedido.headers.get("authorization"));
        return await tratar(pedido, quem, pecasCom(maestroDoDurable(df.getClient(ctx), regras)));
      } catch (erro) {
        const status = STATUS.find(([tipo]) => erro instanceof tipo)?.[1] ?? 500;
        if (status === 500) ctx.error(erro);
        return { status, jsonBody: { erro: status === 500 ? "erro interno" : (erro as Error).message } };
      }
    },
  });

const data = (texto: unknown) => {
  const lida = new Date(typeof texto === "string" ? texto : NaN);
  if (Number.isNaN(+lida)) throw new ReservaInvalida("data ilegível");
  return lida;
};
const texto = (valor: unknown, campo: string) => {
  if (typeof valor !== "string" || valor === "" || valor.length > 200) throw new ReservaInvalida(`${campo} inválido`);
  return valor;
};

rota("salas-livres", "GET", "salas/livres", async ({ query }) => ({
  jsonBody: await agenda.livres({
    predio: texto(query.get("predio"), "prédio"),
    inicio: data(query.get("inicio")),
    fim: data(query.get("fim")),
    lugares: Number(query.get("lugares")) || 1,
  }),
}));

rota("grade-do-dia", "GET", "predios/{predio}/dias/{dia}", async ({ params, headers }) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(params.dia ?? "")) throw new ReservaInvalida("dia inválido");
  const { corpo, etag } = await grade.doDia(texto(params.predio, "prédio"), params.dia!);
  const cabecalhos = { etag, "cache-control": "private, no-cache", "content-type": "application/json" };
  if (headers.get("if-none-match") === etag) return { status: 304, headers: cabecalhos };
  return { headers: cabecalhos, body: corpo };
});

rota("reservar", "POST", "reservas", async (pedido, quem, pecas) => {
  const corpo = (await pedido.json()) as Record<string, unknown>;
  const reserva = await reservar(pecas, quem, {
    sala: texto(corpo.sala, "sala"),
    titulo: texto(corpo.titulo, "título"),
    inicio: data(corpo.inicio),
    fim: data(corpo.fim),
  });
  return { status: 201, jsonBody: reserva };
});

const ACOES: Record<string, (pecas: Pecas, quem: Pessoa, id: string) => Promise<unknown>> = {
  aprovar: (pecas, quem, id) => decidir(pecas, quem, id, true),
  negar: (pecas, quem, id) => decidir(pecas, quem, id, false),
  cancelar,
  cheguei: chegar,
};
rota("agir", "POST", "reservas/{id:guid}/{acao}", async ({ params }, quem, pecas) => {
  const agir = ACOES[params.acao ?? ""];
  if (!agir) throw new NaoEncontrada("ação desconhecida");
  return { jsonBody: await agir(pecas, quem, params.id!) };
});
```

Tudo passa por `rota`: primeiro o crachá, depois o trabalho. Não existe rota que alguém possa criar esquecendo a conferência. O `authLevel: "anonymous"` assusta, e está certo: ele só desliga a **chave do Functions**, uma senha compartilhada que não diz quem é a pessoa.

A lista `STATUS` traduz os erros das regras para o HTTP. Erro desconhecido vira “erro interno”, com o detalhe **só no registro**. Um texto de erro do banco na tela é um presente para quem ataca.

A rota da grade responde `304`, “nada mudou”, quando a tela já tem a versão atual. O próximo artigo mede quanto isso economiza.

## O crachá da própria aplicação

O programa também precisa entrar em lugares: no banco e no calendário. O jeito antigo é uma senha em um arquivo. Aqui, o Azure dá uma [identidade](/conceitos/managed-identities) à aplicação, e o `montagem.ts` pede um crachá temporário com ela. **Não existe senha para vazar.**

```ts src/infra/calendario-graph.ts
import type { Calendario } from "../aplicacao/portas.ts";

type Opcoes = { url: string; token: () => Promise<string> };

export const calendarioDoGraph = ({ url, token }: Opcoes): Calendario => ({
  async convidar(reserva) {
    const resposta = await fetch(`${url}/users/${reserva.dono}/events`, {
      method: "POST",
      headers: { authorization: `Bearer ${await token()}`, "content-type": "application/json" },
      body: JSON.stringify({
        subject: reserva.titulo,
        location: { displayName: reserva.sala },
        start: { dateTime: reserva.inicio, timeZone: "UTC" },
        end: { dateTime: reserva.fim, timeZone: "UTC" },
        transactionId: reserva.id, // repetir o envio não cria um segundo evento
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (resposta.status === 429 || resposta.status === 503)
      return { esperarMs: Number(resposta.headers.get("retry-after") ?? 10) * 1000 };
    if (!resposta.ok) throw new Error(`calendário respondeu ${resposta.status}`);
    return { evento: ((await resposta.json()) as { id: string }).id };
  },

  async desconvidar(dono, evento) {
    const resposta = await fetch(`${url}/users/${dono}/events/${evento}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${await token()}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (!resposta.ok && resposta.status !== 404) throw new Error(`calendário respondeu ${resposta.status}`);
  },
});
```

Duas linhas carregam o peso:

- **`transactionId`** é o número da reserva. Se o convite foi criado e a resposta se perdeu, o maestro tenta de novo, e o Graph reconhece o número. A documentação diz que ele serve para evitar repetição.
- **`esperarMs`** devolve o tempo que o Graph pediu no cabeçalho `Retry-After`. Quem insiste antes da hora continua contando para o limite e demora ainda mais para voltar.

## Tentar enganar a portaria

```ts testes/portaria.test.ts
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { after, test } from "node:test";
import { CrachaInvalido } from "../src/aplicacao/portas.ts";
import { portariaDoEntra } from "../src/infra/portaria-entra.ts";
import { API, EMPRESA, ligarEntra, PORTAS } from "../local/empresa.ts";

const entra = await ligarEntra();
after(() => entra.desligar());
const chaves = `http://127.0.0.1:${PORTAS.entra}`;
const portaria = portariaDoEntra({ emissor: "http://entra.local", chaves, api: API, empresa: EMPRESA });
const mostrar = (cracha: string) => portaria.identificar(`Bearer ${cracha}`);
const parte = (valor: unknown) => Buffer.from(JSON.stringify(valor)).toString("base64url");

test("o crachá certo diz quem é e se aprova", async () => {
  assert.deepEqual(await mostrar(await entra.cracha("ana")), { id: "ana", nome: "Pessoa", aprova: false });
  assert.equal((await mostrar(await entra.cracha("bia", ["Reservas.Aprovar"]))).aprova, true);
});

test("crachás errados são recusados, todos com a mesma resposta", async () => {
  const bom = await entra.cracha("ana");
  const [, corpo] = bom.split(".") as [string, string];
  const publica = await (await fetch(chaves)).text();
  const falso = `${parte({ alg: "HS256", kid: "lab" })}.${corpo}`;
  const errados = {
    "de outra empresa": await entra.cracha("ana", [], { tid: "outra" }),
    "feito para outro sistema": await entra.cracha("ana", [], { aud: "api://folha-de-pagamento" }),
    vencido: await entra.cracha("ana", [], { exp: 1 }),
    "sem assinatura": `${parte({ alg: "none" })}.${corpo}.`,
    "assinado com a chave pública": `${falso}.${createHmac("sha256", publica).update(falso).digest("base64url")}`,
    "com o papel trocado": bom.replace(corpo, parte({ oid: "ana", tid: EMPRESA, roles: ["Reservas.Aprovar"] })),
  };
  for (const [nome, cracha] of Object.entries(errados))
    await assert.rejects(mostrar(cracha), (erro: Error) => erro instanceof CrachaInvalido && erro.message === "crachá recusado", nome);
  await assert.rejects(portaria.identificar(null), CrachaInvalido);
});
```

São seis falsificações, mais o pedido sem crachá. A quinta é a mais famosa: assinar com a **chave pública**, que todo mundo tem, e mandar o servidor tratá-la como senha. A linha `algorithms: ["RS256"]` a derruba. Todas recebem a mesma resposta, porque explicar o motivo ajudaria quem está tentando.

O Entra ID deste teste é de mentira: assina com uma chave criada na hora. **Não testamos com o verdadeiro.**

> [!nao] Não acredite no que a tela diz sobre a pessoa.
>
> O erro comum é mandar `"aprovador": true` no corpo do pedido, ou esconder o botão e achar que basta. Qualquer um monta um pedido sem usar a sua tela. O papel vem do crachá **assinado**, e a regra é conferida no servidor, a cada vez.

> [!atencao] A permissão do calendário é larga
>
> Com `Calendars.ReadWrite` de aplicação, o programa pode mexer no calendário de **todos** na empresa. É poder demais para reservar sala. O Exchange Online permite limitar a aplicação a um grupo de caixas, com o recurso *RBAC for Applications*. Peça isso a quem cuida do Exchange antes de ir para produção.
