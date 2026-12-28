> [!definicao]
>
> **Arquitetura limpa** no Azure Functions quer dizer que cada função é uma **porta de entrada fina**. Ela traduz o pedido, chama a regra e traduz a resposta. A regra não sabe se veio de um site, de um relógio ou de um teste.

> [!analogia] A receita na cozinha emprestada
>
> A receita da avó diz “forno médio, quarenta minutos”. Ela não diz a marca do forno. Na casa da tia, o fogão é a lenha, e o bolo sai do mesmo jeito, porque **alguém** ali sabe deixar aquele forno médio. A receita diz o que precisa. A cozinha resolve como.

```animacao
receita-na-cozinha-emprestada-salas-azure
```

## A regra, sozinha

```ts src/dominio/reserva.ts
export type Pessoa = { id: string; nome: string; aprova: boolean };
export type Sala = { id: string; predio: string; nome: string; lugares: number; exigeAprovacao: boolean };

/** "pendente" e "confirmada" ocupam a sala. As outras deixam o horário livre. */
export type Situacao = "pendente" | "confirmada" | "negada" | "cancelada" | "liberada";

export type Reserva = {
  id: string;
  sala: string;
  inicio: Date;
  fim: Date;
  titulo: string;
  dono: string;
  situacao: Situacao;
  chegouEm: Date | null;
};

export type Regras = {
  passoMs: number; // reservas começam e terminam de 15 em 15 minutos
  duracaoMaximaMs: number;
  antecedenciaMaximaMs: number;
  prazoDaAprovacaoMs: number;
  toleranciaMs: number; // quanto a sala espera por quem reservou
};

const MINUTO = 60_000;
export const REGRAS: Regras = {
  passoMs: 15 * MINUTO,
  duracaoMaximaMs: 8 * 60 * MINUTO,
  antecedenciaMaximaMs: 90 * 24 * 60 * MINUTO,
  prazoDaAprovacaoMs: 24 * 60 * MINUTO,
  toleranciaMs: 15 * MINUTO,
};

export class ReservaInvalida extends Error {}
export class NaoPode extends Error {}

type Pedido = { id: string; sala: Sala; inicio: Date; fim: Date; titulo: string };

export function reservar(pedido: Pedido, dono: Pessoa, agora: Date, regras: Regras): Reserva {
  const { id, sala, inicio, fim, titulo } = pedido;
  const duracao = fim.getTime() - inicio.getTime();
  if (!(duracao > 0)) throw new ReservaInvalida("o fim precisa vir depois do início");
  if (duracao > regras.duracaoMaximaMs) throw new ReservaInvalida("reserva longa demais");
  if (inicio.getTime() % regras.passoMs || fim.getTime() % regras.passoMs)
    throw new ReservaInvalida("use horários redondos");
  if (inicio < agora) throw new ReservaInvalida("este horário já passou");
  if (inicio.getTime() - agora.getTime() > regras.antecedenciaMaximaMs)
    throw new ReservaInvalida("cedo demais para reservar");

  const situacao = sala.exigeAprovacao ? "pendente" : "confirmada";
  return { id, sala: sala.id, inicio, fim, titulo: titulo.slice(0, 120), dono: dono.id, situacao, chegouEm: null };
}

/** Quem aprova não pode aprovar o próprio pedido. */
export function conferirSePodeDecidir(reserva: Reserva, quem: Pessoa) {
  if (!quem.aprova) throw new NaoPode("só quem aprova pode decidir");
  if (quem.id === reserva.dono) throw new NaoPode("ninguém aprova o próprio pedido");
}

export function conferirSeEhDono(reserva: Reserva, quem: Pessoa) {
  if (quem.id !== reserva.dono) throw new NaoPode("esta reserva é de outra pessoa");
}

/** A decisão vence no prazo, ou no começo da reunião, o que vier antes. */
export const venceEm = (reserva: Reserva, criadaEm: Date, regras: Regras) =>
  new Date(Math.min(criadaEm.getTime() + regras.prazoDaAprovacaoMs, reserva.inicio.getTime()));

export const esperaAte = (reserva: Reserva, regras: Regras) =>
  new Date(Math.min(reserva.inicio.getTime() + regras.toleranciaMs, reserva.fim.getTime()));
```

Três escolhas para notar:

- **`agora` chega como argumento.** A regra não olha o relógio do computador. Um teste diz “são 11h do dia 4” e confere o que acontece.
- **Os prazos ficam em `REGRAS`**, e também chegam de fora. No teste, a sala espera seis segundos em vez de quinze minutos. A regra é a mesma, em miniatura.
- **A aprovação vence no começo da reunião**, se ele vier antes das 24 horas. Sem isso, um pedido feito às 14h para as 15h seguraria a sala vazia até o dia seguinte.

A função `conferirSePodeDecidir` tem uma linha que muita gente esquece: ninguém aprova **o próprio pedido**, nem a gerente.

## As portas

