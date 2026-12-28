> [!definicao]
>
> Uma mensagem pode ter **validade** (*TTL*). Quando vence, o RabbitMQ a tira da fila e a manda para outro endereço, chamado de **troca de mortas** (*dead letter exchange*). Com isso se faz um despertador.

> [!analogia] O timer da cozinha
>
> Você põe o bolo no forno e gira o timer para 40 minutos. Se o bolo ficar pronto antes, o timer toca **e você ignora**. Se você se distrair, ele salva o bolo. Ninguém fica olhando o relógio.

```animacao
timer-da-cozinha-rabbitmq
```

## Três tipos de espera

| Fila | Quem entra | Quanto espera | Para onde vai |
| --- | --- | --- | --- |
| `prazo.curto` e `prazo.longo` | Um despertador por etapa | 10 s ou 5 min | De volta à central, como um fato |
| A própria fila de trabalho | Quem falhou | 1 s, 2 s, 3 s, 4 s, 5 s | Tenta outra vez |
| `mortas` | Quem falhou seis vezes | Até alguém olhar | Uma pessoa decide |

## O mapa do correio

```ts src/infra/topologia.ts
import type { Channel } from 'amqplib'
import type { Conteudo } from '../dominio/mensagens.ts'

export type Prazos = { curto: number; longo: number }

const quorum = { 'x-queue-type': 'quorum' }
/** Fila de trabalho: três cópias, espera entre as tentativas e um fim para quem não tem jeito. */
const trabalho = {
  ...quorum,
  'x-delayed-retry-type': 'all',
  'x-delayed-retry-min': 1_000, // 1 s, 2 s, 3 s…
  'x-delayed-retry-max': 30_000,
  'x-delivery-limit': 5,
  'x-dead-letter-exchange': 'mortas',
}
const fila = (canal: Channel, nome: string, args: Record<string, unknown>) => canal.assertQueue(nome, { durable: true, arguments: args })

/** Pode rodar sempre que um programa liga: declarar o que já existe não muda nada. */
export async function declarar(canal: Channel, prazos: Prazos, loja?: string) {
  await canal.assertExchange('pizzaria', 'topic', { durable: true })
  await canal.assertExchange('mortas', 'fanout', { durable: true })
  await fila(canal, 'mortas', quorum)
  await canal.bindQueue('mortas', 'mortas', '')

  await fila(canal, 'central', trabalho)
  await canal.bindQueue('central', 'pizzaria', 'fato.#')
  await fila(canal, 'caixa', trabalho)
  await canal.bindQueue('caixa', 'pizzaria', 'ordem.caixa.*')

  // Salas de espera: ninguém consome. Vencido o tempo, a mensagem cai de volta como um fato.
  for (const [nome, ms] of Object.entries(prazos)) {
    await fila(canal, `prazo.${nome}`, { ...quorum, 'x-message-ttl': ms, 'x-dead-letter-exchange': 'pizzaria', 'x-dead-letter-routing-key': 'fato.prazo.venceu' })
    await canal.bindQueue(`prazo.${nome}`, 'pizzaria', `prazo.${nome}`)
  }
  if (loja) {
    await fila(canal, `loja.${loja}.balcao`, trabalho)
    for (const verbo of ['reservar', 'liberar']) await canal.bindQueue(`loja.${loja}.balcao`, 'pizzaria', `ordem.loja.${loja}.${verbo}`)
    await fila(canal, `loja.${loja}.forno`, trabalho)
    await canal.bindQueue(`loja.${loja}.forno`, 'pizzaria', `ordem.loja.${loja}.assar`)
  }
}

/** O endereço de cada mensagem. Só este arquivo sabe como as filas se chamam. */
export function enderecar(c: Conteudo): { rota: string; conteudo: Conteudo } {
  switch (c.tipo) {
    case 'prazo.contar': // uma carta para o futuro: já vai escrita como o fato que será
      return { rota: `prazo.${c.prazo}`, conteudo: { tipo: 'prazo.venceu', pedido: c.pedido, etapa: c.etapa } }
    case 'loja.reservar':
    case 'loja.liberar':
    case 'loja.assar':
      return { rota: `ordem.loja.${c.loja}.${c.tipo.slice(5)}`, conteudo: c }
    case 'caixa.cobrar':
    case 'caixa.estornar':
      return { rota: `ordem.${c.tipo}`, conteudo: c }
    default:
      return { rota: `fato.${c.tipo}`, conteudo: c }
  }
}
```

### O que olhar

