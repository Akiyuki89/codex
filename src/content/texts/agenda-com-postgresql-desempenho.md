> [!definicao]
>
> Medir bem um banco pede **volume parecido com o real** e mais de um rival. Comparar só com a pior versão faz qualquer ideia parecer genial.

> [!analogia] Três caminhos para o trabalho
>
> Ir a pé leva duas horas, de ônibus 20 minutos e de metrô 19. Quem compara o metrô só com a caminhada anuncia um milagre. Quem mede **os três** descobre que o metrô vale por outro motivo: ele não para na greve.

```animacao
tres-caminhos-postgresql
```

## O programa de medição

```ts carga/carga.ts
import { performance } from 'node:perf_hooks'
import { setTimeout as esperar } from 'node:timers/promises'
import type { PoolClient } from 'pg'
import { enviarLembretes } from '../src/aplicacao/recepcao.ts'
import { agendaNoPostgres } from '../src/infra/agenda-no-postgres.ts'
import { abrirBanco, naClinica, type Banco } from '../src/infra/banco.ts'
import { filaNoPostgres } from '../src/infra/fila-no-postgres.ts'

const url = new URL(process.env.DONO_URL ?? 'postgres://postgres:dono@127.0.0.1:5432/agenda_carga')
const como = (usuario: string, senha: string) => Object.assign(new URL(url), { username: usuario, password: senha }).href
const dono = abrirBanco(url.href, 60)
const app = abrirBanco(como('agenda_app', process.env.SENHA_APP ?? 'app'), 60)
const daFila = abrirBanco(como('agenda_lembretes', process.env.SENHA_LEMBRETES ?? 'lembretes'))
const FUSO = "AT TIME ZONE 'America/Sao_Paulo'"

async function cronometrar(fazer: () => Promise<unknown>, vezes = 15) {
  const tempos: number[] = []
  for (let i = 0; i < vezes; i++) {
    const inicio = performance.now()
    await fazer()
    tempos.push(performance.now() - inicio)
  }
  return Number(tempos.sort((a, b) => a - b)[vezes >> 1].toFixed(1)) // a do meio
}

const { dia, mes, proximo } = (
  await dono.query(`SELECT date_trunc('week', current_date + 7)::date::text AS dia, (date_trunc('month', current_date) - interval '3 months')::date::text AS mes,
                           (date_trunc('month', current_date) - interval '2 months')::date::text AS proximo`)
).rows[0]

/** As mesmas três perguntas, em três desenhos de tabela. */
const perguntas = (tabela: string, noDia: string, noMes: string, quando: string) => ({
  'agenda do dia': [`SELECT * FROM ${tabela} WHERE clinica_id = 7 AND ${noDia} ORDER BY ${quando}`, [dia]],
  'histórico do paciente': [`SELECT * FROM ${tabela} WHERE paciente_id = 46 ORDER BY ${quando} DESC LIMIT 20`, []],
  'consultas do mês': [`SELECT clinica_id, situacao, count(*) FROM ${tabela} WHERE ${noMes} GROUP BY 1, 2`, [mes, proximo]],
}) as Record<string, [string, unknown[]]>

const noInicio = `inicio >= $1::date::timestamp ${FUSO} AND inicio < ($1::date + 1)::timestamp ${FUSO}`
const noPeriodo = `inicio >= $1::date::timestamp ${FUSO} AND inicio < $2::date::timestamp ${FUSO}`
const desenhos: [string, Banco, Record<string, [string, unknown[]]>][] = [
  ['ingênua', dono, perguntas('consultas_ingenua', `(inicio ${FUSO})::date = $1`, noPeriodo, 'inicio')],
  ['com índices', dono, perguntas('consultas_indexada', noInicio, noPeriodo, 'inicio')],
  ['o projeto', dono, perguntas('consultas', 'dia = $1', 'dia >= $1 AND dia < $2', 'dia')],
]
const leituras: Record<string, Record<string, number>> = {}
for (const [nome, banco, lista] of desenhos)
  for (const [pergunta, [sql, valores]] of Object.entries(lista))
    (leituras[pergunta] ??= {})[`${nome} (ms)`] = await cronometrar(() => banco.query(sql, valores))

const agenda = agendaNoPostgres(app, 7)
leituras['agenda do dia, com isolamento'] = { 'o projeto (ms)': await cronometrar(() => agenda.doDia(dia)) }
const semana = { especialidade: 'ortopedia', de: dia, ate: proximoDia(dia, 6), minutos: 30 }
leituras['horários livres na semana'] = { 'o projeto (ms)': await cronometrar(() => agenda.livres(semana)) }
console.table(leituras)

function proximoDia(data: string, dias: number) {
  return new Date(Date.parse(data) + dias * 86_400_000).toISOString().slice(0, 10)
}

const HORARIOS = 5
/** Cinquenta pessoas tentam o mesmo horário. Quantas conseguem? */
async function disputar(marcar: (c: PoolClient, dia: string, de: string, ate: string) => Promise<unknown>) {
  const abracos = async () => Number((await dono.query('SELECT deadlocks FROM pg_stat_database WHERE datname = current_database()')).rows[0].deadlocks)
  const antes = await abracos()
  let marcadas = 0
  const inicio = performance.now()
  for (let i = 0; i < HORARIOS; i++) {
    const d = proximoDia(dia, i * 7)
    const respostas = await Promise.allSettled(
      Array.from({ length: 50 }, () => naClinica(dono, 7, (c) => marcar(c, d, `${d}T19:00:00-03:00`, `${d}T19:30:00-03:00`))),
    )
    marcadas += respostas.filter((r) => r.status === 'fulfilled' && r.value !== false).length
  }
  const ms = Math.round(performance.now() - inicio)
  await esperar(1_500) // o banco publica as estatísticas com um pequeno atraso
  await dono.query(`DELETE FROM consultas_indexada WHERE profissional_id = 6 AND (inicio ${FUSO})::text LIKE '%19:00:00'`)
  await dono.query(`DELETE FROM consultas WHERE profissional_id = 6 AND (lower(periodo) ${FUSO})::text LIKE '%19:00:00'`)
  return { horários: HORARIOS, 'consultas marcadas': marcadas, 'tempo (ms)': ms, 'abraços mortais': (await abracos()) - antes }
}
const inserir = (c: PoolClient, d: string, de: string, ate: string) =>
  c.query(
    `INSERT INTO consultas (id, clinica_id, profissional_id, paciente_id, dia, periodo)
     VALUES (gen_random_uuid(), 7, 6, 46, $1, tstzrange($2, $3))`, [d, de, ate])

console.table({
  'conferir e gravar': await disputar(async (c, _d, de, ate) => {
    const { rowCount } = await c.query(
      'SELECT 1 FROM consultas_indexada WHERE clinica_id = 7 AND profissional_id = 6 AND inicio < $2 AND fim > $1', [de, ate])
    if (rowCount) return false
    await c.query("INSERT INTO consultas_indexada VALUES (gen_random_uuid(), 7, 6, 46, $1, $2, 'marcada')", [de, ate])
  }),
  'só a restrição': await disputar(inserir),
  'fila por profissional e restrição': await disputar(async (c, d, de, ate) => {
    await c.query("SELECT pg_advisory_xact_lock(6, $1::date - date '2000-01-01')", [d])
    await inserir(c, d, de, ate)
  }),
})

/** Oito trabalhadores, 2.000 avisos, e cada envio leva 5 ms. */
async function esvaziar(trabalhar: () => Promise<number>) {
  await dono.query('TRUNCATE lembretes')
  await dono.query(`INSERT INTO lembretes SELECT gen_random_uuid(), '119', 'aviso', now() FROM generate_series(1, 2000)`)
  const inicio = performance.now()
  await Promise.all(Array.from({ length: 8 }, async () => { while (await trabalhar()) continue }))
  const segundos = (performance.now() - inicio) / 1000
  return { 'avisos por segundo': Math.round(2000 / segundos) }
}
const enviar = () => esperar(5)
const umPorVez = (pular: string) => () =>
  naClinica(daFila, 0, async (c) => {
    const { rows } = await c.query(`SELECT consulta_id FROM lembretes ORDER BY proxima LIMIT 1 FOR UPDATE ${pular}`)
    if (!rows[0]) return (await c.query('SELECT count(*)::int AS n FROM lembretes')).rows[0].n
    await enviar()
    await c.query('DELETE FROM lembretes WHERE consulta_id = $1', [rows[0].consulta_id])
    return 1
  })
console.table({
  'FOR UPDATE': await esvaziar(umPorVez('')),
  'com SKIP LOCKED': await esvaziar(umPorVez('SKIP LOCKED')),
  'o projeto: lotes de 20, sem segurar trava': await esvaziar(() => enviarLembretes(filaNoPostgres(daFila), { enviar })),
})

/** Jogar fora o mês mais antigo, e depois desfazer. */
const { rows: [velho] } = await dono.query(`SELECT to_char(min(dia), 'YYYY_MM') AS mes, date_trunc('month', min(dia))::date::text AS de,
  (date_trunc('month', min(dia)) + interval '1 month')::date::text AS ate FROM consultas`)
async function descartar(...comandos: string[]) {
  const c = await dono.connect()
  await c.query('SET statement_timeout = 0')
  const antes = (await c.query('SELECT pg_current_wal_insert_lsn() AS p')).rows[0].p
  await c.query('BEGIN')
  const inicio = performance.now()
  for (const sql of comandos) await c.query(sql)
  const ms = Number((performance.now() - inicio).toFixed(1))
  const { rows } = await c.query('SELECT round(pg_wal_lsn_diff(pg_current_wal_insert_lsn(), $1) / 1024)::int AS kb', [antes])
  await c.query('ROLLBACK')
  c.release()
  return { 'tempo (ms)': ms, 'diário gravado (KB)': rows[0].kb }
}
console.table({
  'DELETE do mês': await descartar(
    `DELETE FROM consultas_indexada WHERE inicio >= '${velho.de}'::timestamp ${FUSO} AND inicio < '${velho.ate}'::timestamp ${FUSO}`),
  'soltar a partição': await descartar(
    `ALTER TABLE consultas DETACH PARTITION consultas_${velho.mes}`, `DROP TABLE consultas_${velho.mes}`),
})
await Promise.all([dono.end(), app.end(), daFila.end()])
```