```ts src/aplicacao/portas.ts
import type { Pessoa, Reserva, Sala, Situacao } from "../dominio/reserva.ts";

export type Busca = { inicio: Date; fim: Date; lugares: number; predio: string };
export type LinhaDaGrade = { sala: string; inicio: Date; fim: Date; titulo: string; situacao: Situacao };

export interface Agenda {
  sala(id: string): Promise<Sala | undefined>;
  livres(busca: Busca): Promise<Sala[]>;
  doDia(predio: string, dia: string): Promise<LinhaDaGrade[]>;
  ler(id: string): Promise<Reserva | undefined>;

  /** Grava, ou devolve a reserva que já ocupa a sala naquele horário. */
  guardar(reserva: Reserva): Promise<Reserva | undefined>;

  /** Muda só se a reserva ainda estiver em uma das situações de partida. */
  mudar(id: string, de: Situacao[], para: Situacao): Promise<boolean>;
  marcarChegada(id: string, quando: Date): Promise<boolean>;
  liberarSeNinguemVeio(id: string): Promise<boolean>;

  semMaestro(maisVelhasQueMs: number): Promise<{ reserva: Reserva; criadaEm: Date }[]>;
  maestroAssumiu(id: string): Promise<void>;
}

/** Quem acompanha a reserva do pedido até a hora da reunião. */
export interface Maestro {
  comecar(reserva: Reserva, criadaEm: Date): Promise<void>;
  acordar(id: string): Promise<void>;
}

export interface Calendario {
  /** Devolve o número do evento, ou quanto tempo o serviço pediu para esperar. */
  convidar(reserva: Reserva): Promise<{ evento: string } | { esperarMs: number }>;
  desconvidar(dono: string, evento: string): Promise<void>;
}

export interface Portaria {
  /** Confere o crachá e diz quem é. Lança CrachaInvalido. */
  identificar(cabecalho: string | null): Promise<Pessoa>;
}

export type Relogio = () => Date;
export class NaoEncontrada extends Error {}
export class SalaOcupada extends Error {}
export class CrachaInvalido extends Error {}
```

Leia os comentários. A `Agenda` promete que `guardar` grava **ou** devolve quem já ocupa a sala. Não existe uma pergunta “está livre?” separada, e isso é de propósito: o próximo artigo mostra o estrago que ela faz.

O `Calendario` tem uma resposta incomum: `{ esperarMs }`. “Espere um pouco” não é erro. É uma **resposta normal** de um serviço cheio, e a regra precisa saber lidar com ela.

## Quem monta

```ts src/montagem.ts
import { DefaultAzureCredential } from "@azure/identity";
import { Pool } from "pg";
import type { Maestro } from "./aplicacao/portas.ts";
import { Grade } from "./aplicacao/grade.ts";
import type { Pecas } from "./aplicacao/reservas.ts";
import { REGRAS, type Regras } from "./dominio/reserva.ts";
import { agendaNoPostgres } from "./infra/agenda-postgres.ts";
import { calendarioDoGraph } from "./infra/calendario-graph.ts";
import { portariaDoEntra } from "./infra/portaria-entra.ts";

const exigir = (nome: string) => {
  const valor = process.env[nome];
  if (!valor) throw new Error(`falta a variável ${nome}`);
  return valor;
};
const laboratorio = process.env.LABORATORIO === "sim";

// na nuvem, a identidade da própria aplicação vale por senha, e troca sozinha
const credencial = laboratorio ? undefined : new DefaultAzureCredential();
const tokenPara = (escopo: string) => async () =>
  credencial ? (await credencial.getToken(escopo)).token : "laboratorio";

const banco = new Pool({
  host: exigir("BANCO_HOST"),
  port: Number(process.env.BANCO_PORTA ?? 6432), // 6432 é o PgBouncer
  user: exigir("BANCO_USUARIO"),
  database: "reservas",
  password: tokenPara("https://ossrdbms-aad.database.windows.net/.default"),
  ssl: !laboratorio,
  max: Number(process.env.BANCO_CONEXOES ?? 5), // por cópia da aplicação
  idleTimeoutMillis: 30_000,
});

// se o banco troca de máquina, a conexão parada cai. Sem isto, ela derrubaria o programa
banco.on("error", (erro) => console.error("conexão perdida:", erro.message));

export const agora = () => new Date();
export const regras: Regras = { ...REGRAS, ...JSON.parse(process.env.REGRAS ?? "{}") };
export const agenda = agendaNoPostgres(banco);
export const grade = new Grade(agenda, agora);
export const portaria = portariaDoEntra({
  emissor: exigir("ENTRA_EMISSOR"),
  chaves: exigir("ENTRA_CHAVES"),
  api: exigir("ENTRA_API"),
  empresa: exigir("ENTRA_EMPRESA"),
});
export const calendario = calendarioDoGraph({
  url: process.env.GRAPH_URL ?? "https://graph.microsoft.com/v1.0",
  token: tokenPara("https://graph.microsoft.com/.default"),
});

export const pecasCom = (maestro: Maestro): Pecas => ({ agenda, maestro, regras, agora });
```

