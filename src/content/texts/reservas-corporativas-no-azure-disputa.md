> [!definicao]
>
> Uma **restrição de exclusão** é uma regra dentro do banco que compara cada linha nova com as que já existem. A nossa diz: não pode haver **a mesma sala** em **períodos que se cruzam**. Quem confere é o banco, no instante de gravar, para todo mundo.

> [!analogia] A dança das cadeiras
>
> A música para, e duas crianças correm para a última cadeira. Ninguém pergunta “está livre?”. Elas se sentam. **A cadeira só cabe uma**, e a outra percebe na hora que ficou de pé. O juiz não precisa ver tudo, porque quem decide é a cadeira.

```animacao
danca-das-cadeiras-salas-azure
```

## O jeito que parece certo

```ts medir/ingenuo.ts
/** 1. Pergunta se está livre e depois grava. */
export async function perguntarEGravar(banco: Pool, r: Reserva) {
  if ((await banco.query(OCUPADA, [r.sala, r.inicio, r.fim])).rowCount) return "ocupada";
  await banco.query(INSERIR, valores(r));
  return "guardada";
}
```

Leia devagar e procure o erro. Entre a pergunta e a gravação passa um milésimo de segundo. Nesse milésimo, outra pessoa também perguntou, e também ouviu “está livre”. **As duas gravam.**

Com um usuário testando, isso nunca acontece. Com duas mil tentativas disputando 400 horários, vinte de cada vez, contamos **mais de 550 pares de reuniões na mesma sala** em cada uma de cinco rodadas. A tabela está no artigo da medição.

## A regra no banco

```sql banco/001-inicio.sql
create extension if not exists btree_gist;

create table salas (
  id              text primary key,
  predio          text    not null,
  nome            text    not null,
  lugares         int     not null,
  exige_aprovacao boolean not null default false
);

create table reservas (
  id          uuid primary key,
  sala        text        not null references salas (id),
  periodo     tstzrange   not null check (not isempty(periodo)),
  titulo      text        not null,
  dono        uuid        not null,
  situacao    text        not null check (situacao in ('pendente', 'confirmada', 'negada', 'cancelada', 'liberada')),
  chegou_em   timestamptz,
  criada_em   timestamptz not null default now(),
  processo_em timestamptz, -- quando o maestro assumiu esta reserva

  -- a mesma sala não pode ter dois períodos que se cruzam
  constraint sem_briga exclude using gist (sala with =, periodo with &&)
    where (situacao in ('pendente', 'confirmada'))
);

-- poucas linhas, sempre: só as reservas que o maestro ainda não assumiu
create index sem_maestro on reservas (criada_em) where processo_em is null;
```

O trecho que importa é `sem_briga`. Em português: recuse a linha se já houver outra com **sala igual** (`=`) e **período que cruza** (`&&`), entre as reservas pendentes ou confirmadas.

- **`tstzrange`** guarda início e fim em um campo só. O início faz parte, e o fim não. Por isso uma reunião que acaba às 15h convive com outra que começa às 15h.
- **`btree_gist`** é a extensão que deixa o índice comparar texto e período juntos. No Azure, ela precisa ser liberada na configuração do servidor, como o artigo da infraestrutura mostra.
- **O `where`** tira da disputa as canceladas, negadas e liberadas. Elas ficam na tabela como história, e a sala volta a ficar livre no mesmo instante.
- **Pendente também ocupa.** Quem espera aprovação já segura a sala. Senão, a gerente aprovaria uma reunião sem lugar.

## Gravar ou descobrir quem está lá

