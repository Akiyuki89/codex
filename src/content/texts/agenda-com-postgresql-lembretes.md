> [!definicao]
>
> Uma **fila no banco** é uma tabela de tarefas. O `FOR UPDATE SKIP LOCKED` deixa vários trabalhadores pegarem tarefas ao mesmo tempo, cada um **pulando** as que já estão na mão de outro.

> [!analogia] O buffet de casamento
>
> A fila anda porque ninguém fica parado atrás de quem está se servindo do arroz. Você **pula para o prato livre** e volta depois. Sem essa licença, cem convidados esperam uma pessoa escolher a azeitona.

```animacao
buffet-de-casamento-postgresql
```

## Duas gravações, um destino

Marcar a consulta e avisar o serviço de mensagens são coisas diferentes. Se o programa cair entre uma e outra, a consulta existe e o aviso não.

Por isso `marcar` grava as **duas linhas na mesma transação**: a consulta e o lembrete. Ou ficam as duas, ou nenhuma. Outro programa, sem pressa, lê os lembretes e envia. Esse desenho se chama *outbox*, a caixa de saída.

## Pegar sem atropelar

```ts src/infra/fila-no-postgres.ts
import type { Aviso, FilaDeLembretes } from '../aplicacao/portas.ts'
import type { Banco } from './banco.ts'

export const filaNoPostgres = (banco: Banco, prazo = 60): FilaDeLembretes => ({
  async pegar(quantos) {
    // Pegar é empurrar para daqui a um minuto. Se o trabalhador cair, o aviso reaparece sozinho.
    const { rows } = await banco.query<Aviso>(
      `UPDATE lembretes SET tentativas = tentativas + 1, proxima = now() + make_interval(secs => $2)
       WHERE consulta_id = ANY (ARRAY(
         SELECT consulta_id FROM lembretes
         WHERE proxima <= now() AND tentativas < 5
         ORDER BY proxima
         LIMIT $1
         FOR UPDATE SKIP LOCKED
       ))
       RETURNING consulta_id AS consulta, telefone, texto, tentativas`,
      [quantos, prazo],
    )
    return rows
  },
  async concluir(consulta) {
    await banco.query('DELETE FROM lembretes WHERE consulta_id = $1', [consulta])
  },
  async adiar(consulta, segundos) {
    await banco.query('UPDATE lembretes SET proxima = now() + make_interval(secs => $2) WHERE consulta_id = $1', [consulta, segundos])
  },
})
```

Leia o `pegar` de dentro para fora:

**Um trabalhador pega 20 avisos**

```fluxo
Procura avisos vencidos, do mais antigo ao mais novo
Pula os que outro trabalhador está pegando agora
Trava até 20
Empurra a hora deles para daqui a um minuto
Termina a transação e solta as travas
```

O quarto passo é o truque. O aviso não muda de situação nem sai da tabela: ele só fica **invisível por um minuto**. Deu certo, é apagado. O trabalhador caiu, o minuto passa e outro o encontra.

## O caminho de um aviso que falha

| Tentativa | Se falhar, espera |
| --- | --- |
| 1ª | 1 minuto |
| 2ª | 2 minutos |
| 3ª | 4 minutos |
| 4ª | 8 minutos |
| 5ª | Fica parado na tabela, para uma pessoa olhar |

O índice `lembretes_a_enviar` guarda só os que ainda têm tentativa. Os parados não atrasam ninguém.

## Enviar

```ts src/infra/mensageiro-http.ts
import type { Mensageiro } from '../aplicacao/portas.ts'

export const mensageiroPorHttp = (url: string): Mensageiro => ({
  async enviar(chave, telefone, texto) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': chave },
      body: JSON.stringify({ telefone, texto }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) throw new Error(`O serviço de mensagens respondeu ${res.status}`)
  },
})
```

A `idempotency-key` é o número da consulta. Se o trabalhador enviar e cair antes de apagar, o próximo envia de novo com a mesma chave, e o serviço de mensagens reconhece a repetição.

O limite de 10 segundos é menor que o minuto de invisibilidade. Se fosse maior, o aviso reapareceria com o primeiro envio ainda no ar.

## O programa

