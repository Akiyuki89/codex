> [!definicao]
>
> O **WebSocket** começa como um pedido HTTP e **vira outra coisa**: uma conexão aberta em que os dois lados falam quando querem. O Express só entende pedido e resposta. Então um pacote, o **`ws`**, cuida da conversa, **na mesma porta**.

> [!analogia] A carta e o telefonema
>
> A carta vai, e a resposta volta: isso é o HTTP. No **telefonema**, os dois falam a qualquer hora, até alguém desligar. A agência dos correios não atende telefone. Mas ela pode ter um **ramal** no mesmo prédio, e o porteiro pede o documento **antes de transferir** a ligação.

```animacao
carta-e-telefonema-express
```

## Na mesma porta

```bash
npm install ws
npm install --save-dev @types/ws
```

```ts app.ts
import express, { type Request, type Response } from 'express'
import { WebSocket, WebSocketServer } from 'ws'
import { sessao } from './sessao.ts'

const SITE = 'https://biblioteca.example'

const app = express()
app.use(sessao)

app.post('/entrar/:nome', (req, res) => {
  req.session.nome = req.params.nome // o login de verdade vai aqui
  res.sendStatus(204)
})

const servidor = app.listen(3000)
const conversa = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 })

servidor.on('upgrade', (req, socket, cabeca) => {
  const recusar = (status: string) => {
    socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\n\r\n`)
  }
  if (req.url !== '/conversa') return recusar('404 Not Found')
  if (req.headers.origin !== SITE) return recusar('403 Forbidden')

  // o middleware de sessão, chamado à mão
  sessao(req as Request, {} as Response, () => {
    const { nome } = (req as Request).session
    if (!nome) return recusar('401 Unauthorized')

    conversa.handleUpgrade(req, socket, cabeca, (ws) => {
      conversa.emit('connection', ws, nome)
    })
  })
})

conversa.on('connection', (ws: WebSocket, nome: unknown) => {
  ws.on('error', console.error)
  ws.on('message', (dados) => {
    const mensagem = JSON.stringify({ de: nome, texto: String(dados) })
    for (const cliente of conversa.clients) {
      if (cliente.readyState === WebSocket.OPEN) cliente.send(mensagem)
    }
  })
})
```

O navegador pede uma **troca de protocolo**, e o Node dispara o evento `upgrade`. É ali que você decide. Depois do `handleUpgrade`, a conexão é do `ws`.

Este cliente entra e manda uma mensagem. Depois, tenta de novo sem o cookie:

```ts cliente.ts
import { WebSocket } from 'ws'

const entrada = await fetch('http://localhost:3000/entrar/Ana', { method: 'POST' })
const Cookie = entrada.headers.getSetCookie()[0]!.split(';')[0]!
const origin = 'https://biblioteca.example'

const ws = new WebSocket('ws://localhost:3000/conversa', { origin, headers: { Cookie } })
ws.on('open', () => ws.send('Alguém já leu Torto Arado?'))
ws.on('message', (dados) => {
  console.log(String(dados))
  ws.close()
})

const semLogin = new WebSocket('ws://localhost:3000/conversa', { origin })
semLogin.on('error', (erro) => console.log(erro.message))
```

```bash
node cliente.ts | sort
```

```text Resposta
Unexpected server response: 401
{"de":"Ana","texto":"Alguém já leu Torto Arado?"}
```

## Por que conferir a origem

O navegador deixa **qualquer site** abrir um WebSocket para o seu, e manda os cookies permitidos junto. Não há [CORS](/conceitos/cors-no-express) aqui. A linha do `origin` é o que impede outro site de conversar em nome da pessoa.

O `maxPayload` limita o tamanho de cada mensagem. O padrão do `ws` é 100 MiB, muito para uma conversa.

## O que não vem de graça

| Falta | O que fazer |
| --- | --- |
| Saber se a conexão morreu | [Ping e pong](/conceitos/heartbeat-do-websocket) a cada trinta segundos |
| Reconectar | O cliente precisa tentar de novo |
| Validar a mensagem | [Zod](/conceitos/validacao-no-express), como em um corpo |
| Mais de um processo | [Redis entre os servidores](/conceitos/websocket-em-varios-servidores) |

O **Socket.IO** entrega reconexão, salas e confirmação de entrega, mas exige a biblioteca dele no cliente. Compare em [WebSocket ou Socket.IO](/conceitos/websocket-ou-socket-io).

> [!nao] Pôr app.use(exigirLogin) e achar que protege
>
> O `upgrade` **não passa** pelos middlewares do Express. Sem a conferência ali dentro, a conversa fica aberta a qualquer um.

> [!atencao] Só o servidor fala?
>
> Então é mais simples usar [SSE](/conceitos/sse-no-express): é HTTP comum, passa pelos middlewares e reconecta sozinho.
