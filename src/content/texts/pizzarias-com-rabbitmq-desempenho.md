> [!definicao]
>
> O **prefetch** é quantas mensagens o RabbitMQ entrega a um consumidor antes de receber as confirmações. É o número mais importante de um consumidor, e não existe um valor bom para tudo.

> [!analogia] A bandeja do garçom
>
> Levar **um copo por viagem** cansa as pernas e não rende. Levar quarenta de uma vez rende, até o garçom parar para conversar: os quarenta esperam com ele, enquanto o colega volta de mãos vazias. O tamanho da bandeja depende da distância e da conversa.

```animacao
bandeja-do-garcom-rabbitmq
```

## O programa de medição

```ts carga/carga.ts
import { performance } from 'node:perf_hooks'
import { setTimeout as esperar } from 'node:timers/promises'
import amqp from 'amqplib'
import { ate, criarRede, url } from '../testes/base.ts'

const FILA = 'medida'
const conexao = await amqp.connect(url)
const canal = await conexao.createConfirmChannel()
const corpo = Buffer.from(JSON.stringify({ tipo: 'loja.assar', pedido: 'p-123456', loja: 'centro' }))
const recriar = async () => {
  await canal.deleteQueue(FILA)
  await canal.assertQueue(FILA, { durable: true, arguments: { 'x-queue-type': 'quorum' } })
}
const encher = async (quantas: number, lote = quantas) => {
  for (let i = 0; i < quantas; i++) {
    canal.sendToQueue(FILA, corpo, { persistent: true })
    if ((i + 1) % lote === 0) await canal.waitForConfirms()
  }
  await canal.waitForConfirms()
}
const porSegundo = (quantas: number, inicio: number) => Math.round((quantas * 1_000) / (performance.now() - inicio))

// 1. Publicar com recibo: um por um, ou em lotes?
const publicar: Record<string, unknown> = {}
for (const [nome, quantas, lote] of [['um recibo por mensagem', 1_000, 1], ['um recibo a cada 200 (o projeto)', 10_000, 200]] as const) {
  await recriar()
  const inicio = performance.now()
  await encher(quantas, lote)
  publicar[nome] = { 'mensagens por segundo': porSegundo(quantas, inicio) }
}
console.table(publicar)

/** Um cozinheiro: pega até `juntas` da fila e faz uma por vez, cada uma em `ms`. */
async function cozinheiro(juntas: number, ms: number, aoFazer: () => void) {
  const meu = await conexao.createChannel()
  await meu.prefetch(juntas) // zero quer dizer sem limite
  let vez = Promise.resolve()
  await meu.consume(FILA, (msg) => {
    vez = vez.then(async () => {
      if (ms) await esperar(ms)
      meu.ack(msg!)
      aoFazer()
    })
  })
  return meu
}
async function cozinhar(quantas: number, juntas: number, tempos: number[]) {
  await recriar()
  await encher(quantas)
  let feitas = 0
  const inicio = performance.now()
  const canais = await Promise.all(tempos.map((ms) => cozinheiro(juntas, ms, () => feitas++)))
  while (feitas < quantas) await esperar(2)
  const total = performance.now() - inicio
  for (const c of canais) await c.close()
  return { total, taxa: Math.round((quantas * 1_000) / total) }
}

// 2. Quantas mensagens cada cozinheiro segura na mão?
const maos: Record<string, unknown> = {}
for (const juntas of [0, 200, 50, 10, 1]) {
  const leves = await cozinhar(10_000, juntas, [0, 0])
  const desiguais = await cozinhar(300, juntas, [50, 5])
  maos[juntas || 'sem limite'] = { 'tarefa instantânea (por s)': leves.taxa, 'um lento e um rápido (s)': Number((desiguais.total / 1_000).toFixed(1)) }
}
console.table(maos)

// 3. O consumidor cai com cem mensagens feitas. Quantas somem?
async function cair(noAck: boolean) {
  await recriar()
  await encher(1_000)
  const outra = await amqp.connect(url)
  const meu = await outra.createChannel()
  if (!noAck) await meu.prefetch(50)
  let feitas = 0
  await new Promise<void>((caiu) => {
    let vez = Promise.resolve()
    void meu.consume(FILA, (msg) => {
      vez = vez.then(async () => {
        if (feitas === 100) return caiu()
        await esperar(1)
        if (!noAck) meu.ack(msg!)
        feitas++
      })
    }, { noAck })
  })
  await outra.close()
  await esperar(300)
  const { messageCount } = await canal.checkQueue(FILA)
  const conta = 1_000 - feitas - messageCount
  return { 'feitas': feitas, 'ainda na fila': messageCount, 'sumiram': Math.max(conta, 0), 'serão refeitas': Math.max(-conta, 0) }
}
console.table({ 'sem confirmar a leitura': await cair(true), 'confirmando depois de fazer': await cair(false) })
await canal.deleteQueue(FILA)
await conexao.close()

// 4. A rede inteira: do pedido à pizza pronta, com forno instantâneo.
let limpar = async () => {}
const rede = await criarRede((fazer) => (limpar = fazer))
const pecas = await Promise.all([rede.caixa(), rede.loja('centro', { vagas: 10_000, fornos: 50, assarMs: 0 })])
const inicio = performance.now()
for (let i = 0; i < 1_000; i++) rede.pedir(`p${i}`)
await ate(() => rede.central.ver('p999')?.situacao === 'pronto' && Array.from({ length: 1_000 }, (_, i) => rede.central.ver(`p${i}`)!.situacao).every((s) => s === 'pronto'), 60_000)
console.log('Mil pedidos completos:', porSegundo(1_000, inicio), 'por segundo')
await rede.desligar(...pecas)
await limpar()
```

