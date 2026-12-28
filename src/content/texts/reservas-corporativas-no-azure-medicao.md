> [!definicao]
>
> **Medir** é repetir a mesma situação com dois programas e comparar. A nossa situação é a segunda-feira, 8h55: todos procuram sala, todos olham a mesma grade, e muitos querem **o mesmo horário**.

> [!analogia] O quadro da padaria
>
> De manhã, cada freguês pergunta: “tem pão de queijo?”. A atendente vai até a cozinha e volta. Trinta fregueses, trinta viagens. Um dia ela pendura um quadro com o que tem, e atualiza de tempos em tempos. Agora ela vai à cozinha **uma vez**, e todo mundo lê o quadro.

```animacao
quadro-da-padaria-salas-azure
```

## Como medimos

Tudo em um computador de 16 processadores lógicos, com Node.js 26.13 e PostgreSQL 18.7 no mesmo lugar. Rodamos cinco vezes. As tabelas mostram **uma** rodada, e o texto diz quanto as outras variaram.

São chamadas diretas às funções do projeto. Não há rede, HTTP nem Azure no caminho. Servem para **comparar um jeito com o outro**, e não para prever o tempo que uma pessoa espera.

```ts medir/ingenuo.ts
// Os jeitos que parecem certos, para comparar com o do projeto.
import type { Pool } from "pg";
import type { Busca } from "../src/aplicacao/portas.ts";
import type { Reserva, Sala } from "../src/dominio/reserva.ts";

const OCUPADA = `select id from reservas where sala = $1 and periodo && tstzrange($2, $3)
                 and situacao in ('pendente', 'confirmada')`;
const INSERIR = `insert into reservas (id, sala, periodo, titulo, dono, situacao)
                 values ($1, $2, tstzrange($3, $4), $5, $6, $7)`;
const valores = (r: Reserva) => [r.id, r.sala, r.inicio, r.fim, r.titulo, r.dono, r.situacao];

/** 1. Pergunta se está livre e depois grava. */
export async function perguntarEGravar(banco: Pool, r: Reserva) {
  if ((await banco.query(OCUPADA, [r.sala, r.inicio, r.fim])).rowCount) return "ocupada";
  await banco.query(INSERIR, valores(r));
  return "guardada";
}

/** 2. O mesmo, em uma transação serializável que recomeça quando o banco recusa. */
export async function serializavel(banco: Pool, r: Reserva, conta: { recomecos: number }) {
  for (;;) {
    const c = await banco.connect();
    try {
      await c.query("begin isolation level serializable");
      const ocupada = (await c.query(OCUPADA, [r.sala, r.inicio, r.fim])).rowCount;
      if (!ocupada) await c.query(INSERIR, valores(r));
      await c.query("commit");
      return ocupada ? "ocupada" : "guardada";
    } catch (erro) {
      await c.query("rollback");
      if ((erro as { code?: string }).code !== "40001") throw erro;
      conta.recomecos++;
    } finally {
      c.release();
    }
  }
}

/** 3. A restrição do banco, com um insert comum. */
export async function insertComum(banco: Pool, r: Reserva, conta: { abracos: number }) {
  try {
    await banco.query(INSERIR, valores(r));
    return "guardada";
  } catch (erro) {
    const { code } = erro as { code?: string };
    if (code === "23P01") return "ocupada";
    if (code !== "40P01") throw erro;
    conta.abracos++; // deadlock: um esperava pelo outro, e o banco desfez um deles
    return "erro";
  }
}

/** Busca de salas livres com uma pergunta por sala. */
export async function livresUmaAUma(banco: Pool, { predio, lugares, inicio, fim }: Busca) {
  const { rows } = await banco.query<Sala>(
    "select * from salas where predio = $1 and lugares >= $2 order by lugares, id",
    [predio, lugares],
  );
  const livres: Sala[] = [];
  for (const sala of rows) if (!(await banco.query(OCUPADA, [sala.id, inicio, fim])).rowCount) livres.push(sala);
  return livres.slice(0, 20);
}
```

