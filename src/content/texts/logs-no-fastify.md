> [!definicao]
>
> Um **log** é um registro do que aconteceu no servidor. O Fastify usa o **Pino**, um *logger* que escreve cada acontecimento em **uma linha de JSON**: a hora, o nível, a frase e os dados.

> [!analogia] O diário de bordo
>
> No navio, o oficial anota: “14h20, vento forte, reduzimos a velocidade”. Ninguém lê aquilo num dia calmo. Mas, quando algo dá errado, é a **primeira** coisa que se abre. Uma boa anotação tem hora, fato e números. “Tudo meio estranho hoje” não ajuda ninguém.

```animacao
diario-de-bordo-fastify
```

## Ligar

```ts servidor.ts
import Fastify from 'fastify'

const app = Fastify({ logger: true })

app.get<{ Params: { id: string } }>('/produtos/:id', async (request) => {
  request.log.info({ produto: request.params.id }, 'consultou um produto')
  return { nome: 'Sonho' }
})

await app.listen({ port: 3000 })
```

```bash
curl http://localhost:3000/produtos/7
```

Um pedido gera três linhas. A do começo, a sua e a do fim:

```json
{"level":30,"time":1798408254149,"pid":390914,"hostname":"padaria","reqId":"req-1","req":{"method":"GET","url":"/produtos/7","host":"localhost:3000","remoteAddress":"127.0.0.1","remotePort":48306},"msg":"incoming request"}
{"level":30,"time":1798408254150,"pid":390914,"hostname":"padaria","reqId":"req-1","produto":"7","msg":"consultou um produto"}
{"level":30,"time":1798408254152,"pid":390914,"hostname":"padaria","reqId":"req-1","res":{"statusCode":200},"responseTime":2.4806600000000003,"msg":"request completed"}
```

As do começo e do fim são do Fastify. Todas têm **`reqId`**, o número do pedido. Com cem pessoas ao mesmo tempo, as linhas se misturam, e é ele que junta as que são da mesma visita.

| Campo | Guarda |
| --- | --- |
| `level` | A gravidade, em número |
| `time` | A hora, em milissegundos |
| `reqId` | O número do pedido |
| `msg` | A frase |
| `responseTime` | Quantos milissegundos levou |

## request.log ou app.log

- **`request.log`** dentro de rotas e hooks. Já vem com o `reqId`.
- **`app.log`** fora de um pedido: na partida, numa tarefa agendada.

> [!nao] console.log em produção
>
> Ele não tem nível, nem hora, nem número do pedido, e ninguém consegue filtrar. Serve para uma espiada rápida, e deve sair antes do *commit*.

## Primeiro os dados, depois a frase

```ts
request.log.info({ cliente: 7, total: 1250 }, 'encomenda criada')   // bom
request.log.info(`encomenda criada: cliente 7, total 1250`)          // ruim
```

No primeiro, dá para perguntar “todas as encomendas do cliente 7”. No segundo, só procurando pedaços de texto. Isso se chama [log estruturado](/conceitos/logging-estruturado-no-node).

Para um erro, use a chave `err`. O Pino sabe abri-lo, com a pilha de chamadas: `request.log.error({ err: erro }, 'falhou ao salvar')`.

## Os níveis

| Nível | Número | Para |
| --- | --- | --- |
| `fatal` | 60 | O programa vai cair |
| `error` | 50 | Algo falhou e alguém deve olhar |
| `warn` | 40 | Estranho, mas seguiu |
| `info` | 30 | O dia a dia |
| `debug` | 20 | Detalhes para investigar |
| `trace` | 10 | Tudo, passo a passo |

Você escolhe o mínimo. Com `logger: { level: 'warn' }`, o `info` nem é escrito.

## Bonito na sua máquina

JSON é bom para programas e cansativo para pessoas. Enquanto programa, use o **pino-pretty**:

```bash
npm install --save-dev pino-pretty
```

```ts bonito.ts
import Fastify from 'fastify'

const emProducao = process.env.NODE_ENV === 'production'

const app = Fastify({
  logger: emProducao
    ? true
    : { transport: { target: 'pino-pretty', options: { ignore: 'pid,hostname', translateTime: 'HH:MM:ss' } } },
})

app.get('/', async () => 'oi')
await app.inject('/')
```

```bash
node bonito.ts
```

```text
[21:50:54] INFO: incoming request
    reqId: "req-1"
    req: {
      "method": "GET",
      "url": "/",
      "host": "localhost:80",
      "remoteAddress": "127.0.0.1"
    }
[21:50:54] INFO: request completed
    reqId: "req-1"
    res: {
      "statusCode": 200
    }
    responseTime: 2.304017999999985
```

Em produção, fica o JSON: é mais rápido de escrever, e as ferramentas de busca entendem.

> [!sim] Deixe o servidor só escrever
>
> O programa escreve na saída padrão, e quem guarda, junta e apaga é a plataforma. Não crie arquivos de log dentro da aplicação.

> [!atencao] Por que vem desligado
>
> Sem a opção `logger`, até os erros 500 somem em silêncio. É a causa de muito “dá erro e não aparece nada”. Ligue desde o primeiro dia.