```bash
npm run carga
```

Os números são da última de quatro rodadas, com RabbitMQ 4.3.5 num contêiner de 1 GB e Node.js 26, no mesmo computador de 16 processadores lógicos. Aqui o RabbitMQ é **um só**.

## Enviar com recibo

```text
┌──────────────────────────────────┬───────────────────────┐
│ (index)                          │ mensagens por segundo │
├──────────────────────────────────┼───────────────────────┤
│ um recibo por mensagem           │ 813                   │
│ um recibo a cada 200 (o projeto) │ 23919                 │
└──────────────────────────────────┴───────────────────────┘
```

O recibo exige gravar em disco e responder. Um por um, o programa passa quase todo o tempo **esperando**. Em lote, uma espera serve para 200. As outras rodadas deram perto de mil e de 40 mil: os números balançam, e a distância continua enorme.

## Quantas na mão?

São dois testes. No primeiro, dois cozinheiros fazem dez mil tarefas instantâneas. No segundo, há 300 tarefas, um cozinheiro leva 50 ms em cada uma, e o outro, 5 ms.

```text
┌────────────┬────────────────────────────┬──────────────────────────┐
│ (index)    │ tarefa instantânea (por s) │ um lento e um rápido (s) │
├────────────┼────────────────────────────┼──────────────────────────┤
│ 1          │ 1220                       │ 1.7                      │
│ 10         │ 10296                      │ 1.8                      │
│ 50         │ 42024                      │ 3.4                      │
│ 200        │ 106003                     │ 10                       │
│ sem limite │ 147641                     │ 15                       │
└────────────┴────────────────────────────┴──────────────────────────┘
```

As colunas puxam para lados opostos.

- **Tarefa instantânea**: com uma por vez, o tempo vai todo na viagem até o RabbitMQ. Segurar 200 rendeu 87 vezes mais.
- **Um lento e um rápido**: sem limite, o lento chegou primeiro e **levou as 300**. O rápido ficou olhando por 15 segundos. Com 10 na mão, terminaram em 1,8.

Daí saem os nossos valores:

| Fila | Prefetch | Por quê |
| --- | --- | --- |
| `central` e balcão | 50 | Só uma gravação rápida, e um leitor por fila |
| `caixa` | 20 | Espera o banco, e as vinte esperam juntas |
| Forno | 2 | Dois fornos |

## Cair com a mão cheia

```text
┌─────────────────────────────┬────────┬───────────────┬─────────┬────────────────┐
│ (index)                     │ feitas │ ainda na fila │ sumiram │ serão refeitas │
├─────────────────────────────┼────────┼───────────────┼─────────┼────────────────┤
│ sem confirmar a leitura     │ 100    │ 0             │ 900     │ 0              │
│ confirmando depois de fazer │ 100    │ 901           │ 0       │ 1              │
└─────────────────────────────┴────────┴───────────────┴─────────┴────────────────┘
```

Com `noAck`, o RabbitMQ considera entregue no momento em que envia. As mil já estavam na memória do programa, e 900 foram embora com ele.

Na segunda linha, repare no **901**. A centésima tarefa foi feita, e a confirmação dela não chegou a valer. Ela será entregue de novo. É a repetição que o caderno existe para reconhecer, flagrada em uma medição.

## A rede inteira

```text
Mil pedidos completos: 1188 por segundo
```

São mil pedidos com loja de vagas de sobra e forno instantâneo. Cada um passa por sete ou mais mensagens e várias gravações em disco, em três cadernos. Uma rede de pizzarias não chega perto disso. O número serve para saber que o **sistema** não será o gargalo: serão os fornos.

> [!nao] Copiar o prefetch de um tutorial
>
> O valor de lá foi escolhido para a tarefa de lá. Faça a conta: quanto dura a sua tarefa, e quantas cabem ao mesmo tempo? Tarefa de segundos pede um número pequeno. Tarefa de microssegundos pede dezenas ou centenas.

> [!atencao] O que não medimos
>
> O desempenho com os três servidores, que é menor, porque cada mensagem é copiada antes do recibo. E a rede aqui é a do próprio computador. Com 1 ms de distância, o recibo um por um fica ainda pior.