```ts src/infra/agenda-postgres.ts
import type { Pool } from "pg";
import type { Agenda } from "../aplicacao/portas.ts";
import type { Reserva, Sala } from "../dominio/reserva.ts";

const CAMPOS = `id, sala, lower(periodo) as inicio, upper(periodo) as fim, titulo, dono, situacao,
  chegou_em as "chegouEm"`;
const SALA = `s.id, s.predio, s.nome, s.lugares, s.exige_aprovacao as "exigeAprovacao"`;

export const agendaNoPostgres = (banco: Pool): Agenda => ({
  async sala(id) {
    return (await banco.query<Sala>(`select ${SALA} from salas s where s.id = $1`, [id])).rows[0];
  },

  async livres({ inicio, fim, lugares, predio }) {
    const { rows } = await banco.query<Sala>({
      name: "livres",
      text: `select ${SALA} from salas s
             where s.predio = $1 and s.lugares >= $2
               and not exists (
                 select from reservas r
                 where r.sala = s.id and r.periodo && tstzrange($3, $4)
                   and r.situacao in ('pendente', 'confirmada'))
             order by s.lugares, s.id limit 20`,
      values: [predio, lugares, inicio, fim],
    });
    return rows;
  },

  async doDia(predio, dia) {
    const { rows } = await banco.query({
      name: "do-dia",
      text: `select r.sala, lower(r.periodo) as inicio, upper(r.periodo) as fim, r.titulo, r.situacao
             from salas s join reservas r on r.sala = s.id
             where s.predio = $1
               and r.periodo && tstzrange($2::date::timestamp at time zone 'America/Sao_Paulo',
                                          ($2::date + 1)::timestamp at time zone 'America/Sao_Paulo')
               and r.situacao in ('pendente', 'confirmada')
             order by r.sala, inicio`,
      values: [predio, dia],
    });
    return rows;
  },

  async ler(id) {
    return (await banco.query<Reserva>(`select ${CAMPOS} from reservas where id = $1`, [id])).rows[0];
  },

  async guardar(r) {
    for (;;) {
      const gravou = await banco.query({
        name: "guardar",
        text: `insert into reservas (id, sala, periodo, titulo, dono, situacao)
               values ($1, $2, tstzrange($3, $4), $5, $6, $7)
               on conflict on constraint sem_briga do nothing`,
        values: [r.id, r.sala, r.inicio, r.fim, r.titulo, r.dono, r.situacao],
      });
      if (gravou.rowCount === 1) return undefined;

      const { rows } = await banco.query<Reserva>(
        `select ${CAMPOS} from reservas
         where sala = $1 and periodo && tstzrange($2, $3) and situacao in ('pendente', 'confirmada') limit 1`,
        [r.sala, r.inicio, r.fim],
      );
      if (rows[0]) return rows[0];
      // quem ocupava cancelou neste instante: a sala vagou, então tenta outra vez
    }
  },

  async mudar(id, de, para) {
    const sql = `update reservas set situacao = $3 where id = $1 and situacao = any($2)`;
    return (await banco.query(sql, [id, de, para])).rowCount === 1;
  },

  async marcarChegada(id, quando) {
    const sql = `update reservas set chegou_em = $2 where id = $1 and situacao = 'confirmada' and chegou_em is null`;
    return (await banco.query(sql, [id, quando])).rowCount === 1;
  },

  async liberarSeNinguemVeio(id) {
    const sql = `update reservas set situacao = 'liberada' where id = $1 and situacao = 'confirmada' and chegou_em is null`;
    return (await banco.query(sql, [id])).rowCount === 1;
  },

  async semMaestro(maisVelhasQueMs) {
    const { rows } = await banco.query<Reserva & { criadaEm: Date }>(
      `select ${CAMPOS}, criada_em as "criadaEm" from reservas
       where processo_em is null and criada_em < now() - $1 * interval '1 millisecond'
       order by criada_em limit 100`,
      [maisVelhasQueMs],
    );
    return rows.map(({ criadaEm, ...reserva }) => ({ reserva, criadaEm }));
  },

  async maestroAssumiu(id) {
    await banco.query("update reservas set processo_em = now() where id = $1", [id]);
  },
});
```