- **As rotas se leem.** `ordem.loja.centro.reservar` cai na fila do balcão do centro. A central assina `fato.#`, isto é, qualquer fato.
- **`enderecar`** transforma a ordem "conte o prazo" na carta que chegará no futuro: "o prazo venceu". Ela só fica parada até lá.
- **Dois prazos, duas filas.** Numa fila com validades misturadas, a de cinco minutos na frente seguraria as de dez segundos.
- **`x-delayed-retry`** é a espera das filas quorum, do RabbitMQ 4.3. Antes dela, era preciso montar uma fila extra para cada degrau.
- **Balcão e forno são filas separadas.** Com uma só, a pizza que assa por três minutos seguraria o "tem vaga?" dos outros pedidos.

O despertador nunca é cancelado. Se o pedido andou, ele toca, a saga compara a etapa e devolve `null`. É mais simples do que caçar uma mensagem dentro da fila.

## Quando o banco cai

```ts src/infra/banco-http.ts
import type { Banco } from '../aplicacao/portas.ts'

export function bancoHttp(base: string): Banco {
  async function pedir(caminho: string, chave: string, corpo = {}) {
    const res = await fetch(base + caminho, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'idempotency-key': chave },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(5_000),
    })
    await res.body?.cancel()
    if (!res.ok && res.status !== 402) throw new Error(`O banco respondeu ${res.status}`)
    return res.status
  }
  return {
    cobrar: async (chave, centavos) => ({ aprovado: (await pedir('/cobrancas', chave, { centavos })) !== 402 }),
    estornar: async (chave) => void (await pedir('/estornos', chave)),
  }
}
```

Uma recusa (**402**) é resposta, e a saga cuida dela. Qualquer outro erro lança uma exceção, e a mensagem volta para a espera.

Com a rede no ar, desligamos o banco e fizemos um pedido. O registro do caixa:

```text
09:00:12 caixa: fetch failed
09:00:17 caixa: fetch failed
09:00:23 caixa: fetch failed
09:00:30 caixa: fetch failed
09:00:38 caixa: fetch failed
09:00:47 caixa: fetch failed
```

São seis tentativas. O intervalo cresce um segundo a cada vez, somado aos quatro que a própria falha levava para aparecer. Na sexta, a mensagem foi para as mortas.

## Trazer de volta

```ts src/ressuscitar.ts
import amqp from 'amqplib'
import { pedir } from './ajustes.ts'

// Mostra as mensagens mortas. Com "voltar", devolve cada uma à fila de onde ela saiu.
const voltar = process.argv[2] === 'voltar'
const conexao = await amqp.connect(pedir('RABBIT_URL'))
const canal = await conexao.createConfirmChannel()
const { messageCount } = await canal.checkQueue('mortas')
for (let i = 0; i < messageCount; i++) {
  const msg = await canal.get('mortas')
  if (!msg) break
  const fila = String(msg.properties.headers?.['x-first-death-queue'])
  console.log(fila, msg.properties.messageId, msg.content.toString())
  if (!voltar) continue // sem confirmar, ela volta para as mortas quando a conexão fechar
  canal.sendToQueue(fila, msg.content, { persistent: true, messageId: msg.properties.messageId })
  await canal.waitForConfirms()
  canal.ack(msg)
}
await canal.close()
await conexao.close()
```

O RabbitMQ anota, na própria mensagem, de qual fila ela veio. Primeiro olhe, depois devolva:

```bash
docker compose exec central node src/ressuscitar.ts
docker compose exec central node src/ressuscitar.ts voltar
```

```text
caixa dbe26e49-fbe9-47a3-8abd-9332b3c30905 {"tipo":"caixa.cobrar","pedido":"m2","centavos":5000}
```

Com o banco de volta, o pedido `m2` foi cobrado, assado e terminou pronto. Ele vai com o **mesmo número**, então devolver duas vezes não cobra duas vezes.

> [!nao] Devolver na hora
>
> `reject` com devolução imediata, sem espera, faz a mensagem voltar no mesmo instante. O programa falha milhares de vezes por segundo, ocupa a máquina e enche o registro. Toda nova tentativa precisa de um intervalo.

> [!atencao] Morta e com prazo correndo
>
> Enquanto a cobrança está nas mortas, o prazo longo do pedido continua. Depois de cinco minutos, a saga desiste e pede o estorno. Se alguém devolver a cobrança só no dia seguinte, o caixa vê a conta encerrada e não cobra. O pedido fica cancelado, e o cliente precisa pedir outra vez.