```ts medir/segunda-feira.ts
// Segunda-feira, 8h55: todo mundo quer uma sala ao mesmo tempo.
import { Pool } from "pg";
import { Grade } from "../src/aplicacao/grade.ts";
import type { Reserva } from "../src/dominio/reserva.ts";
import { agendaNoPostgres } from "../src/infra/agenda-postgres.ts";
import { ligarBanco, PORTAS } from "../local/empresa.ts";
import { insertComum, livresUmaAUma, perguntarEGravar, serializavel } from "./ingenuo.ts";

const postgres = await ligarBanco("dados-da-medicao");
const banco = new Pool({ host: "127.0.0.1", port: PORTAS.banco, user: "app", password: "laboratorio", database: "reservas", max: 20 });
banco.on("error", () => {}); // o banco desliga no fim, e uma conexão pode perceber
const agenda = agendaNoPostgres(banco);
const HORA = 3_600_000;
const numero = (ms: number) => Math.round(ms * 10) / 10;

/** Roda até acabar, ou até o tempo máximo. */
async function cronometrar<T>(quantas: number, juntas: number, fazer: (i: number) => Promise<T>, maximoMs = 20_000) {
  const tempos: number[] = [];
  const saidas: T[] = [];
  let proxima = 0;
  const inicio = performance.now();
  await Promise.all(
    Array.from({ length: juntas }, async () => {
      while (proxima < quantas && performance.now() - inicio < maximoMs) {
        const i = proxima++;
        const t = performance.now();
        saidas.push(await fazer(i));
        tempos.push(performance.now() - t);
      }
    }),
  );
  tempos.sort((a, b) => a - b);
  const p = (q: number) => numero(tempos[Math.min(tempos.length - 1, Math.floor(tempos.length * q))]!);
  return { saidas, "metade (ms)": p(0.5), "99% (ms)": p(0.99), "por segundo": numero(saidas.length / ((performance.now() - inicio) / 1000)) };
}

// ---- 1. A disputa: 400 horários (40 salas, 10 horas), e cinco pessoas atrás de cada um, juntas
const base = Date.UTC(2027, 0, 4, 12);
const pedido = (i: number): Reserva => {
  const horario = Math.floor(i / 5);
  const sala = (horario % 40) + 1;
  const atraso = (i % 3) * 15 * 60_000; // alguns começam no meio do horário do outro
  const inicio = new Date(base + Math.floor(horario / 40) * HORA + atraso);
  return {
    id: crypto.randomUUID(),
    sala: `p${sala % 3}-${sala}`,
    inicio,
    fim: new Date(+inicio + HORA),
    titulo: "Reunião",
    dono: crypto.randomUUID(),
    situacao: "confirmada",
    chegouEm: null,
  };
};
const DOBRADAS = `select count(*)::int as n from reservas a join reservas b
  on a.sala = b.sala and a.periodo && b.periodo and a.id < b.id`;
const RESTRICAO = `alter table reservas add constraint sem_briga exclude using gist (sala with =, periodo with &&)
  where (situacao in ('pendente', 'confirmada'))`;

const conta = { recomecos: 0, abracos: 0 };
const jeitos: [string, boolean, (r: Reserva) => Promise<unknown>][] = [
  ["perguntar e gravar", false, (r) => perguntarEGravar(banco, r)],
  ["serializável", false, (r) => serializavel(banco, r, conta)],
  ["restrição, insert comum", true, (r) => insertComum(banco, r, conta)],
  ["restrição, do nothing", true, async (r) => ((await agenda.guardar(r)) ? "ocupada" : "guardada")],
];
const disputa = [];
for (const [nome, comRestricao, guardar] of jeitos) {
  await banco.query("truncate reservas");
  await banco.query("alter table reservas drop constraint if exists sem_briga");
  // sem a restrição, um índice pela sala mantém a comparação justa
  await banco.query("drop index if exists por_periodo");
  await banco.query(comRestricao ? RESTRICAO : "create index por_periodo on reservas (sala)");
  const { saidas, ...tempos } = await cronometrar(2_000, 20, (i) => guardar(pedido(i)));
  const { rows } = await banco.query(DOBRADAS);
  disputa.push({ nome, atendidos: saidas.length, ...tempos, guardadas: saidas.filter((s) => s === "guardada").length, "em dobro": rows[0].n });
}
console.table(disputa);
console.log(conta);

// ---- 2. A busca: um ano de reservas, 400 salas
const t0 = performance.now();
await banco.query("truncate reservas");
await banco.query("alter table reservas drop constraint sem_briga"); // encher sem índice é bem mais rápido
await banco.query(`
  insert into reservas (id, sala, periodo, titulo, dono, situacao, processo_em)
  select gen_random_uuid(), s.id, tstzrange(h, h + interval '1 hour'), 'Reunião', gen_random_uuid(), 'confirmada', now()
  from salas s, generate_series('2026-01-01 11:00Z'::timestamptz, '2027-01-31 20:00Z', '1 hour') h
  where extract(hour from h at time zone 'UTC') between 11 and 20 and hashtext(s.id || h) % 10 < 4`);
console.log(`preenchido em ${numero((performance.now() - t0) / 1000)} s`);
await banco.query(RESTRICAO);
await banco.query("vacuum analyze reservas");
console.log("reservas no banco:", (await banco.query("select count(*)::int as n from reservas")).rows[0].n);
const busca = (i: number) => {
  const inicio = new Date(Date.UTC(2027, 0, 4 + (i % 20), 11 + (i % 9)));
  return { predio: `p${i % 3}`, lugares: 8, inicio, fim: new Date(+inicio + HORA) };
};
const mostrar = ({ saidas: _, ...resto }: Awaited<ReturnType<typeof cronometrar>>) => resto;
console.table({
  "uma pergunta por sala": mostrar(await cronometrar(300, 20, (i) => livresUmaAUma(banco, busca(i)))),
  "uma pergunta só": mostrar(await cronometrar(5_000, 20, (i) => agenda.livres(busca(i)))),
});

// ---- 3. A grade: 600 telas perguntam pelo mesmo dia
let consultas = 0;
const contada = { ...agenda, doDia: (p: string, d: string) => (consultas++, agenda.doDia(p, d)) };
const grade = new Grade(contada, () => new Date());
const semMemoria = await cronometrar(6_000, 600, async (i) => JSON.stringify(await contada.doDia(`p${i % 3}`, "2027-01-04")).length);
const consultasSem = consultas;
consultas = 0;
let ultima = "";
let bytes = 0;
const comMemoria = await cronometrar(6_000, 600, async (i) => {
  const { corpo, etag } = await grade.doDia(`p${i % 3}`, "2027-01-04");
  if (i < 600) bytes += corpo.length; // só a primeira visita de cada tela baixa a folha
  ultima = etag;
});
console.table({
  "consulta sempre": { ...mostrar(semMemoria), consultas: consultasSem, KB: Math.round(semMemoria.saidas.reduce((a, b) => a + b, 0) / 1024) },
  "guarda 2 segundos + ETag": { ...mostrar(comMemoria), consultas, KB: Math.round(bytes / 1024) },
});
console.log("etag de exemplo:", ultima);

await banco.end();
await postgres.stop();
```

