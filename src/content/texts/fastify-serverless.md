> [!definicao]
>
> Em **serverless**, não há um servidor seu ligado o dia todo. A plataforma acorda o seu código quando chega um pedido e o desliga quando para o movimento. Você paga pelo que usou. O mesmo app Fastify pode rodar ali, com uma peça de tradução.

> [!analogia] O táxi
>
> Com carro próprio, você paga a garagem até nos dias em que não sai. De **táxi**, paga só a corrida. Se está na rua vazia, espera alguns minutos ele chegar. E não dá para esquecer o casaco no banco para usar amanhã: amanhã será outro carro. Para quem roda o dia inteiro, o próprio sai mais barato.

```animacao
taxi-da-padaria-fastify
```

## Dois tipos de plataforma

| | Um contêiner que dorme | Uma função por pedido |
| --- | --- | --- |
| Exemplos | Google Cloud Run, AWS Fargate, Azure Container Instances | AWS Lambda com API Gateway |
| O que você entrega | A imagem de sempre | Uma função `handler` |
| Pedidos por cópia | Muitos ao mesmo tempo | Um de cada vez, no modo tradicional |
| O que muda no código | Quase nada | O ponto de entrada |

A documentação do Fastify diz que o melhor lugar para ele são plataformas do primeiro tipo, e cita também a **Vercel**, porque nelas um processo atende vários pedidos juntos. Nesse caso, siga a página de [deploy](/conceitos/deploy-do-fastify): leia a `PORT` do ambiente e ouça em `0.0.0.0`.

## Na AWS Lambda

```bash
npm install @fastify/aws-lambda
```

O app fica num arquivo, sem `listen`:

```ts app.ts
import Fastify from 'fastify'

export function criarApp() {
  const app = Fastify({ logger: true })
  app.get<{ Params: { id: string } }>('/produtos/:id', async (request) => {
    return { id: request.params.id, nome: 'Sonho' }
  })
  return app
}
```

Outro arquivo faz a ponte. A Lambda chama a função `handler`:

```ts lambda.ts
import awsLambdaFastify from '@fastify/aws-lambda'
import { criarApp } from './app.ts'

const app = criarApp()
export const handler = awsLambdaFastify(app)
await app.ready()
```

O app nasce **fora** da função. A mesma cópia atende os pedidos seguintes sem ligar tudo de novo. E o `ready` ali adianta o trabalho para a fase de partida.

Dá para testar sem conta na AWS, entregando um evento como o que ela enviaria:

```ts experimentar.ts
import { handler } from './lambda.ts'

const evento = {
  version: '2.0',
  rawPath: '/produtos/7',
  rawQueryString: '',
  headers: {},
  requestContext: { http: { method: 'GET', path: '/produtos/7' }, stage: '$default' },
  isBase64Encoded: false,
}
const { statusCode, body } = await handler(evento, {} as never)
console.log(statusCode, body)
```

```bash
node experimentar.ts
```

```text
200 {"id":"7","nome":"Sonho"}
```

Por baixo, ele usa o mesmo [`inject`](/conceitos/testes-no-fastify) dos testes: não há porta nem rede.

## A primeira chamada

Quando nenhuma cópia está acordada, a plataforma precisa baixar o código, ligar o Node e carregar os seus plugins. É a **partida a frio** (*cold start*). Para encurtar:

- instale só o necessário, pois cada pacote é lido do disco;
- não abra conexões nem faça consultas na partida, se puder esperar;
- junte tudo num arquivo com uma ferramenta como o `esbuild`.

## O que muda na cabeça

| Costume | No serverless |
| --- | --- |
| Pool de 10 conexões | Cada cópia abre o seu. Cem cópias são mil conexões. Use 1 ou 2, com um intermediário como o RDS Proxy |
| Cache numa variável | Some quando a cópia dorme, e cada uma tem o seu |
| `setInterval` e tarefas de fundo | A cópia congela depois da resposta |
| [WebSocket](/conceitos/websocket-no-fastify) | Precisa de outro serviço |
| Pedido de um minuto | O API Gateway corta em 29 segundos, por padrão |

> [!nao] Sem streaming no caminho comum
>
> Pelo API Gateway, segundo a documentação do Fastify, a resposta sai inteira de uma vez, e o [SSE](/conceitos/sse-no-fastify) não funciona. Pela *Function URL* da Lambda há streaming, com a opção `payloadAsStream: true`.

> [!sim] O mesmo app nos dois mundos
>
> Com a criação do app separada do `listen`, você roda `servidor.ts` na sua máquina e `lambda.ts` na nuvem. Se um dia mudar de ideia, só o ponto de entrada muda.

> [!atencao] Compensa?
>
> Movimento irregular, muitas horas paradas, projeto pequeno: sim. Movimento constante, tempo real ou respostas longas: um contêiner ligado costuma custar menos e dar menos trabalho. Faça a conta com o seu número de pedidos.
