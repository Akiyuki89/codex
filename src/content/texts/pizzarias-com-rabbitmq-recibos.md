> [!definicao]
>
> **Recibo de publicação** (*publisher confirm*) é o RabbitMQ respondendo "guardei". **Consumidor idempotente** é o que pode receber a mesma mensagem várias vezes com o efeito de uma só.

> [!analogia] O livro da portaria
>
> O entregador só vai embora com a **assinatura** do porteiro. Se a caneta falhar, ele volta amanhã com o mesmo pacote. E o porteiro anota o número de cada um: chegou o 482 de novo? "Este já está com o morador."

```animacao
livro-da-portaria-rabbitmq
```

## As duas frestas

```text
gravei no banco → (queda) → enviei a mensagem     a mensagem nunca sai
fiz o trabalho  → (queda) → avisei que li         a mensagem chega de novo
```

A primeira se fecha com a **caixa de saída**: gravar a mensagem no banco, junto com a mudança. A segunda não se fecha. A mensagem **vai** se repetir um dia, e a saída é não se importar com isso.

## O caderno

```ts src/infra/caderno-no-sqlite.ts
import { randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import type { Caderno, Recebida } from '../aplicacao/portas.ts'

export function cadernoNoSqlite(caminho: string) {
  const db = new DatabaseSync(caminho)
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS estados (chave TEXT PRIMARY KEY, valor TEXT NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS lidas (id TEXT PRIMARY KEY, em INTEGER NOT NULL) STRICT, WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS saidas (ordem INTEGER PRIMARY KEY, id TEXT NOT NULL, conteudo TEXT NOT NULL) STRICT;
    CREATE INDEX IF NOT EXISTS lidas_antigas ON lidas (em);
  `)
  const estado = db.prepare('SELECT valor FROM estados WHERE chave = ?')
  const guardar = db.prepare('INSERT INTO estados (chave, valor) VALUES (?, ?) ON CONFLICT (chave) DO UPDATE SET valor = excluded.valor')
  const riscar = db.prepare('INSERT INTO lidas (id, em) VALUES (?, ?) ON CONFLICT DO NOTHING')
  const esquecer = db.prepare('DELETE FROM lidas WHERE em < ?')
  const anotarSaida = db.prepare('INSERT INTO saidas (id, conteudo) VALUES (?, ?)')
  const proximas = db.prepare('SELECT ordem, id, conteudo FROM saidas ORDER BY ordem LIMIT ?')
  const apagar = db.prepare('DELETE FROM saidas WHERE ordem = ?')

  function junto(fazer: () => void) {
    db.exec('BEGIN IMMEDIATE')
    try {
      fazer()
      db.exec('COMMIT')
    } catch (erro) {
      db.exec('ROLLBACK')
      throw erro
    }
  }
  let avisar = () => {}

  const caderno: Caderno = {
    ler<E>(chave: string) {
      const linha = estado.get(chave)
      return linha && (JSON.parse(linha.valor as string) as E)
    },
    anotar<E>(mensagem: string, chave: string, mudar: (atual: E | undefined) => [E, Recebida['conteudo'][]] | null) {
      junto(() => {
        if (riscar.run(mensagem, Date.now()).changes === 0) return
        const passo = mudar(caderno.ler<E>(chave))
        if (!passo) return
        guardar.run(chave, JSON.stringify(passo[0]))
        for (const conteudo of passo[1]) anotarSaida.run(randomUUID(), JSON.stringify(conteudo))
      })
      avisar()
    },
  }

  return {
    ...caderno,
    /** A caixa de saída, do ponto de vista do carteiro. */
    aoAnotar: (fazer: () => void) => void (avisar = fazer),
    pendentes: (limite: number) => proximas.all(limite).map(({ ordem, id, conteudo }) => ({ ordem: ordem as number, id: id as string, conteudo: JSON.parse(conteudo as string) as Recebida['conteudo'] })),
    enviadas: (ordens: number[]) => junto(() => ordens.forEach((ordem) => apagar.run(ordem))),
    /** Uma repetição chega em segundos ou minutos. Depois de uma semana, a lista pode esquecer. */
    limpar: () => void esquecer.run(Date.now() - 7 * 86_400_000),
    fechar: () => db.close(),
  }
}
export type CadernoNoSqlite = ReturnType<typeof cadernoNoSqlite>
```

- **`riscar`** tenta anotar o número. Se ele já existe, nenhuma linha é criada, e o resto nem começa.
- **Tudo dentro de `junto`**: se o programa cair no meio, o SQLite desfaz as três coisas.
- **`randomUUID`** dá a cada mensagem um número que nasce **gravado**. Se ela for enviada duas vezes, vai com o mesmo.
- **`limpar`** esquece números com mais de uma semana. Sem isso, a lista cresceria para sempre.

## O correio

```ts src/infra/correio.ts
import { setTimeout as esperar } from 'node:timers/promises'
import amqp, { type ConfirmChannel, type ConsumeMessage } from 'amqplib'
import type { Recebida } from '../aplicacao/portas.ts'
import type { CadernoNoSqlite } from './caderno-no-sqlite.ts'
import { declarar, enderecar, type Prazos } from './topologia.ts'