```ts src/trabalhador.ts
import { mensageiroPorHttp } from './infra/mensageiro-http.ts'
import { montarTrabalhador } from './montar.ts'

const { LEMBRETES_URL, MENSAGENS_URL } = process.env
if (!LEMBRETES_URL || !MENSAGENS_URL) throw new Error('Defina LEMBRETES_URL e MENSAGENS_URL')

const parar = new AbortController()
for (const sinal of ['SIGTERM', 'SIGINT'] as const) process.once(sinal, () => parar.abort())

console.log('Trabalhador de lembretes a postos')
await montarTrabalhador(LEMBRETES_URL, mensageiroPorHttp(MENSAGENS_URL)).atender(parar.signal)
console.log('Trabalhador encerrado')
```

Quando não há nada, ele dorme um segundo. O sinal de desligar interrompe até esse sono, e o que estava em andamento termina antes de sair.

## A prova

```ts testes/lembretes.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { enviarLembretes } from '../src/aplicacao/recepcao.ts'
import { filaNoPostgres } from '../src/infra/fila-no-postgres.ts'
import { daFila, dono } from './base.ts'

const encher = (quantos: number) =>
  dono.query(`INSERT INTO lembretes SELECT gen_random_uuid(), '119', 'aviso ' || n, now() FROM generate_series(1, $1) n`, [quantos])

test('oito trabalhadores mandam 400 avisos sem repetir nenhum', async () => {
  await encher(400)
  const enviados: string[] = []
  const mensageiro = { enviar: async (chave: string) => void enviados.push(chave) }
  const trabalhar = async () => {
    while (await enviarLembretes(filaNoPostgres(daFila), mensageiro)) continue
  }
  await Promise.all(Array.from({ length: 8 }, trabalhar))
  assert.equal(enviados.length, 400)
  assert.equal(new Set(enviados).size, 400)
})

test('o trabalhador cai com o aviso na mão, e o aviso reaparece', async () => {
  await encher(1)
  const fila = filaNoPostgres(daFila, 0.2)
  assert.equal((await fila.pegar(10)).length, 1) // pegou e "morreu": nunca chamou concluir
  assert.equal((await fila.pegar(10)).length, 0)
  await esperar(250)
  assert.equal((await fila.pegar(10))[0].tentativas, 2)
})

test('serviço fora do ar: o aviso espera um minuto e não se perde', async () => {
  await encher(1)
  const foraDoAr = { enviar: () => Promise.reject(new Error('503')) }
  assert.equal(await enviarLembretes(filaNoPostgres(daFila), foraDoAr), 1)
  const { rows } = await dono.query('SELECT tentativas, round(extract(epoch FROM proxima - now()))::int AS falta FROM lembretes')
  assert.equal(rows[0].tentativas, 1)
  assert.ok(rows[0].falta >= 58 && rows[0].falta <= 60)
})
```

Para ver a recuperação ao vivo, este serviço de mensagens de mentira recusa a primeira tentativa de cada aviso:

```ts testes/vizinhos.ts
import { createServer } from 'node:http'

// Faz de conta que é o serviço de mensagens. A primeira tentativa de cada aviso falha.
const vistos = new Set<string>()
createServer(async (req, res) => {
  const chave = String(req.headers['idempotency-key'])
  let corpo = ''
  for await (const pedaco of req) corpo += pedaco
  const primeira = !vistos.has(chave)
  vistos.add(chave)
  console.log(primeira ? 'fora do ar, tente depois' : `enviado: ${corpo}`)
  res.writeHead(primeira ? 503 : 200).end()
}).listen(4000)
```

> [!nao] Enviar com a transação aberta
>
> Muitos exemplos fazem `BEGIN`, pegam a tarefa, chamam o serviço e só depois dão `COMMIT`. Enquanto o serviço pensa, uma conexão do banco fica presa e o `VACUUM` não consegue limpar o que ficou velho. Dez envios lentos ocupam dez conexões sem fazer nada.

> [!atencao] Quando sair do banco
>
> Uma fila na própria base atende muito bem milhares de tarefas por segundo e tem uma vantagem que nenhuma outra tem: a mesma transação dos dados. Se você precisa entregar a mesma mensagem a vários sistemas ou guardar meses de histórico, olhe para o [RabbitMQ](/tecnologias/rabbitmq) ou o Kafka.