O coração é `guardar`. A última linha do primeiro comando, `on conflict on constraint sem_briga do nothing`, pede ao banco: se houver conflito, **não grave e não reclame**. O programa olha quantas linhas entraram. Uma: a sala é sua. Zero: ele busca quem está lá.

E se quem ocupava cancelou bem nesse meio-tempo? A busca não acha ninguém, e o `for` tenta de novo. É raro, e está tratado.

Por que não um `insert` comum, que daria erro no conflito? Porque, em uma restrição de exclusão, duas gravações simultâneas podem ficar **uma esperando a outra**. É o abraço mortal, o *deadlock*. O PostgreSQL espera um segundo antes de procurar por ele e desfazer um dos dois. Nas nossas rodadas, isso aconteceu de 7 a 64 vezes, e em quatro das cinco os pedidos mais azarados levaram **mais de quatro segundos**. Com o `do nothing`, nenhum.

## Mudar só se ainda der

Olhe agora `mudar`. O comando diz “mude para confirmada **se ainda estiver** pendente”. Dois cliques em “aprovar”, ou um “aprovar” junto com um “cancelar”, viram uma mudança só. Quem chega depois recebe zero linhas e lê a situação real. Não há trava, nem espera.

## O que a aplicação pode fazer no banco

```sql banco/002-acesso.sql
-- "id-reservas" é o nome da identidade da aplicação: ela lê, grava e muda. Não apaga e não altera tabelas
grant usage on schema public to "id-reservas";
grant select on salas to "id-reservas";
grant select, insert, update on reservas to "id-reservas";
```

Mesmo que alguém invada a aplicação, ela não consegue apagar reservas nem remover a regra `sem_briga`. O último teste abaixo tenta as duas coisas e confere a recusa. Mudar reservas ela ainda pode, porque esse é o trabalho dela.

## Conferir

