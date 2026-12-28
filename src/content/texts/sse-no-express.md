> [!definicao]
>
> **SSE** (*Server-Sent Events*) é uma resposta que **não termina**. O navegador faz um pedido, e o servidor vai escrevendo **eventos** nela conforme acontecem. Serve para avisos, progresso e placares.

> [!analogia] O rádio ligado
>
> Você liga o rádio **uma vez** e as notícias vão chegando. Não precisa telefonar a cada minuto perguntando “e agora?”. Só que o rádio **não escuta você**. Se o sinal cai, ele procura a estação de novo **sozinho**. Para responder ao locutor, você usa outro meio.

```animacao
radio-ligado-express
```

## O servidor

```ts avisos.ts
import { EventEmitter } from 'node:events'

export const avisos = new EventEmitter()
avisos.setMaxListeners(0) // um ouvinte por pessoa conectada
```

```ts app.ts
import express from 'express'
import { avisos } from './avisos.ts'

const app = express()
app.use(express.json())

app.get('/eventos', (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'X-Accel-Buffering': 'no', // pede ao Nginx para não segurar
  })
  res.flushHeaders()

  const enviar = (livro: { id: number; titulo: string }) => {
    res.write(`id: ${livro.id}\nevent: devolvido\ndata: ${JSON.stringify(livro)}\n\n`)
  }
  avisos.on('devolvido', enviar)

  // um comentário de vez em quando mantém a conexão viva
  const pulso = setInterval(() => res.write(': oi\n\n'), 20_000)

  res.on('close', () => {
    clearInterval(pulso)
    avisos.off('devolvido', enviar)
  })
})

app.post('/devolucoes', (req, res) => {
  avisos.emit('devolvido', { id: req.body.id, titulo: req.body.titulo })
  res.sendStatus(204)
})

app.listen(3000)
```

Em um terminal, deixe o `curl` escutando com `curl -N http://localhost:3000/eventos`. Em outro, devolva dois livros. O primeiro terminal mostra:

```text O que chega
id: 7
event: devolvido
data: {"id":7,"titulo":"Torto Arado"}

id: 8
event: devolvido
data: {"id":8,"titulo":"Vidas Secas"}
```

O formato é só isso: linhas com nome, e uma **linha em branco** que fecha o evento.

| Linha | Para que serve |
| --- | --- |
| `data:` | O conteúdo |
| `event:` | O nome. Sem ele, o nome é `message` |
| `id:` | O número do evento, usado ao reconectar |
| `retry:` | Quanto esperar antes de reconectar, em milissegundos |
| `: texto` | Comentário, ignorado |

## O navegador

```js No navegador
const eventos = new EventSource('/eventos')

eventos.addEventListener('devolvido', (evento) => {
  const livro = JSON.parse(evento.data)
  console.log('Voltou:', livro.titulo)
})
```

Nenhuma biblioteca. Se a conexão cai, o `EventSource` **reconecta sozinho** e manda o último `id` no cabeçalho `Last-Event-ID`. Se você guarda os eventos no banco, leia esse cabeçalho e envie o que a pessoa perdeu.

Os [cookies](/conceitos/cookies-no-express) do mesmo site vão juntos, então a [sessão](/conceitos/sessoes-no-express) funciona. O `EventSource` **não** aceita outros cabeçalhos, como o `Authorization`.

## Os cuidados

- **`res.on('close')` é obrigatório.** Sem ele, cada pessoa que saiu continua na lista, e a memória só cresce.
- **A [compressão](/conceitos/compressao-no-express)** segura os pedaços para juntar mais. Deixe esta rota de fora.
- **Com HTTP/1.1**, o navegador abre no máximo seis conexões por site. Seis abas com SSE travam a sétima. Com HTTP/2 no [proxy](/conceitos/deploy-do-express), o problema some.
- **Com vários processos**, o `EventEmitter` só avisa quem está no **mesmo** processo. Use o Redis para espalhar o aviso.
- **Ao [desligar](/conceitos/encerramento-limpo-no-express)**, feche essas respostas. Elas nunca terminam sozinhas.

## SSE ou WebSocket?

> [!sim] Fique com o SSE
>
> Só o servidor tem novidades: avisos, progresso de um envio, placar, texto de uma IA chegando aos poucos.

> [!nao] Vá de WebSocket
>
> Os dois lados falam o tempo todo: conversa, jogo, edição em conjunto. Veja o [WebSocket](/conceitos/websocket-no-express).

> [!atencao] Talvez nem precise
>
> Se a tela pode atrasar trinta segundos, um pedido comum a cada trinta segundos resolve, e não há conexão aberta para cuidar.