```bash
npm run carga
```

É uma de três rodadas parecidas, com PostgreSQL 17 num contêiner limitado a 1 GB de memória e Node.js 26, no mesmo computador de 16 processadores lógicos. Cada tempo é o do meio entre 15 repetições.

## As perguntas do dia a dia

```text
┌───────────────────────────────┬──────────────┬──────────────────┬────────────────┐
│ (index)                       │ ingênua (ms) │ com índices (ms) │ o projeto (ms) │
├───────────────────────────────┼──────────────┼──────────────────┼────────────────┤
│ agenda do dia                 │ 32.6         │ 0.7              │ 0.6            │
│ histórico do paciente         │ 28.5         │ 0.4              │ 1.3            │
│ consultas do mês              │ 34.7         │ 11.1             │ 10.2           │
│ agenda do dia, com isolamento │              │                  │ 1.6            │
│ horários livres na semana     │              │                  │ 2.3            │
└───────────────────────────────┴──────────────┴──────────────────┴────────────────┘
```

- **O índice certo** levou a agenda do dia de 33 ms para menos de 1 ms.
- **A partição não acelerou** quase nada além disso. No histórico do paciente, ela **piorou**: são 25 gavetas para abrir.
- **O isolamento custou 1 ms**, por causa das idas e voltas para abrir a transação e informar a clínica.