type Ouvinte = { fila: string; juntas: number; atender(mensagem: Recebida): Promise<void> }
type Opcoes = { url: string; nome: string; caderno: CadernoNoSqlite; ouvintes: Ouvinte[]; prazos: Prazos; loja?: string }

export async function ligarCorreio({ url, nome, caderno, ouvintes, prazos, loja }: Opcoes) {
  let ligacao: amqp.ChannelModel | undefined // some durante uma queda
  let saida: ConfirmChannel | undefined
  let desligando = false
  const paradas = new Map<string, () => Promise<unknown>>()
  const naMao = new Set<Promise<void>>()
  const semDestino = new Set<string>() // devolvidas por não haver fila

  async function abrirSaida(modelo: amqp.ChannelModel) {
    const canal = await modelo.createConfirmChannel()
    canal.on('error', (erro) => console.error(`${nome}, saída:`, erro.message))
    canal.on('return', ({ properties, fields }) => {
      semDestino.add(properties.messageId)
      console.error('Sem destino:', fields.routingKey)
    })
    return canal
  }

  /** Envia o que está na caixa de saída e só apaga depois do recibo do RabbitMQ. */
  async function enviar() {
    if (!ligacao) return
    const canal = (saida ??= await abrirSaida(ligacao))
    semDestino.clear()
    try {
      for (let lote = caderno.pendentes(200); lote.length && !semDestino.size; lote = caderno.pendentes(200)) {
        for (const { id, conteudo } of lote) {
          const carta = enderecar(conteudo)
          canal.publish('pizzaria', carta.rota, Buffer.from(JSON.stringify(carta.conteudo)), { persistent: true, mandatory: true, messageId: id })
        }
        const demorou = esperar(10_000, undefined, { ref: false }).then(() => Promise.reject(new Error('o recibo não veio')))
        await Promise.race([canal.waitForConfirms(), demorou])
        caderno.enviadas(lote.filter(({ id }) => !semDestino.has(id)).map(({ ordem }) => ordem))
      }
    } catch (erro) {
      saida = undefined // canal em dúvida se joga fora; as mensagens continuam no caderno
      canal.close().catch(() => {})
      throw erro
    }
  }
  // Um carteiro por vez. O que for anotado durante a viagem sai na próxima volta.
  let enviando: Promise<void> | undefined
  const carteiro = () => (enviando ??= enviar().catch((erro) => console.error(`${nome}, envio:`, erro.message)).finally(() => (enviando = undefined)))
  caderno.aoAnotar(carteiro)
  const ronda = setInterval(carteiro, 1_000)

  async function ouvir(modelo: amqp.ChannelModel, ouvinte: Ouvinte) {
    const { fila, juntas, atender } = ouvinte
    const canal = await modelo.createChannel()
    let aberto = true
    canal.on('error', (erro) => console.error(`${fila}, canal:`, erro.message))
    canal.on('close', async () => {
      aberto = false
      await esperar(1_000) // caiu só o canal? ouve de novo. Caiu a conexão? O setup cuida disso.
      if (!desligando && ligacao === modelo) ouvir(modelo, ouvinte).catch((erro) => console.error(`${fila}:`, erro.message))
    })
    await canal.prefetch(juntas)

    async function tratar(msg: ConsumeMessage) {
      try {
        const conteudo = JSON.parse(msg.content.toString())
        await atender({ id: msg.properties.messageId ?? '', conteudo })
        if (aberto) canal.ack(msg)
      } catch (erro) {
        console.error(`${fila}:`, (erro as Error).message)
        // Texto quebrado não melhora com o tempo: vai direto para as mortas. O resto volta e espera.
        if (aberto) canal.reject(msg, !(erro instanceof SyntaxError))
      }
    }
    const { consumerTag } = await canal.consume(fila, (msg) => {
      if (!msg) return void canal.close().catch(() => {}) // o RabbitMQ cancelou a leitura: recomeça
      const tarefa = tratar(msg).finally(() => naMao.delete(tarefa))
      naMao.add(tarefa)
    })
    paradas.set(fila, () => canal.cancel(consumerTag))
  }

  const conexao = await amqp.connect(url, {
    clientProperties: { connection_name: nome },
    recovery: {
      // Roda a cada conexão: a primeira e as que vierem depois de uma queda.
      async setup(modelo: amqp.ChannelModel) {
        const canal = await modelo.createChannel()
        canal.on('error', (erro) => console.error(`${nome}, filas:`, erro.message))
        await declarar(canal, prazos, loja)
        await canal.close()
        ligacao = modelo
        for (const ouvinte of ouvintes) await ouvir(modelo, ouvinte)
      },
    },
  })
  conexao.on('error', (erro) => console.error(`${nome}, conexão:`, erro.message))
  conexao.on('disconnect', () => (ligacao = saida = undefined))

  return {
    /** Para de receber, termina o que está na mão, envia o que falta e só então desliga. */
    async desligar() {
      desligando = true
      clearInterval(ronda)
      await Promise.allSettled([...paradas.values()].map((parar) => parar()))
      await Promise.all(naMao)
      await enviando
      await carteiro()
      await conexao.close()
    },
  }
}
```

### Na ida

- **`waitForConfirms`** espera o recibo do lote inteiro. Esperar um por um seria [umas trinta vezes mais lento](/conceitos/pizzarias-com-rabbitmq-desempenho).
- **`mandatory`** pede de volta a mensagem que não encontrou fila. Sem isso, o RabbitMQ dá o recibo e **joga fora**. As devolvidas ficam no caderno, e a cada segundo o carteiro tenta outra vez.
- **O prazo de 10 segundos** existe porque um recibo pode não vir nunca. O canal suspeito é descartado, e o próximo começa limpo.

### Na volta

- **`ack` só depois de anotar.** Se o programa cair antes, a mensagem volta.
- **`reject` com devolução** manda para a espera, contando a falha. JSON quebrado vai direto para as mortas.
- **`prefetch`** é quantas mensagens ficam na mão sem confirmação.

### Quando cai

A opção `recovery` refaz a conexão e roda o `setup` de novo. Ela não cuida de um canal que cai **sozinho**, com a conexão de pé. Para isso, cada leitura se refaz no evento `close`. O `null` no lugar da mensagem é o RabbitMQ avisando que cancelou a leitura. Quem ignora esse aviso fica ligado, com cara de saudável, sem receber mais nada.

> [!nao] Confiar em "exatamente uma vez"
>
> Nenhum correio entrega exatamente uma vez entre dois programas que podem cair. O que existe é entregar **pelo menos uma** e reconhecer as repetidas. Se um serviço externo não aceita chave de repetição, essa fresta fica aberta, e é melhor saber dela.

> [!atencao] O risco não protege o banco externo
>
> O caderno evita repetir o que é **nosso**. A chamada ao banco acontece antes da anotação, e uma queda ali repete a cobrança. Quem impede o débito em dobro é a chave enviada ao banco, que é o número do pedido.