## A disputa

Duas mil tentativas atrás de 400 horários, vinte por vez:

| Jeito | Metade em até | 99% em até | Por segundo | Pares em dobro |
| --- | --- | --- | --- | --- |
| Perguntar e gravar | 1 ms | 8,8 ms | 13.514 | **614** |
| Transação serializável | 2,7 ms | 20,6 ms | 4.853 | 0 |
| Restrição, `insert` comum | 4,9 ms | 5.004 ms | 99 | 0 |
| **Restrição, `do nothing`** | 1,6 ms | 5 ms | **10.595** | 0 |

- **O ingênuo é o mais rápido da rodada, e está errado.** Foram de 578 a 620 pares em dobro. Velocidade não vale nada se duas equipes abrem a mesma porta.
- **A serializável acerta e se cansa.** Ela recomeçou 1.254 vezes nesta rodada.
- **O `insert` comum acerta e se trava.** Foram 55 abraços mortais. Em outra rodada, com 7, os 99% ficaram em 32 milésimos. O resultado depende da sorte, e isso já é um defeito.
- **O `do nothing` acerta sem parar ninguém.** Nas cinco rodadas, os 99% ficaram entre 4,1 e 11,7 milésimos.

## A busca

O banco agora tem 1.110.201 reservas, um ano de movimento. A pergunta: quais salas do prédio, com oito lugares ou mais, estão livres nesta hora?

| Jeito | Metade em até | 99% em até | Buscas por segundo |
| --- | --- | --- | --- |
| Uma pergunta por sala | 77,2 ms | 115 ms | 256 |
| **Uma pergunta só** | 11,8 ms | 27,3 ms | **1.446** |