## A disputa

```text
┌───────────────────────────────────┬──────────┬────────────────────┬────────────┬─────────────────┐
│ (index)                           │ horários │ consultas marcadas │ tempo (ms) │ abraços mortais │
├───────────────────────────────────┼──────────┼────────────────────┼────────────┼─────────────────┤
│ conferir e gravar                 │ 5        │ 250                │ 959        │ 0               │
│ só a restrição                    │ 5        │ 5                  │ 23062      │ 16              │
│ fila por profissional e restrição │ 5        │ 5                  │ 173        │ 0               │
└───────────────────────────────────┴──────────┴────────────────────┴────────────┴─────────────────┘
```

O certo são 5 consultas marcadas. A primeira linha marcou **250**. A segunda acertou e levou 23 segundos, quase todos esperando o banco desfazer *deadlocks*. A terceira acertou em 0,2 segundo.

## A fila

```text
┌───────────────────────────────────────────┬────────────────────┐
│ (index)                                   │ avisos por segundo │
├───────────────────────────────────────────┼────────────────────┤
│ FOR UPDATE                                │ 158                │
│ com SKIP LOCKED                           │ 1063               │
│ o projeto: lotes de 20, sem segurar trava │ 7738               │
└───────────────────────────────────────────┴────────────────────┘
```

Com `FOR UPDATE` simples, os oito trabalhadores fazem fila atrás do mesmo aviso, e trabalha **um** por vez. O `SKIP LOCKED` põe os oito para trabalhar. O lote manda vinte de cada vez, sem ocupar o banco durante o envio.

## Jogar fora um mês

```text
┌───────────────────┬────────────┬─────────────────────┐
│ (index)           │ tempo (ms) │ diário gravado (KB) │
├───────────────────┼────────────┼─────────────────────┤
│ DELETE do mês     │ 24.3       │ 4380                │
│ soltar a partição │ 16.1       │ 16                  │
└───────────────────┴────────────┴─────────────────────┘
```

O tempo é parecido e engana. O `DELETE` só **marca** 86 mil linhas como mortas. O espaço continua ocupado, o `VACUUM` ainda terá de passar, e cada marca vai para o diário (*WAL*), que as réplicas precisam copiar. Soltar a partição devolve o disco na hora.

## A conta que vem junto

| Custo do nosso desenho | Quanto |
| --- | --- |
| Disco da ingênua, da indexada e da nossa | 257 MB, 364 MB e 731 MB |
| Gravar 2 milhões de linhas na indexada | cerca de 14 s, com os índices |
| Gravar 2 milhões na nossa, sorteando os dados | 106 s |

A restrição de períodos é um índice a mais, e dos pesados. Para uma clínica, que marca algumas consultas por minuto, isso não se nota. Para um sensor que grava milhares de linhas por segundo, seria a escolha errada.

> [!nao] Otimizar o que ninguém pergunta
>
> Cada índice deixa toda gravação mais lenta. Antes de criar um, ache a consulta que precisa dele. O `pg_stat_statements` lista as que mais gastam tempo no seu banco.

> [!atencao] Tudo cabia na memória
>
> Dois milhões de linhas são poucas para o PostgreSQL. A tabela inteira passou pela memória, e por isso até a versão ingênua respondeu em 33 ms. Com cem milhões, ela iria ao disco a cada pergunta, e a distância aumentaria. Gere o **seu** volume antes de decidir.