```ts testes/agenda.test.ts
// Sobre um PostgreSQL 18 de verdade, criado para o teste e apagado depois.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { Pool } from "pg";
import { cancelar, reservar, vigiar, type Pecas } from "../src/aplicacao/reservas.ts";
import { SalaOcupada, type Maestro } from "../src/aplicacao/portas.ts";
import { REGRAS, type Pessoa } from "../src/dominio/reserva.ts";
import { agendaNoPostgres } from "../src/infra/agenda-postgres.ts";
import { ligarBanco, PORTAS } from "../local/empresa.ts";

const postgres = await ligarBanco("dados-do-teste");
const banco = new Pool({ host: "127.0.0.1", port: PORTAS.banco, user: "id-reservas", password: "laboratorio", database: "reservas", max: 20 });
banco.on("error", () => {}); // o banco desliga no fim, e uma conexão pode perceber
after(async () => {
  await banco.end();
  await postgres.stop();
});

const agenda = agendaNoPostgres(banco);
const comecadas: string[] = [];
const maestro: Maestro = { comecar: async (r) => void comecadas.push(r.id), acordar: async () => {} };
const pecas: Pecas = { agenda, maestro, regras: REGRAS, agora: () => new Date("2027-01-04T11:00:00Z") };
const pessoa = (): Pessoa => ({ id: crypto.randomUUID(), nome: "Pessoa", aprova: false });
const pedido = (sala: string, de: string, ate: string) => ({
  sala,
  titulo: "Reunião",
  inicio: new Date(`2027-01-04T${de}:00Z`),
  fim: new Date(`2027-01-04T${ate}:00Z`),
});

test("duzentas pessoas, uma sala, horários que se cruzam: só uma leva", async () => {
  const horarios = [["12:00", "13:00"], ["12:15", "13:15"], ["12:30", "13:30"], ["12:45", "13:00"]] as const;
  const tentar = (i: number) => {
    const [de, ate] = horarios[i % 4]!; // os quatro passam pelas 12h50
    return reservar(pecas, pessoa(), pedido("p1-1", de, ate));
  };
  const fim = await Promise.allSettled(Array.from({ length: 200 }, (_, i) => tentar(i)));
  assert.equal(fim.filter((f) => f.status === "fulfilled").length, 1);
  assert.ok(fim.every((f) => f.status === "fulfilled" || f.reason instanceof SalaOcupada));
});

test("uma reunião acaba às 15h e outra começa às 15h", async () => {
  await reservar(pecas, pessoa(), pedido("p2-2", "14:00", "15:00"));
  await reservar(pecas, pessoa(), pedido("p2-2", "15:00", "16:00"));
});

test("o mesmo pedido enviado de novo devolve a mesma reserva", async () => {
  const quem = pessoa();
  const [a, b] = await Promise.all([1, 2].map(() => reservar(pecas, quem, pedido("p0-3", "14:00", "15:00"))));
  assert.equal(a!.id, b!.id);
});

test("cancelar devolve a sala na hora", async () => {
  const quem = pessoa();
  const { id } = await reservar(pecas, quem, pedido("p1-4", "14:00", "15:00"));
  await assert.rejects(reservar(pecas, pessoa(), pedido("p1-4", "14:00", "15:00")), SalaOcupada);
  await cancelar(pecas, quem, id);
  await reservar(pecas, pessoa(), pedido("p1-4", "14:00", "15:00"));
});

test("a busca não oferece sala ocupada", async () => {
  const busca = { predio: "p1", lugares: 1, inicio: new Date("2027-01-04T14:30:00Z"), fim: new Date("2027-01-04T14:45:00Z") };
  assert.ok(!(await agenda.livres(busca)).some((s) => s.id === "p1-4"));
  assert.ok((await agenda.livres(busca)).some((s) => s.id === "p1-10"));
});

test("o maestro não atendeu: a reserva vale, e o vigia o chama depois", async () => {
  const surdo = { ...pecas, maestro: { ...maestro, comecar: async () => Promise.reject(new Error("fora do ar")) } };
  const { id } = await reservar(surdo, pessoa(), pedido("p2-5", "14:00", "15:00"));
  assert.ok(!comecadas.includes(id));
  assert.equal(await vigiar(pecas, 0), 1);
  assert.ok(comecadas.includes(id));
  assert.equal(await vigiar(pecas, 0), 0);
});

test("a aplicação não consegue apagar reservas nem mexer nas tabelas", async () => {
  await assert.rejects(banco.query("delete from reservas"), /permission denied/);
  await assert.rejects(banco.query("alter table reservas drop constraint sem_briga"), /must be owner/);
});
```

O primeiro teste põe duzentas pessoas atrás da mesma sala, em quatro horários que se cruzam. **Uma** consegue, e 199 recebem “a sala já está reservada”. O penúltimo fala do maestro, que é o assunto do próximo artigo. Tudo roda em um PostgreSQL de verdade, criado na hora e apagado no fim.

> [!nao] Não resolva a disputa no programa.
>
> Uma trava na memória, como “só um pedido por sala de cada vez”, funciona no seu computador, onde existe **uma cópia** do programa. No Azure Functions podem existir cem, e cada uma tem a sua memória. A regra precisa morar no lugar que todos dividem, e esse lugar é o banco.

> [!atencao] A transação serializável também resolve
>
> O PostgreSQL pode vigiar as transações e recusar as que se atrapalham, com o [nível serializável](/conceitos/niveis-de-isolamento-no-postgresql). No nosso teste, ele também não deixou passar nenhuma reserva em dobro, mas o programa precisou **recomeçar** mais de mil vezes em cada rodada. E há uma ressalva: em um ensaio à parte, com um índice GiST de sala e período no lugar da restrição, de uma a seis reservas em dobro passaram em cada rodada. **Não descobrimos o motivo**, que pode ser um erro do nosso ensaio. Se for por esse caminho, teste com os seus índices. A restrição é uma frase, vale para qualquer programa que grave ali e não depende de alguém lembrar de recomeçar.