É o problema das [N+1 consultas](/conceitos/consultas-n-mais-1). O ingênuo pergunta “e esta? e esta?” para cada sala. O nosso manda a pergunta inteira, com `not exists`. Nas cinco rodadas, o ganho ficou entre **4,7 e 6,8 vezes**.

O índice que acelera a busca é o mesmo que a restrição `sem_briga` criou. A regra e a velocidade vieram do **mesmo lugar**.

## A grade do dia

```ts src/aplicacao/grade.ts
import { createHash } from "node:crypto";
import type { Agenda, Relogio } from "./portas.ts";

type Folha = { corpo: string; etag: string };
type Guardada = { ate: number; folha: Promise<Folha> };

/**
 * A grade do dia pode estar dois segundos atrasada. A reserva, não: ela sempre
 * confere no banco. Por isso só a grade passa por aqui.
 */
export class Grade {
  readonly #agenda: Agenda;
  readonly #agora: Relogio;
  readonly #validadeMs: number;
  readonly #folhas = new Map<string, Guardada>();

  constructor(agenda: Agenda, agora: Relogio, validadeMs = 2_000) {
    this.#agenda = agenda;
    this.#agora = agora;
    this.#validadeMs = validadeMs;
  }

  doDia(predio: string, dia: string): Promise<Folha> {
    const chave = `${predio}/${dia}`;
    const agora = +this.#agora();
    const guardada = this.#folhas.get(chave);
    if (guardada && guardada.ate > agora) return guardada.folha;

    // guarda a promessa, e não o resultado: quem chega junto espera a mesma consulta
    const folha = this.#montar(predio, dia);
    this.#folhas.set(chave, { ate: agora + this.#validadeMs, folha });
    folha.catch(() => this.#folhas.delete(chave)); // erro não fica guardado
    if (this.#folhas.size > 500) this.#folhas.delete(this.#folhas.keys().next().value!);
    return folha;
  }

  async #montar(predio: string, dia: string): Promise<Folha> {
    const corpo = JSON.stringify(await this.#agenda.doDia(predio, dia));
    return { corpo, etag: `"${createHash("sha256").update(corpo).digest("base64url").slice(0, 22)}"` };
  }
}
```

Seiscentas telas pedem a grade de um dos três prédios. Demos no máximo vinte segundos para 6.000 pedidos:

| Jeito | Metade em até | Pedidos atendidos | Consultas ao banco | Dados montados |
| --- | --- | --- | --- | --- |
| Consultar sempre | 2.394 ms | 5.620 | 5.620 | 650 MB |
| **Guardar 2 segundos** | 0,3 ms | 6.000 | **3** | 69 MB |

São duas ideias juntas:

1. **Guardar por dois segundos.** Mesmo que cem telas perguntem no mesmo instante, a classe guarda a **promessa** da resposta. A primeira faz a consulta, e as outras esperam por ela.
2. **O `etag`**, uma impressão digital do conteúdo. A tela manda a que já tem. Se for igual, a resposta é `304`, sem corpo. Os 69 MB contam só a primeira visita de cada tela, uma folha de uns 118 KB. As outras não baixariam nada.

A grade pode estar dois segundos atrasada, e isso é aceitável porque **ela não decide nada**. Se alguém clicar em uma sala que acabou de ser ocupada, o banco responde `409`. A informação que decide nunca vem do quadro.

## O que esta medição não diz

- **O quadro é um por cópia do programa.** Com cem cópias no ar e três prédios, seriam até 150 consultas por segundo, e não três. Continua pequeno, porque não depende do **número de telas**.
- **O banco do Azure está do outro lado de uma rede.** Cada ida e volta custa mais do que aqui. Isso tende a favorecer quem faz **menos** viagens, e nós não medimos quanto.
- **O maestro não foi medido.** Convidar e liberar acontecem depois da resposta. Alguns segundos a mais ali não incomodam ninguém.

> [!nao] Não guarde a resposta “está livre”.
>
> Depois de ver o ganho da grade, dá vontade de guardar tudo. Se a resposta “esta sala está livre” ficar guardada e **for usada para decidir**, a disputa volta por outra porta. Guarde o que serve para olhar. Pergunte ao banco o que serve para gravar.

> [!atencao] O número que mais importa não é o maior
>
> A tabela da grade tem o ganho mais vistoso, e a linha mais valiosa é a coluna “pares em dobro” com **zero**. Meça primeiro se o resultado está certo. Um sistema rápido que erra só erra mais vezes por segundo.