É o único arquivo que conhece todas as peças. Repare em `DefaultAzureCredential`: na nuvem, ela pega um crachá temporário **da própria aplicação** e o usa no lugar da senha do banco. Ele é trocado sozinho. O artigo do crachá volta a isso.

O `max` limita cada cópia do programa a cinco conexões. O Azure pode ligar cem cópias em um minuto, e cem cópias com vinte conexões cada uma derrubariam o banco. A conta completa está no artigo da infraestrutura.

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2024",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "outDir": "dist",
    "rootDir": ".",
    "rewriteRelativeImportExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["src", "local", "medir", "testes"]
}
```

## A regra que se defende sozinha

```ts testes/dominio.test.ts
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Grade } from "../src/aplicacao/grade.ts";
import type { Agenda } from "../src/aplicacao/portas.ts";
import * as r from "../src/dominio/reserva.ts";

const agora = new Date("2027-01-04T11:00:00Z");
const as = (hora: string) => new Date(`2027-01-04T${hora}:00Z`);
const ana: r.Pessoa = { id: "ana", nome: "Ana", aprova: false };
const gerente: r.Pessoa = { id: "bia", nome: "Bia", aprova: true };
const sala = { id: "p1-1", predio: "p1", nome: "Sala 1", lugares: 8, exigeAprovacao: false };
const pedir = (inicio: Date, fim: Date, quem = ana, exigeAprovacao = false) =>
  r.reservar({ id: "1", sala: { ...sala, exigeAprovacao }, inicio, fim, titulo: "Reunião" }, quem, agora, r.REGRAS);

test("horário torto, no passado, ao contrário ou longo demais é recusado", () => {
  assert.equal(pedir(as("12:00"), as("13:15")).situacao, "confirmada");
  for (const [de, ate] of [["12:07", "13:00"], ["10:00", "12:00"], ["13:00", "12:00"], ["12:00", "12:00"], ["12:00", "21:00"]])
    assert.throws(() => pedir(as(de!), as(ate!)), r.ReservaInvalida, `${de} a ${ate}`);
  assert.throws(() => pedir(new Date("2028-01-04T12:00:00Z"), new Date("2028-01-04T13:00:00Z")), r.ReservaInvalida);
});

test("sala especial nasce pendente, e ninguém aprova o próprio pedido", () => {
  const daAna = pedir(as("12:00"), as("13:00"), ana, true);
  assert.equal(daAna.situacao, "pendente");
  r.conferirSePodeDecidir(daAna, gerente);
  assert.throws(() => r.conferirSePodeDecidir(daAna, ana), r.NaoPode);
  assert.throws(() => r.conferirSePodeDecidir(pedir(as("12:00"), as("13:00"), gerente, true), gerente), r.NaoPode);
});

test("a aprovação vence no começo da reunião, se ele vier antes do prazo", () => {
  assert.deepEqual(r.venceEm(pedir(as("12:00"), as("13:00")), agora, r.REGRAS), as("12:00"));
});

test("cem telas pedem a mesma grade, e o banco responde uma vez", async () => {
  let consultas = 0;
  let relogio = +agora;
  const agenda = { doDia: async () => (consultas++, []) } as Partial<Agenda> as Agenda;
  const grade = new Grade(agenda, () => new Date(relogio));
  const folhas = await Promise.all(Array.from({ length: 100 }, () => grade.doDia("p1", "2027-01-04")));
  assert.equal(consultas, 1);
  relogio += 2_001;
  assert.equal((await grade.doDia("p1", "2027-01-04")).etag, folhas[0]!.etag); // venceu, e o conteúdo é o mesmo
  assert.equal(consultas, 2);
});

test("o domínio não importa nada, e a aplicação não conhece o Azure nem o Postgres", () => {
  for (const arquivo of globSync("src/{dominio,aplicacao}/*.ts"))
    for (const [, nome] of readFileSync(arquivo, "utf8").matchAll(/from "([^"]+)"/g))
      assert.match(nome!, arquivo.includes("dominio") ? /^$/ : /^(\.\/|\.\.\/dominio\/|node:crypto)/, `${arquivo} importa ${nome}`);
});
```

O último teste lê os arquivos e olha cada `import`. O domínio não pode importar **nada**. A aplicação só pode importar a si mesma, o domínio e uma função do Node.js. Com pressa, alguém vai tentar. O teste diz o nome do arquivo.

> [!nao] Não ponha a regra dentro da função.
>
> O exemplo de toda documentação abre a conexão, valida e grava **dentro** do `app.http`. Fica curto, e serve para aprender. Em um sistema, a mesma regra será chamada pelo site, pelo vigia e pelos testes. Presa na função, ela acaba copiada, e as cópias **envelhecem diferente**.

> [!atencao] O maestro é meio regra, meio nuvem
>
> A sequência “espere, convide, espere, libere” é uma regra do negócio, e mora em `functions/vida.ts`, presa ao Durable. Poderíamos escondê-la atrás de mais uma porta. O arquivo ficaria maior e mais difícil de ler, sem ganho hoje. Arquitetura limpa também é saber **onde parar**: as decisões ficam no domínio e no banco, e o maestro só chama na hora certa.
